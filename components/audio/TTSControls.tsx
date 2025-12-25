"use client"

import { Button } from "@/components/ui/button"
import type { Character } from "@/types/character"

interface TTSControlsProps {
  isGenerating: boolean
  isPlaying: boolean
  isTTSEnabled: boolean
  onToggleTTS: () => void
  onPlay: (text: string, character: Character) => void
  onStop: () => void
  text?: string
  character: Character
  error?: string | null
}

export function TTSControls({
  isGenerating,
  isPlaying,
  isTTSEnabled,
  onToggleTTS,
  onPlay,
  onStop,
  text,
  character,
  error,
}: TTSControlsProps) {
  const handlePlay = () => {
    if (text && character) {
      onPlay(text, character)
    }
  }

  return (
    <div className="flex items-center gap-2">
      {/* TTS Enable/Disable Toggle */}
      <Button
        variant="ghost"
        size="sm"
        onClick={onToggleTTS}
        className={`transition-colors ${
          isTTSEnabled ? "text-green-600 hover:text-green-700" : "text-gray-400 hover:text-gray-500"
        }`}
        title={isTTSEnabled ? "Disable Text-to-Speech" : "Enable Text-to-Speech"}
      >
        {isTTSEnabled ? "🔊" : "🔇"}
      </Button>

      {/* Play/Pause/Stop Controls */}
      {isTTSEnabled && text && (
        <div className="flex items-center gap-1">
          {isGenerating ? (
            <Button variant="ghost" size="sm" disabled>
              ⏳
            </Button>
          ) : isPlaying ? (
            <Button
              variant="ghost"
              size="sm"
              onClick={onStop}
              className="text-red-500 hover:text-red-600"
              title="Stop TTS"
            >
              ⏹️
            </Button>
          ) : (
            <Button
              variant="ghost"
              size="sm"
              onClick={handlePlay}
              className="text-blue-500 hover:text-blue-600"
              title="Play TTS"
            >
              ▶️
            </Button>
          )}
        </div>
      )}

      {/* Error indicator */}
      {error && (
        <div className="text-xs text-red-500 max-w-[100px] truncate" title={error}>
          TTS Error
        </div>
      )}
    </div>
  )
}
