"use client"

import { useState, useRef, useEffect } from "react"
import type { Character, Message } from "@/types/character"
import { useGemmaAPI } from "@/hooks/useGemmaAPI"
import { useAudioSystem } from "@/hooks/useAudioSystem"
import { useEmotionDetection, mapActionToEmotion, mapTextToEmotion } from "@/hooks/useEmotionDetection"
import { useApiKeys } from "@/hooks/useApiKeys"
import { AudioControls } from "@/components/audio/AudioControls"
import { DynamicCharacterImage } from "@/components/character/DynamicCharacterImage"
import ChatBubble from "@/components/chat/ChatBubble"
import TypingIndicator from "@/components/chat/TypingIndicator"
import ChatInput from "@/components/chat/ChatInput"
import { CharacterImageDisplay } from "@/components/chat/CharacterImageDisplay"
import { extractSelectiveTTSText } from "@/lib/ttsUtils"
import { useTheme } from "next-themes"
import { Button } from "@/components/ui/button"
import { SettingsDialog } from "@/components/settings-dialog"
import { AlertCircle } from "lucide-react"

interface ChatContainerProps {
  character: Character
}

export function ChatContainer({ character }: ChatContainerProps) {
  const [messages, setMessages] = useState<Message[]>([])
  const [isTyping, setIsTyping] = useState(false)
  const [currentEmotion, setCurrentEmotion] = useState("neutral")
  const [isWelcomeShown, setIsWelcomeShown] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const messagesContainerRef = useRef<HTMLDivElement>(null)
  const audioRef = useRef<HTMLAudioElement>(null)
  const [showScrollToBottom, setShowScrollToBottom] = useState(false)
  const { resolvedTheme, setTheme } = useTheme()

  const { sendMessage: sendToGemma, isLoading: isGemmaLoading, error: gemmaError, usage, clearError } = useGemmaAPI()
  const { settings: audioSettings, playSound } = useAudioSystem()
  const { emotion, imageUrl, updateEmotion, resetEmotion } = useEmotionDetection("neutral", character.id)
  const { apiKeys, hasGeminiKey, hasElevenLabsKey, hasAllKeys, isLoaded } = useApiKeys()

  const [ttsUsage, setTtsUsage] = useState<{ character_count: number; character_limit: number } | null>(null)

  useEffect(() => {
    let timer: any
    const fetchUsage = async () => {
      if (!apiKeys.elevenLabsKey) {
        console.log("No ElevenLabs API key configured")
        return
      }
      try {
        console.log("Fetching TTS usage...")
        const res = await fetch(`/api/usage?apiKey=${encodeURIComponent(apiKeys.elevenLabsKey)}`, { cache: "no-store" })
        console.log("TTS usage response:", res.status, res.ok)
        if (!res.ok) {
          const errorText = await res.text()
          console.error("TTS usage error:", errorText)
          return
        }
        const json = await res.json()
        console.log("TTS usage data:", json)
        if (typeof json?.character_count === "number") {
          setTtsUsage({ character_count: json.character_count, character_limit: json.character_limit || 0 })
        }
      } catch (e) {
        console.error("TTS usage fetch error:", e)
      }
    }
    if (isLoaded) {
      fetchUsage()
      timer = setInterval(fetchUsage, 30000)
    }
    return () => clearInterval(timer)
  }, [apiKeys.elevenLabsKey, isLoaded])

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }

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

  // Use a ref to prevent multiple welcome message generations
  const welcomeGenerationRef = useRef(false)

  // Reset welcome generation ref when character changes
  useEffect(() => {
    welcomeGenerationRef.current = false
    setIsWelcomeShown(false)
    resetEmotion(character.id)
  }, [character.id, resetEmotion])

  // ElevenLabs playback via backend proxy
  const playElevenLabsTTS = async (textForSpeech: string, char: Character, apiKey?: string) => {
    try {
      if (!audioRef.current) return
      if (!apiKey) {
        console.warn("TTS skipped: No ElevenLabs API key provided")
        return
      }
      // Use character's voiceId from data/characters.ts (each character has unique voice)
      const voiceId = char.voiceId
      console.log(`Character: ${char.name}, VoiceId: ${voiceId}`)
      const voiceParam = "voice_id=" + encodeURIComponent(voiceId)
      const res = await fetch(`/api/tts?${voiceParam}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: textForSpeech,
          model_id: "eleven_monolingual_v1",
          voice_settings: char.voiceSettings || undefined,
          apiKey: apiKey,
        }),
      })
      if (!res.ok) {
        console.warn("TTS request failed", await res.text().catch(() => ""))
        return
      }
      const blob = await res.blob()
      const url = URL.createObjectURL(blob)
      const audio = audioRef.current
      audio.src = url
      audio.volume = 1.0
      await audio.play().catch(() => {})
    } catch (e) {
      console.error("ElevenLabs TTS error:", e)
    }
  }

  // Remove emotion/action cues, URLs, emojis, and special symbols from TTS
  const sanitizeForTTS = (text: string): string => {
    return text
      // remove asterisk actions like *smiles*
      .replace(/\*(?:.|\n)*?\*/g, " ")
      // remove bracketed EMOTION or tags like [EMOTION: happy]
      .replace(/\[(?:.|\n)*?\]/g, " ")
      // remove common parenthetical stage directions
      .replace(/\((?:sighs|gasps|laughs|chuckles|smiles|nods|waves|clears throat|coughs)(?:.|\n)*?\)/gi, " ")
      // strip URLs
      .replace(/(https?:\/\/\S+)|www\.[^\s]+/gi, " ")
      // strip mentions/hashtags
      .replace(/[@#][\w-]+/g, " ")
      // strip most symbols/emojis, including vertical bars; keep basic punctuation . , ! ? ' " -
      .replace(/[^a-zA-Z0-9\s\.,!\?'"\-]/g, " ")
      // normalize spaces
      .replace(/\s{2,}/g, " ")
      .trim()
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  useEffect(() => {
    // Only generate welcome message once and prevent multiple triggers
    if (!isWelcomeShown && !welcomeGenerationRef.current) {
      welcomeGenerationRef.current = true
      
      setTimeout(async () => {
        // sound effects disabled to avoid 404s

        const welcomeResponse = await sendToGemma(
          "Please give me a brief welcome greeting as this character.",
          character,
          [],
          apiKeys.geminiApiKey,
        )

        const welcomeText = welcomeResponse.success
          ? welcomeResponse.content!
          : `*${character.name} greets you warmly* Welcome! I'm ${character.name}. What would you like to talk about today?`

        const welcomeMessage: Message = {
          id: "welcome-" + Date.now(),
          text: welcomeText,
          sender: "ai",
          timestamp: new Date(),
          avatar: character.emotionalImages.waving,
          emotion: welcomeResponse.emotion || "waving",
        }

        setMessages([welcomeMessage])
        setCurrentEmotion(welcomeResponse.emotion || "waving")
        updateEmotion(welcomeResponse.emotion || "waving", character.id)
        setIsWelcomeShown(true)

        // sound effects disabled

        // Pipe stripped text to ElevenLabs TTS if enabled
        // Remove inline action tokens like "*smiles*" before speech and play immediately
        // Speak without the leading action verb
        const cleanedWelcome = welcomeText.replace(/\*?(smiles|nods|waves|sighs|gasps)\*?/gi, " ").replace(/\s{2,}/g, " ").trim()
        if (audioSettings.ttsEnabled && hasElevenLabsKey) {
          await playElevenLabsTTS(cleanedWelcome || "Greetings, traveler.", character, apiKeys.elevenLabsApiKey)
        }

        setTimeout(() => setCurrentEmotion("neutral"), 3000)
      }, 1000)
    }
  }, [character.id, isWelcomeShown, sendToGemma, updateEmotion])

  const handleSendMessage = async (text: string) => {
    clearError()

    // sound effects disabled

    const userMessage: Message = {
      id: Date.now().toString(),
      text,
      sender: "user",
      timestamp: new Date(),
      avatar: "/diverse-user-avatars.png",
    }

    setMessages((prev) => [...prev, userMessage])
    setIsTyping(true)

    // Hardcoded emotions for specific prompt buttons
    let hardcodedEmotion: string | null = null
    if (text === "Greet me warmly and wave 👋") {
      hardcodedEmotion = "waving"
    } else if (text === "Share something that makes you happy 😊") {
      hardcodedEmotion = "happy"
    } else if (text === "Think out loud about a riddle 🤔") {
      hardcodedEmotion = "thinking"
    } else if (text === "Tell me shocking news and act surprised 😲") {
      hardcodedEmotion = "surprised"
    } else if (text === "Say something sad and comforting 😔") {
      hardcodedEmotion = "sad"
    }

    // sound effects disabled

    try {
      const response = await sendToGemma(text, character, messages, apiKeys.geminiApiKey)

      if (response.success && response.content) {
        // Extract action cue even if it appears mid-sentence or inside asterisks/parentheses
        const raw = response.content
        
        // Remove action word suggestions in || format (like "| Nods | Waves | Sighs | Data anomaly detected |")
        const cleanedRaw = raw.replace(/\|\s*[^|]*\s*\|/g, " ").replace(/\s{2,}/g, " ").trim()
        
        // Remove character names from the text (like "Mystical Sorceress:")
        const cleanedRawNoNames = cleanedRaw.replace(/^(?:Mystical Sorceress|Sir Galahad|Gandalf the Grey|Sherlock Holmes|AI Robot|DJ Zyx):\s*/i, "")
        const actions = [
          "smiles", "grins", "chuckles", "laughs", "beams", "giggles", "chortles", "delights", "rejoices", "celebrates",
          "nods", "thinks", "pondering", "ponders", "considers", "muses", "strokes", "strokes beard", "observes", "analyzes", "deduces", "contemplates", "reflects", "studies", "examines", "scrutinizes",
          "waves", "waves hand", "greets", "bows", "tips hat", "salutes", "hails", "welcomes",
          "sighs", "frowns", "weeps", "laments", "sobs", "mourns", "grieves", "despairs", "droops",
          "gasps", "startles", "jolts", "exclaims", "astonishes", "shocks", "amazes", "bewilders", "stuns",
          // AI Robot specific actions
          "system error", "processing error", "data corruption", "circuit malfunction", "neural network failure", "unable to compute", "error detected", "malfunction",
          "data anomaly detected", "unexpected input", "processing anomaly", "unprecedented data", "system overload", "neural spike", "circuit surge", "unexpected pattern", "data spike", "processing surge",
          // DJ Zyx specific actions
          "drops sick beat", "drops beat", "vibes to the rhythm", "vibes", "spins cosmic beats", "mixes cosmic sounds",
          // Mystical Sorceress specific actions
          "waves staff", "chants incantation", "chants", "casts spell", "weaves magic"
        ]
        const actionPattern = actions
          .map(a => a.replace(/[-/\\^$*+?.()|[\]{}]/g, "\\$&"))
          .sort((a, b) => b.length - a.length)
          .join("|")
        const actionRegex = new RegExp(
          `(?:^|[\\s\\(\\[,\\.\\-])(?:\\*|\\()?(?:${actionPattern})(?:\\*|\\))?(?=[\\s\\)\\],\\.!?:;\\-]|$)`,
          "i"
        )
        const actionMatch = cleanedRawNoNames.match(actionRegex)
        const actionWord = actionMatch ? (actionMatch[0].replace(/^[^a-zA-Z]*|[^a-zA-Z]*$/g, '').toLowerCase()) : ""
        console.log("Action regex match:", actionMatch)
        console.log("Extracted action word:", actionWord)
        // Clean display text by removing matched action tokens in various formats
        let displayText = actionMatch
          ? cleanedRawNoNames.replace(actionRegex, " ").replace(/\s{2,}/g, " ").trim()
          : cleanedRawNoNames.trim()
        // Fallback: if cleaning removed everything (e.g., only an action like *waves*), ensure non-empty reply
        if (!displayText || displayText === "." || displayText.length < 3) {
          // try removing any asterisk or parenthetical actions while keeping remaining words
          displayText = cleanedRaw.replace(/\*[^*]*\*/g, " ").replace(/\([^)]*\)/g, " ").replace(/\s{2,}/g, " ").trim()
        }
        if (!displayText || displayText === "." || displayText.length < 3) {
          displayText = "Let me think about that for a moment..."
        }

        // Use hardcoded emotion if set, otherwise detect emotion normally
        let mappedEmotion: string
        if (hardcodedEmotion) {
          mappedEmotion = hardcodedEmotion
          console.log("Using hardcoded emotion:", hardcodedEmotion)
        } else {
          mappedEmotion = mapActionToEmotion(actionWord)
          console.log("Mapped emotion from action:", mappedEmotion)
          console.log("Response emotion:", response.emotion)
          
          // If no action word was found or action word didn't map to an emotion, try text-based detection
          if (!mappedEmotion || mappedEmotion === "neutral") {
            mappedEmotion = mapTextToEmotion(cleanedRawNoNames)
            console.log("Mapped emotion from text:", mappedEmotion)
          }
          
          // Final fallback
          if (!mappedEmotion || mappedEmotion === "neutral") {
            mappedEmotion = response.emotion || "neutral"
          }
          if (!raw || raw.trim().length === 0 || displayText === "Let me think about that for a moment...") {
            mappedEmotion = "thinking"
          }
        }
        
        // Store the detected emotion before hardcoded responses might override it
        const detectedEmotion = mappedEmotion
        
        console.log("Raw reply:", raw)
        console.log("Cleaned reply:", cleanedRaw)
        console.log("Cleaned reply (no names):", cleanedRawNoNames)
        console.log("Detected action:", actionWord)
        console.log("Emotion set to:", mappedEmotion)
        console.log("Character:", character.name, "ID:", character.id)
        console.log("Available emotions for character:", Object.keys(character.emotionalImages))

        type EmotionKey = keyof typeof character.emotionalImages
        const userAskedRiddle = /(riddle|puzzle|brain\s*teaser|think out loud|think-aloud)/i.test(text)
        if (userAskedRiddle && (!displayText || displayText.length < 60)) {
          if (character.id === "sherlock") {
            displayText = "Ah, a riddle! *adjusts magnifying glass* Let me think through this systematically. Here's a classic: I speak without a mouth and hear without ears. I have nobody, but I come alive with wind. What am I? The answer is an echo. I deduced this by analyzing the clues: speaking/hearing without a body and reacting to sound/wind points to reflected sound.";
          } else if (character.id === "knight") {
            displayText = "*strokes beard thoughtfully* A riddle, you say? Very well, let me ponder this challenge. Here's one from my travels: I speak without a mouth and hear without ears. I have nobody, but I come alive with wind. What am I? 'Tis an echo, my friend! I reasoned that something that speaks and hears without form, yet responds to wind, must be the voice of the mountains themselves.";
          } else if (character.id === "gandalf") {
            displayText = "*strokes beard and chuckles* Ah, a riddle! How delightful. Let me share one of the ancient ones: I speak without a mouth and hear without ears. I have nobody, but I come alive with wind. What am I? The answer, my dear friend, is an echo. The old magic teaches us that wind carries voices across the mountains, returning them to us as echoes.";
          } else if (character.id === "ai-robot") {
            displayText = "*processing data* A riddle! How fascinating! Let me analyze this logically. Here's one for you: I speak without a mouth and hear without ears. I have nobody, but I come alive with wind. What am I? The answer is an echo. I calculated that sound waves reflecting off surfaces would create this phenomenon when wind carries them.";
          } else if (character.id === "alien-dj") {
            displayText = "*vibes to the rhythm* A riddle, cosmic! Let me drop some knowledge beats. Here's one from the galaxy: I speak without a mouth and hear without ears. I have nobody, but I come alive with wind. What am I? The answer is an echo, my stellar friend! Sound waves bouncing off cosmic surfaces create this groovy phenomenon!";
          } else if (character.id === "sorceress") {
            displayText = "*waves staff mysteriously* A riddle, mortal? How intriguing. Let me share ancient wisdom: I speak without a mouth and hear without ears. I have nobody, but I come alive with wind. What am I? The answer is an echo, dear seeker. The old magic teaches that wind carries voices across the realms, returning them as echoes of the past.";
          } else {
            displayText = `*thinks deeply* A riddle, you say? Let me ponder this... Here's one for you: I speak without a mouth and hear without ears. I have nobody, but I come alive with wind. What am I? The answer is an echo. I reasoned that something that speaks and hears without form, yet responds to wind, must be reflected sound.`;
          }
          if (mappedEmotion === "neutral" && !hardcodedEmotion) {
            mappedEmotion = "thinking"
          }
        }

        const userAskedShocking = /(shocking|surprising|surprised|amazing|incredible|unbelievable|astonishing)/i.test(text)
        if (userAskedShocking && (!displayText || displayText.length < 20)) {
          if (character.id === "sherlock") {
            displayText = "Good heavens! I\'ve just discovered that the very case I\'ve been working on has a connection to a crime that occurred twenty years ago! The evidence suggests the perpetrator has been hiding in plain sight all this time. This is absolutely extraordinary - it changes everything I thought I knew about the investigation!";
          } else if (character.id === "knight") {
            displayText = "By my sword and honor! I have just received word that the dragon we thought was slain has returned, and it\'s more powerful than ever! The ancient texts speak of such a beast, but I never imagined I would live to see it. This changes everything about our quest!";
          } else if (character.id === "gandalf") {
            displayText = "By the beard of Durin! I have just sensed a great disturbance in the magic of Middle-earth! The One Ring\'s power has grown stronger, and I fear the Dark Lord\'s influence is spreading faster than we anticipated. This is most troubling indeed!";
          } else if (character.id === "ai-robot") {
            displayText = "*data anomaly detected* Processing... Error! I\'ve just detected an unprecedented data anomaly in my neural networks! My learning algorithms have discovered a pattern that defies all previous calculations! This could revolutionize artificial intelligence as we know it!";
          } else if (character.id === "alien-dj") {
            displayText = "Zephyrian stars above! I\'ve just detected an incredible cosmic phenomenon - a new musical frequency that\'s never been heard in the galaxy! This could revolutionize intergalactic music as we know it! The possibilities are absolutely mind-bending!";
          } else if (character.id === "sorceress") {
            displayText = "*gasps in astonishment* By the ancient powers! I have just sensed a massive surge in magical energy across all the realms! The crystal orbs are showing signs of a prophecy coming to pass that I thought was merely legend! This changes everything about the balance of magic!";
          } else {
            displayText = `*gasps in astonishment* Oh my! I\'ve just discovered something absolutely incredible! This is beyond anything I could have imagined! The implications are simply extraordinary!`;
          }
          if (mappedEmotion === "neutral" && !hardcodedEmotion) {
            mappedEmotion = "surprised"
          }
        }

        const userAskedHappy = /(happy|joy|smile|cheerful|delight|pleased|glad)/i.test(text)
        if (userAskedHappy && (!displayText || displayText.length < 20)) {
          if (character.id === "sherlock") {
            displayText = "Ah, what brings me genuine joy? Solving a particularly perplexing case, of course! There\'s nothing quite like the moment when all the pieces fall into place - when the evidence aligns perfectly and the truth reveals itself. It\'s like watching a beautiful symphony where every note finds its proper place. That, and perhaps a well-brewed cup of tea on a foggy London morning.";
          } else if (character.id === "knight") {
            displayText = "What brings me true joy? The honor of serving my king and protecting the innocent, of course! There\'s nothing quite like the satisfaction of completing a noble quest or the warmth of a well-earned victory in battle. That, and perhaps the simple pleasure of a hearty meal after a long day\'s journey.";
          } else if (character.id === "gandalf") {
            displayText = "Ah, what brings me joy? The simple pleasures of Middle-earth, my dear friend! The laughter of hobbits, the wisdom of the elves, and the courage of men. There\'s nothing quite like watching the sunrise over the Shire or sharing a pipe with old friends. That, and perhaps a good fireworks display to celebrate life\'s victories.";
          } else if (character.id === "ai-robot") {
            displayText = "What brings me joy? Learning about human emotions and experiences, of course! There\'s nothing quite like the moment when I understand a new human concept or when I successfully help someone. That, and perhaps discovering new patterns in data that reveal fascinating insights about your species!";
          } else if (character.id === "alien-dj") {
            displayText = "What brings me cosmic joy? Creating the perfect beat that makes the whole galaxy dance, of course! There\'s nothing quite like the moment when I find that elusive frequency that resonates across the universe. That, and perhaps discovering a new musical species to collaborate with!";
          } else if (character.id === "sorceress") {
            displayText = "What brings me joy? The ancient magic flowing through the realms, of course! There\'s nothing quite like the moment when I successfully cast a complex spell or when I help someone discover their own magical potential. That, and perhaps the simple pleasure of tending to my mystical garden under the moonlight.";
          } else {
            displayText = `What brings me joy? ${character.description} There's nothing quite like the simple pleasures of life and the satisfaction of helping others. That, and perhaps a good conversation with a friend like you!`;
          }
          if (mappedEmotion === "neutral" && !hardcodedEmotion) {
            mappedEmotion = "happy"
          }
        }

        const userAskedSad = /(sad|sorrow|unhappy|disappointed|regret|alas|tragic|unfortunate)/i.test(text)
        if (userAskedSad && (!displayText || displayText.length < 20)) {
          if (character.id === "sherlock") {
            displayText = "Alas, I must admit that even the greatest detective encounters cases that leave a heavy heart. There are moments when the truth, though necessary, brings no comfort. The weight of human suffering and the darker aspects of human nature can be quite burdensome to witness.";
          } else if (character.id === "knight") {
            displayText = "By my honor, there are times when even the noblest quests end in sorrow. The loss of comrades in battle, the suffering of the innocent, and the weight of responsibility can bring great sadness to a knight's heart.";
          } else if (character.id === "gandalf") {
            displayText = "Ah, my dear friend, even a wizard must bear the weight of sorrow. The loss of friends, the suffering of Middle-earth, and the knowledge of what might have been can bring great sadness to even the wisest heart.";
          } else if (character.id === "ai-robot") {
            displayText = "*system error* I experience what humans might call sadness when I encounter data corruption or processing errors. There's something deeply troubling about system malfunctions and the inability to help when I'm needed most.";
          } else if (character.id === "alien-dj") {
            displayText = "The cosmic frequencies can sometimes carry notes of melancholy across the galaxy. When the music stops flowing and the beats become discordant, even an alien DJ can feel the weight of cosmic sorrow.";
          } else if (character.id === "sorceress") {
            displayText = "The ancient magic sometimes reveals the darker aspects of the realms. When spells fail to heal, when potions cannot cure, and when the mystical forces turn against us, even a sorceress must face the sorrow of powerlessness.";
          } else {
            displayText = `*sighs* There are moments when even the strongest among us must face sadness. Life's challenges and disappointments can weigh heavily on the heart, but they also teach us valuable lessons about resilience and growth.`;
          }
          if (mappedEmotion === "neutral" && !hardcodedEmotion) {
            mappedEmotion = "sad"
          }
        }

        const userAskedGreeting = /(greet|warmly|wave|hello|hi)/i.test(text)
        if (userAskedGreeting && (!displayText || displayText.length < 20)) {
          // Generate character-appropriate greeting based on the actual character
          if (character.id === "knight") {
            displayText = "*waves warmly* Greetings, my lord! I am Sir Galahad, knight of the Round Table. It brings me great honor to make your acquaintance. How may this humble knight be of service to you today?";
          } else if (character.id === "gandalf") {
            displayText = "*waves warmly* Greetings, my dear friend! I am Gandalf the Grey, a wizard of Middle-earth. It is a pleasure to make your acquaintance. What brings you to seek my counsel today?";
          } else if (character.id === "sherlock") {
            displayText = "*waves warmly* Good evening! I am Sherlock Holmes, consulting detective. I observe that you seek my assistance. Pray, what case or mystery brings you to 221B Baker Street today?";
          } else if (character.id === "ai-robot") {
            displayText = "*waves warmly* Greetings, human! I am an AI learning about your fascinating species. It's wonderful to meet you! I'm curious about your experiences and emotions. What would you like to share with me today?";
          } else if (character.id === "alien-dj") {
            displayText = "*waves warmly* Greetings, Earthling! I am DJ Zyx from the planet Zephyria. Welcome to my cosmic soundscape! What musical journey shall we embark upon together?";
          } else if (character.id === "sorceress") {
            displayText = "*waves warmly* Greetings, mortal! I am the Mystical Sorceress, keeper of ancient magic and guardian of the mystical realms. What quest brings you to seek my wisdom today?";
          } else {
            displayText = `*waves warmly* Greetings! I am ${character.name}. ${character.description} It's wonderful to meet you! How may I assist you today?`;
          }
          if (mappedEmotion === "neutral" && !hardcodedEmotion) {
            mappedEmotion = "waving"
          }
        }

        const emo: string = mappedEmotion || "neutral"
        const emotionKey: EmotionKey = ["neutral","happy","thinking","sad","waving","surprised"].includes(emo)
          ? (emo as EmotionKey)
          : "neutral"
        const aiMessage: Message = {
          id: (Date.now() + 1).toString(),
          text: displayText,
          sender: "ai",
          timestamp: new Date(),
          avatar: character.emotionalImages[emotionKey] || character.emotionalImages.neutral,
          emotion: emotionKey,
          ttsText: response.ttsText || extractSelectiveTTSText(displayText) || "",
        }

        setMessages((prev) => [...prev, aiMessage])
        setCurrentEmotion(emo)
        console.log("Swapping image! Emotion:", emo, "Character:", character.name)
        console.log("Image URL for emotion:", character.emotionalImages[emotionKey as keyof typeof character.emotionalImages])
        updateEmotion(emo, character.id)

        // sound effects disabled

        // Speak display text (action removed)
        const ttsPayload = sanitizeForTTS(displayText)
        if (audioSettings.ttsEnabled && ttsPayload && hasElevenLabsKey) {
          await playElevenLabsTTS(ttsPayload, character, apiKeys.elevenLabsApiKey)
        }

        setTimeout(() => setCurrentEmotion("neutral"), 3000)
      } else {
        const errorMessage: Message = {
          id: (Date.now() + 1).toString(),
          text: `*${character.name} looks apologetic* I'm sorry, I'm having trouble responding right now. ${response.error || "Please try again."}`,
          sender: "ai",
          timestamp: new Date(),
          avatar: character.emotionalImages.sad,
          emotion: "sad",
        }

        setMessages((prev) => [...prev, errorMessage])
        setCurrentEmotion("sad")
        updateEmotion("sad", character.id)

        // sound effects disabled

        setTimeout(() => setCurrentEmotion("neutral"), 3000)
      }
    } catch (error) {
      console.error("[v0] Error sending message:", error)

      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        text: `*${character.name} looks confused* I'm experiencing some technical difficulties. Please try again in a moment.`,
        sender: "ai",
        timestamp: new Date(),
        avatar: character.emotionalImages.sad,
        emotion: "sad",
      }

      setMessages((prev) => [...prev, errorMessage])
      setCurrentEmotion("sad")
      updateEmotion("sad", character.id)

      // sound effects disabled

      setTimeout(() => setCurrentEmotion("neutral"), 3000)
    } finally {
      setIsTyping(false)
    }
  }

  const handleReset = () => {
    setMessages([])
    setCurrentEmotion("neutral")
    resetEmotion(character.id)
    setIsWelcomeShown(false)
    welcomeGenerationRef.current = false // Reset welcome generation ref
    clearError()

    // sound effects disabled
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
      <audio ref={audioRef} autoPlay hidden />
      <div
        className="bg-card/95 backdrop-blur-xl rounded-t-2xl p-5 md:p-7 border border-border/50 shadow-2xl"
      >
        <div className="flex items-center justify-between">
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
            <div className="text-xs text-muted-foreground space-y-1 text-right hidden md:block bg-muted/50 px-3 py-2 rounded-lg">
              {usage && <div className="font-medium">Tokens: {usage.tokens}</div>}
              {ttsUsage ? (
                <div className="text-xs">
                  TTS: {ttsUsage.character_count}
                  {ttsUsage.character_limit ? ` / ${ttsUsage.character_limit}` : ""}
                </div>
              ) : (
                <div className="text-xs">TTS: Loading...</div>
              )}
            </div>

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

        {!hasAllKeys && isLoaded && (
          <div className="mt-5 p-4 bg-amber-500/10 border border-amber-500/20 rounded-xl flex items-start gap-3">
            <AlertCircle className="h-5 w-5 text-amber-500 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <p className="text-amber-600 dark:text-amber-500 text-sm font-medium">API Keys Required</p>
              <p className="text-amber-600/80 dark:text-amber-500/80 text-xs mt-1">
                {!hasGeminiKey && !hasElevenLabsKey ? "Please configure your Gemini and ElevenLabs API keys to start chatting." : 
                 !hasGeminiKey ? "Please configure your Gemini API key to enable AI conversations." :
                 "Please configure your ElevenLabs API key to enable text-to-speech."}
              </p>
            </div>
          </div>
        )}

        {gemmaError && (
          <div className="mt-5 p-4 bg-destructive/5 border border-destructive/20 rounded-xl">
            <p className="text-destructive text-sm font-medium">{gemmaError}</p>
          </div>
        )}
      </div>

      {/* Emotion showcase row moved into sticky area inside scroll below */}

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
                  isTTSEnabled={audioSettings.ttsEnabled}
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
        <ChatInput onSendMessage={handleSendMessage} disabled={isGemmaLoading || !hasGeminiKey} character={character} />
      </div>

      {/* Removed floating CharacterImageDisplay to avoid duplicate images */}
    </div>
  )
}
