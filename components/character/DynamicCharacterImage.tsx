"use client"

import { useState, useEffect, useRef } from "react"
import type { Character } from "@/types/character"

interface DynamicCharacterImageProps {
  character: Character
  emotion: string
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
  const [preloadedImages, setPreloadedImages] = useState<Set<string>>(new Set())
  const imageRef = useRef<HTMLImageElement>(null)

  // Preload all emotional images for this character
  useEffect(() => {
    const preloadImages = async () => {
      const imagesToPreload = Object.values(character.emotionalImages)
      console.log(`[DynamicCharacterImage] Preloading images for ${character.name}:`, imagesToPreload)
      
      const preloadPromises = imagesToPreload.map((src) => {
        return new Promise<string>((resolve, reject) => {
          const img = new Image()
          img.onload = () => {
            console.log(`[DynamicCharacterImage] Successfully loaded: ${src}`)
            resolve(src)
          }
          img.onerror = (error) => {
            console.error(`[DynamicCharacterImage] Failed to load: ${src}`, error)
            reject(src)
          }
          img.src = src
        })
      })

      try {
        const loaded = await Promise.allSettled(preloadPromises)
        const successful = loaded
          .filter((result) => result.status === "fulfilled")
          .map((result) => (result as PromiseFulfilledResult<string>).value)
        const failed = loaded
          .filter((result) => result.status === "rejected")
          .map((result) => (result as PromiseRejectedResult).reason)

        console.log(`[DynamicCharacterImage] Successfully loaded ${successful.length}/${imagesToPreload.length} images for ${character.name}`)
        if (failed.length > 0) {
          console.warn(`[DynamicCharacterImage] Failed to load ${failed.length} images for ${character.name}:`, failed)
        }

        setPreloadedImages(new Set(successful))
      } catch (error) {
        console.warn("[DynamicCharacterImage] Some images failed to preload:", error)
      }
    }

    preloadImages()
  }, [character])

  // Handle emotion changes with smooth transitions
  useEffect(() => {
    const newImage = character.emotionalImages[emotion] || character.avatar
    console.log(`[DynamicCharacterImage] Emotion change for ${character.name}: ${emotion} -> ${newImage}`)

    if (newImage !== currentImage) {
      console.log(`[DynamicCharacterImage] Changing image from ${currentImage} to ${newImage}`)
      setIsTransitioning(true)

      // Short delay for transition effect
      setTimeout(() => {
        setCurrentImage(newImage)
        setIsTransitioning(false)
      }, 150)
    }
  }, [emotion, character, currentImage])

  const getEmotionColor = (emotion: string) => {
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
        ref={imageRef}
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
