"use client"

import type { Character } from "@/types/character"
import { cn } from "@/lib/utils"

interface CharacterImageDisplayProps {
  character: Character
  currentEmotion: string
  imageUrl?: string
  position?: "bottom-left" | "bottom-right"
  size?: "small" | "medium" | "large"
}

export function CharacterImageDisplay({
  character,
  currentEmotion,
  imageUrl,
  position = "bottom-right",
  size = "medium",
}: CharacterImageDisplayProps) {
  const sizeClasses = {
    small: "w-20 h-20",
    medium: "w-32 h-32",
    large: "w-48 h-48",
  }

  const positionClasses = {
    "bottom-left": "fixed bottom-4 left-4",
    "bottom-right": "fixed bottom-4 right-4",
  }

  type EmotionKey = keyof typeof character.emotionalImages
  const isKnownEmotion = (e: string): e is EmotionKey =>
    ["neutral", "happy", "thinking", "sad", "waving", "surprised"].includes(e)

  const fallbackSrc = isKnownEmotion(currentEmotion)
    ? character.emotionalImages[currentEmotion]
    : character.emotionalImages.neutral

  const primarySrc = isKnownEmotion(currentEmotion)
    ? character.emotionalImages[currentEmotion]
    : character.emotionalImages.neutral

  return (
    <div className={cn(positionClasses[position], "z-20 hidden md:block")}>
      <div className={cn(sizeClasses[size], "relative")}>
        <img
          src={primarySrc}
          onError={(e) => {
            if (fallbackSrc) (e.currentTarget as HTMLImageElement).src = fallbackSrc
          }}
          alt={`${character.name} - ${currentEmotion}`}
          className="w-full h-full object-cover rounded-full shadow-lg border-4 border-white transition-all duration-300 transform hover:scale-105"
          style={{ boxShadow: `0 0 20px ${character.themeColor}40` }}
        />
        <div
          className="absolute inset-0 rounded-full shadow-inner"
          style={{
            boxShadow: `inset 0 0 20px ${character.themeColor}40`,
          }}
        />
      </div>
    </div>
  )
}
