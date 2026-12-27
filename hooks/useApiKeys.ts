"use client"

import { useSyncExternalStore } from "react"
import { createStoredValue } from "@/lib/store"

const store = createStoredValue("roleplay_api_keys", { geminiApiKey: "", elevenLabsApiKey: "" })

const noSubscription = () => () => {}

export function useApiKeys() {
  const apiKeys = store.use()
  // False while the server's HTML is on screen, when the saved keys are not known yet.
  const isLoaded = useSyncExternalStore(noSubscription, () => true, () => false)

  return {
    apiKeys,
    saveApiKeys: store.set,
    hasGeminiKey: Boolean(apiKeys.geminiApiKey.trim()),
    hasElevenLabsKey: Boolean(apiKeys.elevenLabsApiKey.trim()),
    isLoaded,
  }
}
