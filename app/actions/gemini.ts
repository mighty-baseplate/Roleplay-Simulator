"use server"

import { GoogleGenerativeAI } from "@google/generative-ai"
import { getFallbackResponse, isQuotaExceeded } from "./fallback-responses"
import { extractSelectiveTTSText } from "@/lib/ttsUtils"

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!)

export interface ChatMessage {
  role: "user" | "assistant"
  content: string
  emotion?: string
  ttsText?: string
}

export interface GeminiResponse {
  content: string
  emotion: string
  ttsText: string
  tokensUsed: number
}

export async function sendMessageToGemini(
  messages: ChatMessage[],
  characterName: string,
  characterPersonality: string,
): Promise<GeminiResponse> {
  try {
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" })

    // Build conversation history
    const conversationHistory = messages
      .map((msg) => `${msg.role === "user" ? "Human" : characterName}: ${msg.content}`)
      .join("\n")

    const prompt = `You are ${characterName}, a character with this personality: ${characterPersonality}

IMPORTANT INSTRUCTIONS:
1. Stay completely in character as ${characterName}
2. Respond naturally and conversationally
3. Wrap any text that should be spoken aloud in asterisks like *this text will be spoken*
4. At the end of your response, add a line starting with "EMOTION:" followed by one of: happy, sad, angry, surprised, thinking, neutral, greeting
5. Keep responses engaging but concise (1-3 sentences typically)

EMOTION GUIDELINES:
- Use "thinking" for questions requiring analysis, problem-solving, or when you need to consider something
- Use "happy" for positive responses, compliments, or when sharing good news
- Use "surprised" for unexpected information, revelations, or when learning something new
- Use "sad" for disappointing news, sympathy, or when something unfortunate happens
- Use "neutral" for factual responses, explanations, or straightforward answers
- Use "greeting" for welcoming, introductions, or when meeting someone
- Use "angry" only for genuine frustration or when character would be upset

Conversation so far:
${conversationHistory}`

    const response = await model.generateContent(prompt)
    const responseText = response.response.text()
    const emotionMatch = responseText.match(/EMOTION: (happy|sad|angry|surprised|thinking|neutral|greeting)$/i)
    const emotion = emotionMatch ? emotionMatch[1].toLowerCase() : "neutral"
    
    // Clean content by removing the EMOTION tag
    const cleanContent = responseText.replace(/EMOTION: (happy|sad|angry|surprised|thinking|neutral|greeting)$/i, "").trim()
    
    // Use selective TTS extraction instead of just asterisk content
    const ttsText = extractSelectiveTTSText(cleanContent) || ""

    return {
      content: cleanContent,
      emotion,
      ttsText,
      tokensUsed: response.response.usageMetadata?.totalTokenCount || 0,
    }
  } catch (error) {
    console.error("Error sending message to Gemini:", error)
    
    // Check if this is a quota exceeded error
    if (error instanceof Error && await isQuotaExceeded(error)) {
      console.log("Quota exceeded, using fallback response for character:", characterName)
      const fallback = await getFallbackResponse(characterName)
      
      return {
        content: fallback.content,
        emotion: fallback.emotion,
        ttsText: fallback.ttsText,
        tokensUsed: 0,
      }
    }
    
    throw error
  }
}
