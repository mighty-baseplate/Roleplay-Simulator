"use client"

import { useState, useEffect } from "react"
import type { Character } from "@/types/character"
import type { Emotion } from "@/lib/reply"

interface DynamicCharacterImageProps {
  character: Character
  emotion: Emotion
  size?: "sm" | "md" | "lg" | "xl" | "xxl"
  className?: string
  showEmotionIndicator?: boolean
}

const sizeClasses = {
  sm: "w-12 h-12",
  md: "w-16 h-16",
  lg: "w-24 h-24",
  xl: "w-32 h-32",
  xxl: "w-64 h-64",
}

export function DynamicCharacterImage({
  character,
  emotion,
  size = "md",
  className = "",
  showEmotionIndicator = false,
}: DynamicCharacterImageProps) {
  const [currentImage, setCurrentImage] = useState(character.emotionalImages[emotion] || character.avatar)
  const [isTransitioning, setIsTransitioning] = useState(false)

  // Load every expression up front so the face changes without a flicker.
  useEffect(() => {
    Object.values(character.emotionalImages).forEach((src) => {
      new Image().src = src
    })
  }, [character])

  // Handle emotion changes with smooth transitions
  useEffect(() => {
    const newImage = character.emotionalImages[emotion] || character.avatar

    if (newImage !== currentImage) {
        setIsTransitioning(true)

      // Short delay for transition effect
      setTimeout(() => {
        setCurrentImage(newImage)
        setIsTransitioning(false)
      }, 150)
    }
  }, [emotion, character, currentImage])

  const getEmotionColor = (emotion: Emotion) => {
    const emotionColors = {
      happy: "#22C55E",
      sad: "#EF4444",
      thinking: "#3B82F6",
      surprised: "#F59E0B",
      waving: "#8B5CF6",
      neutral: "#6B7280",
    }
    return emotionColors[emotion] || emotionColors.neutral
  }

  return (
    <div className={`relative ${sizeClasses[size]} ${className}`}>
      <img
        src={currentImage || "/placeholder.svg"}
        alt={`${character.name} - ${emotion}`}
        className={`w-full h-full rounded-full border-3 border-white shadow-lg object-cover transition-all duration-300 ${
          isTransitioning ? "opacity-90 scale-105" : "opacity-100 scale-100"
        }`}
        style={{
          borderColor: character.themeColor + "40",
        }}
      />

      {/* Character theme glow effect */}
      <div
        className="absolute inset-0 rounded-full transition-all duration-300"
        style={{
          boxShadow: `inset 0 0 20px ${character.themeColor}20, 0 0 15px ${character.themeColor}15`,
        }}
      />

      {/* Emotion indicator */}
      {showEmotionIndicator && (
        <div
          className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full border-2 border-white shadow-sm transition-all duration-300"
          style={{ backgroundColor: getEmotionColor(emotion) }}
          title={`Emotion: ${emotion}`}
        />
      )}

      {/* Loading indicator for image transitions */}
      {isTransitioning && (
        <div className="absolute inset-0 flex items-center justify-center bg-white/20 rounded-full">
          <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
        </div>
      )}
    </div>
  )
}
