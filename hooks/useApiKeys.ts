"use client"

import { useState, useEffect, useCallback } from "react"

interface ApiKeys {
  geminiApiKey: string
  elevenLabsApiKey: string
}

const STORAGE_KEY = "roleplay_api_keys"

export function useApiKeys() {
  const [apiKeys, setApiKeys] = useState<ApiKeys>({
    geminiApiKey: "",
    elevenLabsApiKey: "",
  })
  const [isLoaded, setIsLoaded] = useState(false)

  // Load API keys from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY)
      if (stored) {
        const parsed = JSON.parse(stored)
        setApiKeys(parsed)
      }
    } catch (error) {
      console.error("Failed to load API keys:", error)
    } finally {
      setIsLoaded(true)
    }
  }, [])

  // Save API keys to localStorage
  const saveApiKeys = useCallback((keys: Partial<ApiKeys>) => {
    setApiKeys((prev) => {
      const updated = { ...prev, ...keys }
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(updated))
      } catch (error) {
        console.error("Failed to save API keys:", error)
      }
      return updated
    })
  }, [])

  // Clear all API keys
  const clearApiKeys = useCallback(() => {
    setApiKeys({
      geminiApiKey: "",
      elevenLabsApiKey: "",
    })
    try {
      localStorage.removeItem(STORAGE_KEY)
    } catch (error) {
      console.error("Failed to clear API keys:", error)
    }
  }, [])

  // Check if API keys are configured
  const hasGeminiKey = Boolean(apiKeys.geminiApiKey?.trim())
  const hasElevenLabsKey = Boolean(apiKeys.elevenLabsApiKey?.trim())
  const hasAllKeys = hasGeminiKey && hasElevenLabsKey

  return {
    apiKeys,
    saveApiKeys,
    clearApiKeys,
    hasGeminiKey,
    hasElevenLabsKey,
    hasAllKeys,
    isLoaded,
  }
}
