"use client"

import { useState, useEffect, useCallback } from "react"
import { audioService, type SoundEffect } from "@/services/audioService"

export function useAudioSystem() {
  const [settings, setSettings] = useState(audioService.getSettings())

  useEffect(() => {
    setSettings(audioService.getSettings())
  }, [])

  const playSound = useCallback(async (effect: SoundEffect, volume?: number) => {
    await audioService.playSound(effect, volume)
  }, [])

  const setMasterVolume = useCallback((volume: number) => {
    audioService.setMasterVolume(volume)
    setSettings(audioService.getSettings())
  }, [])

  const setSoundEffectsEnabled = useCallback((enabled: boolean) => {
    audioService.setSoundEffectsEnabled(enabled)
    setSettings(audioService.getSettings())
  }, [])

  const setTTSEnabled = useCallback((enabled: boolean) => {
    audioService.setTTSEnabled(enabled)
    setSettings(audioService.getSettings())
  }, [])

  const stopAllSounds = useCallback(() => {
    audioService.stopAllSounds()
  }, [])

  return {
    settings,
    playSound,
    setMasterVolume,
    setSoundEffectsEnabled,
    setTTSEnabled,
    stopAllSounds,
  }
}
