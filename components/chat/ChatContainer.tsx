"use client"

import { useState, useRef, useEffect, useEffectEvent } from "react"
import { useTheme } from "next-themes"
import { AlertCircle } from "lucide-react"
import type { Character, Message } from "@/types/character"
import { useApiKeys } from "@/hooks/useApiKeys"
import { useAudioSettings } from "@/hooks/useAudioSettings"
import { fallbackReply } from "@/data/fallbackReplies"
import { askGemini } from "@/lib/gemini"
import { parseReply, textForSpeech, type Emotion } from "@/lib/reply"
import { fetchVoiceUsage, speak, stopSpeaking, type VoiceUsage } from "@/lib/speech"
import { AudioControls } from "@/components/audio/AudioControls"
import { DynamicCharacterImage } from "@/components/character/DynamicCharacterImage"
import ChatBubble from "@/components/chat/ChatBubble"
import TypingIndicator from "@/components/chat/TypingIndicator"
import ChatInput from "@/components/chat/ChatInput"
import { Button } from "@/components/ui/button"
import { SettingsDialog } from "@/components/settings-dialog"

const WELCOME_REQUEST = "Please give me a brief welcome greeting as this character."
const EMOTION_DURATION = 6000

interface ChatContainerProps {
  character: Character
}

export function ChatContainer({ character }: ChatContainerProps) {
  const [messages, setMessages] = useState<Message[]>([])
  const [isTyping, setIsTyping] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [tokens, setTokens] = useState(0)
  const [voiceUsage, setVoiceUsage] = useState<VoiceUsage | null>(null)
  const [currentEmotion, setCurrentEmotion] = useState<Emotion>("neutral")
  const [conversation, setConversation] = useState(0)
  const [showScrollToBottom, setShowScrollToBottom] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const messagesContainerRef = useRef<HTMLDivElement>(null)
  const emotionTimer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const latestConversation = useRef(0)

  const { resolvedTheme, setTheme } = useTheme()
  const { settings: audioSettings } = useAudioSettings()
  const { apiKeys, hasGeminiKey, hasElevenLabsKey, isLoaded } = useApiKeys()

  const addMessage = (message: Pick<Message, "text" | "sender" | "avatar"> & Partial<Message>) => {
    setMessages((prev) => [...prev, { id: `${Date.now()}-${prev.length}`, timestamp: new Date(), ...message }])
  }

  const say = async (text: string, emotion: Emotion) => {
    addMessage({ text, sender: "ai", avatar: character.emotionalImages[emotion], emotion })
    clearTimeout(emotionTimer.current)
    setCurrentEmotion(emotion)
    emotionTimer.current = setTimeout(() => setCurrentEmotion("neutral"), EMOTION_DURATION)

    const speech = textForSpeech(text)
    if (!audioSettings.ttsEnabled || !speech) return
    const source = await speak(speech, character, {
      apiKey: apiKeys.elevenLabsApiKey,
      volume: audioSettings.masterVolume,
    })
    if (source === "elevenlabs") setVoiceUsage(await fetchVoiceUsage(apiKeys.elevenLabsApiKey))
  }

  // Returns null when the chat was reset or closed while the character was thinking.
  const ask = async (text: string, history: Message[]) => {
    const asked = latestConversation.current
    setIsTyping(true)
    try {
      const reply = await askGemini(text, character, history, apiKeys.geminiApiKey)
      if (asked !== latestConversation.current) return null
      setTokens((prev) => prev + reply.tokens)
      return parseReply(reply.text, character.name)
    } catch (e) {
      if (asked !== latestConversation.current) return null
      throw e
    } finally {
      if (asked === latestConversation.current) setIsTyping(false)
    }
  }

  const welcome = useEffectEvent(async () => {
    const greeting = `Welcome! I'm ${character.name}. What would you like to talk about today?`
    if (!hasGeminiKey) return say(greeting, "waving")
    try {
      const reply = await ask(WELCOME_REQUEST, [])
      if (reply) await say(reply.text || greeting, "waving")
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong.")
      await say(greeting, "waving")
    }
  })

  // The saved keys have to be loaded first, or the greeting is asked for without one.
  useEffect(() => {
    if (!isLoaded) return
    const timer = setTimeout(welcome, 600)
    return () => clearTimeout(timer)
  }, [character.id, isLoaded, conversation])

  useEffect(() => {
    return () => {
      // eslint-disable-next-line react-hooks/exhaustive-deps -- a counter, not a DOM node
      latestConversation.current++
      clearTimeout(emotionTimer.current)
      stopSpeaking()
    }
  }, [])

  useEffect(() => {
    if (!apiKeys.elevenLabsApiKey) return
    let current = true
    fetchVoiceUsage(apiKeys.elevenLabsApiKey).then((usage) => {
      if (current) setVoiceUsage(usage)
    })
    return () => {
      current = false
    }
  }, [apiKeys.elevenLabsApiKey])

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages, isTyping])

  useEffect(() => {
    const el = messagesContainerRef.current
    if (!el) return
    const handler = () => {
      const threshold = 160
      const nearBottom = el.scrollHeight - el.scrollTop - el.clientHeight < threshold
      setShowScrollToBottom(!nearBottom)
    }
    el.addEventListener("scroll", handler)
    handler()
    return () => el.removeEventListener("scroll", handler)
  }, [])

  const handleSendMessage = async (text: string) => {
    setError(null)
    stopSpeaking()
    addMessage({ text, sender: "user", avatar: "/diverse-user-avatars.jpg" })
    try {
      const reply = await ask(text, messages.filter((m) => !m.failed))
      if (!reply) return
      const hasWords = reply.text.replace(/\*[^*]*\*/g, "").trim().length > 2
      await say(hasWords ? reply.text : fallbackReply(text, character), reply.emotion)
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong.")
      addMessage({
        text: "I'm sorry, I'm having trouble responding right now.",
        sender: "ai",
        avatar: character.emotionalImages.sad,
        emotion: "sad",
        failed: true,
      })
    }
  }

  const handleReset = () => {
    latestConversation.current++
    stopSpeaking()
    clearTimeout(emotionTimer.current)
    setMessages([])
    setIsTyping(false)
    setError(null)
    setCurrentEmotion("neutral")
    setConversation((prev) => prev + 1)
  }

  return (
    <div className="w-full max-w-[1600px] mx-auto h-[calc(100vh-120px)] flex flex-col px-3 sm:px-6">
      {/* Global theme toggle - fixed top-right */}
      <Button
        variant="ghost"
        size="sm"
        className="fixed top-4 right-4 h-11 w-11 p-0 rounded-full z-30 border border-border/50 hover:bg-accent/50 backdrop-blur-sm shadow-lg"
        onClick={() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')}
        title="Toggle theme"
      >
        {resolvedTheme === 'dark' ? '🔆' : '🌙'}
      </Button>
      <div
        className="bg-card/95 backdrop-blur-xl rounded-t-2xl p-5 md:p-7 border border-border/50 shadow-2xl"
      >
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4 md:gap-5">
            <div
              className="p-1 rounded-2xl shadow-lg"
              style={{
                background: `linear-gradient(135deg, ${character.themeColor}20, ${character.themeColor}40)`,
                boxShadow: `0 4px 20px ${character.themeColor}30, 0 0 0 1px ${character.themeColor}20`,
              }}
            >
              <DynamicCharacterImage
                character={character}
                emotion={currentEmotion}
                size="lg"
                showEmotionIndicator={true}
              />
            </div>
            <div className="space-y-1">
              <h2 className="text-xl md:text-2xl font-bold text-foreground tracking-tight">{character.name}</h2>
              <p className="text-sm md:text-base text-muted-foreground line-clamp-1 font-medium">{character.description}</p>
            </div>
          </div>

          <div className="flex items-center gap-3 md:gap-4">
            {(tokens > 0 || (hasElevenLabsKey && voiceUsage)) && (
              <div className="text-xs text-muted-foreground space-y-1 text-right hidden md:block bg-muted/50 px-3 py-2 rounded-lg">
                {tokens > 0 && <div className="font-medium">Tokens: {tokens}</div>}
                {hasElevenLabsKey && voiceUsage && (
                  <div>
                    Voice: {voiceUsage.used}
                    {voiceUsage.limit ? ` / ${voiceUsage.limit}` : ""}
                  </div>
                )}
              </div>
            )}

            <AudioControls />

            <SettingsDialog />

            <button
              onClick={handleReset}
              className="p-2.5 rounded-xl bg-destructive/10 text-destructive hover:bg-destructive/20 transition-all duration-200 border border-destructive/20 hover:border-destructive/30"
              title="Reset Conversation"
            >
              🔄
            </button>
          </div>
        </div>

        {!hasGeminiKey && isLoaded && (
          <div className="mt-5 p-4 bg-amber-500/10 border border-amber-500/20 rounded-xl flex items-start gap-3">
            <AlertCircle className="h-5 w-5 text-amber-500 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <p className="text-amber-600 dark:text-amber-500 text-sm font-medium">Gemini key needed</p>
              <p className="text-amber-600/80 dark:text-amber-500/80 text-xs mt-1">
                Add your free Gemini API key in settings to start chatting.
              </p>
            </div>
          </div>
        )}

        {error && (
          <div className="mt-5 p-4 bg-destructive/5 border border-destructive/20 rounded-xl">
            <p className="text-destructive text-sm font-medium">{error}</p>
          </div>
        )}
      </div>

      <div className="flex-1 grid md:grid-cols-[1fr_400px] min-h-0 gap-0">
        <div
          ref={messagesContainerRef}
          className="overflow-y-auto p-6 md:p-8 space-y-6 min-h-0 bg-gradient-to-b from-background/50 to-muted/30"
        >

          {messages.map((message, index) => {
            const prev = messages[index - 1]
            const next = messages[index + 1]
            const isGroupedWithPrev = prev && prev.sender === message.sender
            const isGroupedWithNext = next && next.sender === message.sender
            const showAvatar = !isGroupedWithPrev
            const compact = Boolean(isGroupedWithPrev)
            const showName = !isGroupedWithPrev && message.sender === "ai"
            const currDate = new Date(message.timestamp)
            const prevDate = prev ? new Date(prev.timestamp) : null
            const showDate = !prevDate || prevDate.toDateString() !== currDate.toDateString()
            const dateLabel = currDate.toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" })
            const isLatest = index === messages.length - 1
            const seen = isLatest && message.sender === 'user' && !isTyping
            return (
              <div key={message.id}>
                {showDate && (
                  <div className="sticky top-0 z-10 flex justify-center my-4">
                    <span className="text-xs px-3 py-1.5 rounded-full bg-muted/80 text-muted-foreground font-medium border border-border/50">
                      {dateLabel}
                    </span>
                  </div>
                )}
                <ChatBubble
                  message={message}
                  character={character}
                  isLatest={isLatest}
                  showAvatar={showAvatar}
                  compact={compact}
                  showName={showName}
                  seen={seen}
                />
              </div>
            )
          })}

          {isTyping && (
            <div className="flex justify-start">
              <TypingIndicator character={character} />
            </div>
          )}

          <div ref={messagesEndRef} />

          {showScrollToBottom && (
            <button
              onClick={scrollToBottom}
              className="fixed bottom-28 right-6 md:bottom-32 md:right-8 z-20 px-4 py-2.5 rounded-full shadow-xl bg-primary text-primary-foreground hover:bg-primary/90 transition-all duration-200 border border-primary/20 font-medium"
              title="Scroll to bottom"
            >
              ↓ New messages
            </button>
          )}
        </div>

        <div className="hidden md:flex items-center justify-center p-8 bg-gradient-to-br from-card/80 to-muted/20 border-l border-border/50">
          <div className="flex flex-col items-center gap-6 h-full justify-center">
            <div 
              className="relative"
              style={{
                filter: `drop-shadow(0 8px 32px ${character.themeColor}40)`,
              }}
            >
              <DynamicCharacterImage
                character={character}
                emotion={currentEmotion}
                size="xxl"
                showEmotionIndicator={true}
              />
            </div>
            <div className="text-center space-y-2">
              <div className="text-lg font-bold text-foreground" style={{ color: character.themeColor }}>
                {currentEmotion.charAt(0).toUpperCase() + currentEmotion.slice(1)}
              </div>
              <div className="text-sm text-muted-foreground font-medium">
                Current Mood
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Text input section at bottom */}
      <div className="bg-card/95 backdrop-blur-xl p-6 border-t border-border/50 rounded-b-2xl shadow-2xl">
        <ChatInput
          onSendMessage={handleSendMessage}
          disabled={isTyping || !hasGeminiKey}
          placeholder={
            isTyping
              ? `${character.name} is typing...`
              : hasGeminiKey
                ? `Message ${character.name}...`
                : "Add your Gemini key in settings to chat"
          }
          character={character}
        />
      </div>
    </div>
  )
}
