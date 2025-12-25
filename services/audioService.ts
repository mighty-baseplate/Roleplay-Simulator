export type SoundEffect =
  | "message-send"
  | "message-receive"
  | "typing"
  | "notification"
  | "reset"
  | "character-select"
  | "error"
  | "success"

interface AudioSettings {
  masterVolume: number
  soundEffectsEnabled: boolean
  ttsEnabled: boolean
}

class AudioService {
  private audioCache: Map<SoundEffect, HTMLAudioElement> = new Map()
  private settings: AudioSettings = {
    masterVolume: 0.7,
    soundEffectsEnabled: true,
    ttsEnabled: true,
  }

  private soundEffects: Record<SoundEffect, string> = {
    "message-send": "/sounds/message-send.mp3",
    "message-receive": "/sounds/message-receive.mp3",
    typing: "/sounds/typing.mp3",
    notification: "/sounds/notification.mp3",
    reset: "/sounds/reset.mp3",
    "character-select": "/sounds/character-select.mp3",
    error: "/sounds/error.mp3",
    success: "/sounds/success.mp3",
  }

  constructor() {
    // Only initialize in browser environment
    if (typeof window !== 'undefined') {
      this.loadSettings()
      // Disable preloading to avoid 404s for missing audio files during the hackathon build
      this.settings.soundEffectsEnabled = false
    }
  }

  private loadSettings() {
    if (typeof window === 'undefined' || typeof localStorage === 'undefined') {
      console.log("[AudioService] Server-side rendering detected, using default settings")
      return
    }

    try {
      const saved = localStorage.getItem("roleplay-audio-settings")
      if (saved) {
        this.settings = { ...this.settings, ...JSON.parse(saved) }
      }
    } catch (error) {
      console.warn("[AudioService] Failed to load settings:", error)
    }
  }

  private saveSettings() {
    if (typeof window === 'undefined' || typeof localStorage === 'undefined') {
      return
    }

    try {
      localStorage.setItem("roleplay-audio-settings", JSON.stringify(this.settings))
    } catch (error) {
      console.warn("[AudioService] Failed to save settings:", error)
    }
  }

  private async preloadSounds() {
    // No-op to prevent creating Audio instances that may 404
    return
  }

  async playSound(effect: SoundEffect, volume?: number): Promise<void> {
    // No-op during finals to avoid 404s; enable later when sounds exist
    return

    try {
      let audio = this.audioCache.get(effect)

      if (!audio) {
        // Fallback: create audio on demand
        if (typeof Audio === 'undefined') {
          console.log("[AudioService] Audio not available, skipping sound effect")
          return
        }
        audio = new Audio(this.soundEffects[effect])
        this.audioCache.set(effect, audio)
      }

      // Reset audio to beginning
      audio.currentTime = 0
      audio.volume = (volume ?? this.settings.masterVolume) * this.settings.masterVolume

      await audio.play()
    } catch (error) {
      console.warn(`[AudioService] Failed to play ${effect}:`, error)
    }
  }

  setMasterVolume(volume: number) {
    this.settings.masterVolume = Math.max(0, Math.min(1, volume))
    this.saveSettings()

    // Update all cached audio volumes
    this.audioCache.forEach((audio) => {
      audio.volume = this.settings.masterVolume
    })
  }

  setSoundEffectsEnabled(enabled: boolean) {
    this.settings.soundEffectsEnabled = enabled
    this.saveSettings()
  }

  setTTSEnabled(enabled: boolean) {
    this.settings.ttsEnabled = enabled
    this.saveSettings()
  }

  getSettings(): AudioSettings {
    return { ...this.settings }
  }

  // Stop all currently playing sounds
  stopAllSounds() {
    this.audioCache.forEach((audio) => {
      if (!audio.paused) {
        audio.pause()
        audio.currentTime = 0
      }
    })
  }

  // Clean up resources
  dispose() {
    this.stopAllSounds()
    this.audioCache.clear()
  }
}

// Singleton instance
export const audioService = new AudioService()
