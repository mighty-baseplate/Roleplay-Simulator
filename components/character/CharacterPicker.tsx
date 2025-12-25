"use client"

import { useState, useEffect, useRef, useCallback, memo } from "react"
import { useRouter } from "next/navigation"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { characters } from "@/data/characters"
import type { Character } from "@/types/character"
import { SettingsDialog } from "@/components/settings-dialog"

export function CharacterPicker() {
  const router = useRouter()
  const [hoveredCharacter, setHoveredCharacter] = useState<string | null>(null)
  const [previewEmotion, setPreviewEmotion] = useState<{ [key: string]: string }>({})
  const [isLoaded, setIsLoaded] = useState(false)
  const emotionIntervalMap = useRef<Record<string, number>>({})

  useEffect(() => {
    setIsLoaded(true)
  }, [])

  // Ensure any running intervals are cleared on unmount
  useEffect(() => {
    return () => {
      Object.values(emotionIntervalMap.current).forEach((intervalId) => {
        if (intervalId) clearInterval(intervalId)
      })
      emotionIntervalMap.current = {}
    }
  }, [])

  const handleCharacterSelect = useCallback((character: Character) => {
    router.push(`/chat/${character.id}`)
  }, [router])

  const handleMouseEnter = useCallback((character: Character) => {
    setHoveredCharacter(character.id)
    const emotions = ["happy", "thinking", "surprised", "waving"]
    let currentIndex = 0

    const cycleEmotions = () => {
      setPreviewEmotion((prev) => ({
        ...prev,
        [character.id]: emotions[currentIndex % emotions.length],
      }))
      currentIndex++
    }

    // If an interval already exists for this character, don't create another
    if (emotionIntervalMap.current[character.id]) return

    cycleEmotions()
    const intervalId = window.setInterval(cycleEmotions, 1200)
    emotionIntervalMap.current[character.id] = intervalId
  }, [])

  const handleMouseLeave = useCallback((characterId: string) => {
    setHoveredCharacter(null)
    setPreviewEmotion((prev) => ({
      ...prev,
      [characterId]: "neutral",
    }))

    // Clear emotion cycling interval
    const intervalId = emotionIntervalMap.current[characterId]
    if (intervalId) {
      clearInterval(intervalId)
      delete emotionIntervalMap.current[characterId]
    }
  }, [])

  const needsDarkText = (themeColor: string) => {
    // Colors that need dark text for better contrast
    const lightColors = ["#FFD700", "#00CED1", "#39FF14"] // Gold, Cyan, Bright Green
    return lightColors.includes(themeColor)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 dark:from-slate-900 dark:via-blue-900 dark:to-purple-900 p-4">
      <div className="max-w-7xl mx-auto">
        {/* Settings Button - Top Right */}
        <div className="flex justify-end mb-8">
          <SettingsDialog />
        </div>
        
        <div
          className={`text-center mb-16 transition-all duration-1000 ${isLoaded ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`}
        >
          <div className="relative inline-block mb-8">
            <div className="absolute inset-0 bg-gradient-to-r from-blue-400 via-purple-500 to-pink-500 rounded-full blur-xl opacity-30 animate-pulse"></div>
            <h1 className="relative text-6xl md:text-7xl font-bold bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent mb-6">
              Choose Your Character
            </h1>
          </div>
          <p className="text-xl md:text-2xl text-gray-700 dark:text-gray-300 max-w-4xl mx-auto leading-relaxed font-medium">
            Select a character to begin your immersive roleplay conversation with AI-powered personalities featuring
            dynamic emotions and professional voice synthesis
          </p>
          <div className="mt-8 flex justify-center gap-4">
            <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-full px-6 py-3 border border-blue-200 dark:border-blue-700">
              <span className="text-sm font-semibold text-blue-700 dark:text-blue-300">🎭 6 Dynamic Emotions</span>
            </div>
            <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-full px-6 py-3 border border-purple-200 dark:border-purple-700">
              <span className="text-sm font-semibold text-purple-700 dark:text-purple-300">🔊 AI Voice Synthesis</span>
            </div>
            <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-full px-6 py-3 border border-pink-200 dark:border-pink-700">
              <span className="text-sm font-semibold text-pink-700 dark:text-pink-300">🤖 Smart AI Conversations</span>
            </div>
          </div>
        </div>

        <div className="space-y-6 max-w-6xl mx-auto">
          {characters.map((character, index) => (
            <MemoCharacterCard
              key={character.id}
              character={character}
              index={index}
              isLoaded={isLoaded}
              isHovered={hoveredCharacter === character.id}
              currentEmotion={previewEmotion[character.id] || "neutral"}
              onMouseEnter={handleMouseEnter}
              onMouseLeave={handleMouseLeave}
              onSelect={handleCharacterSelect}
              needsDarkText={needsDarkText}
            />
          ))}
        </div>

        <div
          className={`text-center mt-20 transition-all duration-1000 delay-700 ${isLoaded ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`}
        >
          <h2 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent mb-12">
            Why Choose Our AI Characters?
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            <div className="group bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl rounded-2xl p-8 border border-white/60 dark:border-gray-700/60 hover:border-blue-300 dark:hover:border-blue-600 transition-all duration-500 hover:scale-105 hover:shadow-xl">
              <div className="text-4xl mb-4 group-hover:scale-110 transition-transform duration-300">🎭</div>
              <h3 className="font-bold text-gray-900 dark:text-white mb-3 text-lg">Dynamic Emotions</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">Characters express 6 different emotions with visual feedback and realistic facial expressions</p>
            </div>
            <div className="group bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl rounded-2xl p-8 border border-white/60 dark:border-gray-700/60 hover:border-purple-300 dark:hover:border-purple-600 transition-all duration-500 hover:scale-105 hover:shadow-xl">
              <div className="text-4xl mb-4 group-hover:scale-110 transition-transform duration-300">🔊</div>
              <h3 className="font-bold text-gray-900 dark:text-white mb-3 text-lg">Professional Voice</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">ElevenLabs AI voices bring characters to life with natural speech patterns and intonation</p>
            </div>
            <div className="group bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl rounded-2xl p-8 border border-white/60 dark:border-gray-700/60 hover:border-pink-300 dark:hover:border-pink-600 transition-all duration-500 hover:scale-105 hover:shadow-xl">
              <div className="text-4xl mb-4 group-hover:scale-110 transition-transform duration-300">🤖</div>
              <h3 className="font-bold text-gray-900 dark:text-white mb-3 text-lg">Smart Conversations</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">Powered by Google Gemini Flash 1.5 AI for intelligent and contextually aware responses</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

type CharacterCardProps = {
  character: Character
  index: number
  isLoaded: boolean
  isHovered: boolean
  currentEmotion: string
  onMouseEnter: (c: Character) => void
  onMouseLeave: (id: string) => void
  onSelect: (c: Character) => void
  needsDarkText: (themeColor: string) => boolean
}

const CharacterCard = ({
  character,
  index,
  isLoaded,
  isHovered,
  currentEmotion,
  onMouseEnter,
  onMouseLeave,
  onSelect,
  needsDarkText,
}: CharacterCardProps) => {
  return (
    <Card
      className={`group relative p-6 cursor-pointer transition-all duration-500 hover:scale-[1.02] hover:shadow-2xl hover:-translate-y-1 border-2 border-transparent hover:border-white/60 dark:hover:border-gray-600/60 backdrop-blur-xl bg-white/70 dark:bg-gray-800/70 ${
        isLoaded ? "opacity-100 translate-y-0" : "opacity-0 translate-y-12"
      }`}
      style={{
        background: `linear-gradient(135deg, ${character.themeColor}15, ${character.themeColor}25, ${character.themeColor}10)`,
        transitionDelay: `${index * 120}ms`,
        boxShadow: isHovered
          ? `0 20px 40px -8px ${character.themeColor}60, 0 0 0 3px ${character.themeColor}40, inset 0 1px 0 rgba(255,255,255,0.1)`
          : `0 8px 20px -4px ${character.themeColor}30, 0 0 0 2px ${character.themeColor}20`,
      }}
      onMouseEnter={() => onMouseEnter(character)}
      onMouseLeave={() => onMouseLeave(character.id)}
      onClick={() => onSelect(character)}
    >
      {/* Horizontal Layout */}
      <div className="flex items-center gap-6 relative">
        {/* Character Image - Left Side */}
        <div className="flex-shrink-0">
          <div className="relative w-32 h-32">
            <div
              className="absolute inset-0 rounded-full blur-lg opacity-60 group-hover:opacity-80 transition-opacity duration-500"
              style={{ backgroundColor: character.themeColor }}
            />
            <div className="relative w-full h-full rounded-full overflow-hidden border-4 border-white/80 dark:border-gray-700/80 shadow-2xl group-hover:border-opacity-100 transition-all duration-500 group-hover:shadow-3xl">
              <img
                src={character.emotionalImages[currentEmotion as keyof typeof character.emotionalImages] || character.avatar}
                alt={`${character.name} - ${currentEmotion}`}
                className="w-full h-full object-cover transition-all duration-300 group-hover:scale-110"
                loading="lazy"
                decoding="async"
                sizes="8rem"
                fetchPriority="low"
              />
            </div>

            {isHovered && currentEmotion && (
              <div
                className="absolute -top-2 -right-2 bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm rounded-full px-2 py-1 shadow-xl border-2 border-current animate-bounce"
                style={{ color: character.themeColor }}
              >
                <span className="text-xs font-bold capitalize">{currentEmotion}</span>
              </div>
            )}
          </div>
        </div>

        {/* Character Details - Right Side */}
        <div className="flex-1 min-w-0">
          <div className="flex flex-col justify-center h-full">
            <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2 group-hover:text-gray-800 dark:group-hover:text-gray-200 transition-colors">
              {character.name}
            </h3>
            <p className="text-gray-700 dark:text-gray-300 text-lg mb-2 font-semibold">{character.personality}</p>
            <p className="text-gray-600 dark:text-gray-400 text-base mb-4 leading-relaxed">{character.description}</p>

            <div className="flex items-center gap-3">
              <Button
                className={`px-6 py-2.5 font-bold rounded-xl transition-all duration-300 hover:shadow-xl hover:scale-105 border-2 border-transparent hover:border-white/40 dark:hover:border-gray-600/40 ${
                  needsDarkText(character.themeColor) ? "text-gray-900" : "text-white"
                }`}
                style={{
                  background: `linear-gradient(135deg, ${character.themeColor}, ${character.themeColor}dd)`,
                  boxShadow: `0 6px 20px ${character.themeColor}40, inset 0 1px 0 rgba(255,255,255,0.2)`,
                  textShadow: needsDarkText(character.themeColor) ? "none" : "0 1px 3px rgba(0,0,0,0.4)",
                }}
              >
                <span className="flex items-center gap-2">
                  Start Conversation
                  <svg
                    className="w-4 h-4 transition-transform group-hover:translate-x-1 group-hover:scale-110"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                  </svg>
                </span>
              </Button>

              <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-all duration-300 transform translate-x-2 group-hover:translate-x-0">
                <div className="bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm rounded-full px-3 py-1.5 text-xs font-semibold text-gray-700 dark:text-gray-300 border border-gray-200 dark:border-gray-600">🎭 6 Emotions</div>
                <div className="bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm rounded-full px-3 py-1.5 text-xs font-semibold text-gray-700 dark:text-gray-300 border border-gray-200 dark:border-gray-600">🔊 Voice AI</div>
                <div className="bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm rounded-full px-3 py-1.5 text-xs font-semibold text-gray-700 dark:text-gray-300 border border-gray-200 dark:border-gray-600">🤖 Smart AI</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Subtle background pattern */}
      <div className="absolute inset-0 opacity-5 pointer-events-none">
        <div
          className="w-full h-full"
          style={{
            backgroundImage: `radial-gradient(circle at 20% 80%, ${character.themeColor} 0%, transparent 50%), radial-gradient(circle at 80% 20%, ${character.themeColor} 0%, transparent 50%)`,
          }}
        />
      </div>
    </Card>
  )
}

const MemoCharacterCard = memo(CharacterCard)
