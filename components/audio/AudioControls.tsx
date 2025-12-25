"use client"

import type React from "react"

import { useState } from "react"
import { useAudioSystem } from "@/hooks/useAudioSystem"
import { Button } from "@/components/ui/button"

interface AudioControlsProps {
  className?: string
}

export function AudioControls({ className = "" }: AudioControlsProps) {
  const { settings, setMasterVolume, setSoundEffectsEnabled, setTTSEnabled, playSound } = useAudioSystem()

  const [showControls, setShowControls] = useState(false)

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const volume = Number.parseFloat(e.target.value)
    setMasterVolume(volume)
  }

  const testSound = () => {
    playSound("notification", 0.5)
  }

  return (
    <div className={`relative ${className}`}>
      <Button
        variant="outline"
        size="sm"
        onClick={() => setShowControls(!showControls)}
        className="flex items-center gap-2"
      >
        <span className="text-lg">🔊</span>
        Audio
      </Button>

      {showControls && (
        <div className="absolute top-full right-0 mt-2 bg-card border border-border rounded-xl shadow-2xl p-4 min-w-64 z-50 backdrop-blur-xl">
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">Master Volume</label>
              <div className="flex items-center gap-3">
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.1"
                  value={settings.masterVolume}
                  onChange={handleVolumeChange}
                  className="flex-1 h-2 bg-muted rounded-lg appearance-none cursor-pointer slider"
                />
                <span className="text-sm text-muted-foreground w-8 font-medium">{Math.round(settings.masterVolume * 100)}%</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
