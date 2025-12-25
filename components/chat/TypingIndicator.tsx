"use client"

import type { Character } from "@/types/character"

interface TypingIndicatorProps {
  character: Character
}

export function TypingIndicator({ character }: TypingIndicatorProps) {
  return (
    <div className="flex items-center gap-3 mb-4 animate-in slide-in-from-bottom-2 duration-300">
      <img
        src={character.emotionalImages.thinking || character.avatar}
        alt={`${character.name} is thinking`}
        className="w-8 h-8 md:w-10 md:h-10 rounded-full border-2 border-white shadow-sm flex-shrink-0"
      />

      <div className="bg-card/90 backdrop-blur rounded-2xl rounded-bl-md px-4 py-2 shadow-sm max-w-[220px]">
        <div className="flex items-center gap-3">
          <span className="text-sm text-muted-foreground font-medium">{character.name} is typing</span>
          <div className="flex gap-1 items-center">
            <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: character.themeColor, opacity: 0.7 }} />
            <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: character.themeColor, opacity: 0.7, animation: "blink 1s infinite 0.15s" }} />
            <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: character.themeColor, opacity: 0.7, animation: "blink 1s infinite 0.3s" }} />
          </div>
        </div>
      </div>
    </div>
  )
}

export default TypingIndicator
