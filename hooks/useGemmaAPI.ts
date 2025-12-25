"use client"

import { useState, useCallback } from "react"
import type { Character, Message } from "@/types/character"
import { extractSelectiveTTSText } from "@/lib/ttsUtils"

interface GemmaAPIResponse {
  success: boolean
  content?: string
  emotion?: string
  ttsText?: string
  usage?: { tokens: number }
  error?: string
}

interface UseGemmaAPIReturn {
  sendMessage: (message: string, character: Character, history: Message[], apiKey?: string) => Promise<GemmaAPIResponse>
  isLoading: boolean
  error: string | null
  usage: { tokens: number }
  clearError: () => void
}

export function useGemmaAPI(): UseGemmaAPIReturn {
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [usage, setUsage] = useState({ tokens: 0 })

  const sendMessage = useCallback(
    async (message: string, character: Character, history: Message[], apiKey?: string): Promise<GemmaAPIResponse> => {
      setIsLoading(true)
      setError(null)

      try {
        const historyText = history
          .slice(-5)
          .map((m) => `${m.sender === "user" ? "User" : character.name}: ${m.text}`)
          .join("\n")

        const msgLower = message.toLowerCase()
        const desiredAction =
          /(\bhi\b|\bhello\b|greet|welcome|wave)/.test(msgLower) ? "waves" :
          /(alas|sorrow|regret|sad|unhappy)/.test(msgLower) ? "sighs" :
          /(wow|shock|surpris|astonish|dragon)/.test(msgLower) ? "gasps" :
          /(hmm|consider|ponder|think)/.test(msgLower) ? "nods" :
          /(joy|happy|smile|cheer|delight)/.test(msgLower) ? "smiles" : ""

        const actionInstruction = desiredAction
          ? `Begin with exactly "${desiredAction}" followed by a space.`
          : `Begin with exactly one action word followed by a space from: smiles | nods | waves | sighs | gasps.`

        // Use Gemini API through our backend route
        console.log("Sending message to Gemini API...")
        try {
          const geminiPayload = {
            messages: [
              ...history.slice(-5).map((m) => ({ role: m.sender === "user" ? "user" : "assistant", content: m.text })),
              { role: "user", content: message },
            ],
            characterName: character.name,
            characterPersonality: character.prompt,
            actionInstruction,
            apiKey: apiKey || "",
          }
          
          const geminiRes = await fetch("/api/gemini", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(geminiPayload),
          })
          
          if (geminiRes.ok) {
            const response = await geminiRes.json()
            if (response?.success) {
              const text = response.content
              const emotion = response.emotion || inferEmotionFromText(text)
              const ttsText = response.ttsText || extractSelectiveTTSText(text) || ""
              const tokensUsed = response.usage?.tokens || 0
              
              console.log("Gemini response text:", text)
              console.log("Gemini tokens:", tokensUsed)
              setUsage((prev) => ({ tokens: prev.tokens + tokensUsed }))
              
              return { 
                success: true, 
                content: text, 
                emotion, 
                ttsText, 
                usage: { tokens: tokensUsed } 
              }
            }
          }
          
          throw new Error("Failed to get valid response from Gemini API")
        } catch (err) {
          console.error("Gemini API error:", err)
          throw err
        }
      } catch (e) {
        console.error("API error:", e)
        setError(e instanceof Error ? e.message : "Unknown error")
        return { 
          success: false, 
          content: "I'm having trouble responding right now. Please try again.", 
          emotion: "thinking", 
          ttsText: "hmm", 
          usage: { tokens: 0 },
          error: e instanceof Error ? e.message : "Unknown error"
        }
      } finally {
        setIsLoading(false)
      }
    },
    [],
  )

  const clearError = useCallback(() => setError(null), [])

  return { sendMessage, isLoading, error, usage, clearError }
}

function inferEmotionFromText(text: string): string {
  // Remove action word suggestions in || format (like "| Nods | Waves | Sighs | Data anomaly detected |")
  const cleanedText = text.replace(/\|\s*[^|]*\s*\|/g, " ").replace(/\s{2,}/g, " ").trim()
  const lower = cleanedText.toLowerCase()
  
  // Thinking indicators
  if (lower.includes("*hmm") || lower.includes("*thinking") || lower.includes("hmm") || 
      lower.includes("*computing") || lower.includes("*analyzing data") || 
      lower.includes("*chants") || lower.includes("*casts spell") || lower.includes("*weaves magic")) return "thinking"
  
  // Happy indicators  
  if (lower.includes("*smile") || lower.includes("smiles") || 
      lower.includes("*drops beat") || lower.includes("*vibes") || lower.includes("*spins cosmic")) return "happy"
  
  // Sad indicators
  if (lower.includes("*sigh") || lower.includes("sighs") || 
      lower.includes("*system error") || lower.includes("*processing error") || 
      lower.includes("*data corruption") || lower.includes("*malfunction")) return "sad"
  
  // Waving indicators
  if (lower.includes("*wave") || lower.includes("waves") || lower.includes("*waves staff")) return "waving"
  
  // Surprised indicators
  if (lower.includes("*gasp") || lower.includes("gasps") || lower.includes("surpris") ||
      lower.includes("*data anomaly") || lower.includes("*unexpected input") || 
      lower.includes("*processing anomaly") || lower.includes("*system overload")) return "surprised"
  
  return "neutral"
}


