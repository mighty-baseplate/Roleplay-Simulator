"use client"

import { createStoredValue } from "@/lib/store"

const store = createStoredValue("roleplay-audio-settings", { masterVolume: 0.7, ttsEnabled: true })

export function useAudioSettings() {
  return { settings: store.use(), updateSettings: store.set }
}
