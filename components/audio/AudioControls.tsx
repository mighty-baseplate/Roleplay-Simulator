"use client"

import type React from "react"

import { useState } from "react"
import { useAudioSettings } from "@/hooks/useAudioSettings"
import { setSpeechVolume, stopSpeaking } from "@/lib/speech"
import { Button } from "@/components/ui/button"

interface AudioControlsProps {
  className?: string
}

export function AudioControls({ className = "" }: AudioControlsProps) {
  const { settings, updateSettings } = useAudioSettings()

  const [showControls, setShowControls] = useState(false)

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const volume = Number.parseFloat(e.target.value)
    updateSettings({ masterVolume: volume })
    setSpeechVolume(volume)
  }

  const handleSpeechToggle = (e: React.ChangeEvent<HTMLInputElement>) => {
    updateSettings({ ttsEnabled: e.target.checked })
    if (!e.target.checked) stopSpeaking()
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
            <label className="flex items-center gap-2 text-sm font-medium text-foreground cursor-pointer">
              <input type="checkbox" checked={settings.ttsEnabled} onChange={handleSpeechToggle} />
              Read replies aloud
            </label>
            <div>
              <label htmlFor="speech-volume" className="block text-sm font-medium text-foreground mb-2">
                Volume
              </label>
              <div className="flex items-center gap-3">
                <input
                  id="speech-volume"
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
