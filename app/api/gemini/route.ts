import { NextResponse } from "next/server"
import { GoogleGenerativeAI } from "@google/generative-ai"
import type { ChatMessage } from "@/app/actions/gemini"
import { extractSelectiveTTSText } from "@/lib/ttsUtils"

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const messages: ChatMessage[] = body?.messages || []
    const characterName: string = body?.characterName || "AI Assistant"
    const characterPersonality: string = body?.characterPersonality || "Helpful and concise"
    const actionInstruction: string = body?.actionInstruction || "Begin with exactly one action word followed by a space from: smiles | nods | waves | sighs | gasps."
    const apiKey: string = body?.apiKey || ""

    if (!apiKey) {
      return NextResponse.json({ 
        success: false, 
        error: "Gemini API key not provided. Please configure your API key in settings." 
      }, { status: 400 })
    }

    // Create a new GoogleGenerativeAI instance with the user's API key
    const genAI = new GoogleGenerativeAI(apiKey)

    // Build conversation history
    const historyText = messages
      .slice(-5)
      .map((m: ChatMessage) => `${m.role === "user" ? "User" : characterName}: ${m.content}`)
      .join("\n")

    const prompt = `Guidelines: Stay fully in character. If a request is unsafe, do not mention safety policies; instead, gently steer the topic to a wholesome alternative. Otherwise, be helpful and engaging.
Reply in one complete sentence, no more than 100 tokens. End with punctuation, never mid-word. ${actionInstruction}
- Choose action by user intent: greetings/hello/hi → waves; alas/sorrow/sad/regret → sighs; wow/astonish/shock/surprise → gasps; hmm/consider/think/ponder → nods; joy/happy/smile/cheer → smiles.

Role: ${characterName}
${characterPersonality}
Last 5 messages: ${historyText}
User: ${messages[messages.length - 1]?.content || ""}
Assistant:`

    // Use Gemini API
    console.log("Sending request to Gemini API...")
    const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash-001" })
    
    const result = await model.generateContent(prompt)
    const response = await result.response
    
    // Check if response is valid
    if (!response) {
      throw new Error("No response received from Gemini API")
    }
    
    const content = response.text()
    
    if (!content) {
      throw new Error("Empty response from Gemini API")
    }

    // Calculate token usage
    const tokensUsed = response.usageMetadata?.totalTokenCount || Math.round(content.length / 4)

    // Derive emotion from response content
    const emotion = inferEmotionFromText(content)
    const ttsText = extractSelectiveTTSText(content) || ""

    console.log("Gemini response:", {
      content: content.substring(0, 100) + "...",
      emotion,
      tokensUsed
    })

    return NextResponse.json({
      success: true,
      content,
      emotion,
      ttsText,
      usage: { tokens: tokensUsed }
    })
  } catch (e: any) {
    const message = e?.message || "Unknown error"
    console.error("Gemini API error details:", {
      message,
      status: e?.status,
      statusText: e?.statusText,
      error: e
    })
    return NextResponse.json({ 
      success: false, 
      error: `Gemini API Error: ${message}` 
    }, { status: 500 })
  }
}

function inferEmotionFromText(text: string): string {
  const lower = text.toLowerCase()
  
  if (lower.includes("*hmm") || lower.includes("thinking") || lower.includes("hmm") || 
      lower.includes("nods") || lower.includes("*nod")) return "thinking"
  else if (lower.includes("smiles") || lower.includes("*smile") || 
           lower.includes("happy") || lower.includes("joy")) return "happy"
  else if (lower.includes("sighs") || lower.includes("*sigh") || 
           lower.includes("sad") || lower.includes("disappointed")) return "sad"
  else if (lower.includes("waves") || lower.includes("*wave") || 
           lower.includes("greet") || lower.includes("hello")) return "waving"
  else if (lower.includes("gasps") || lower.includes("*gasp") || 
           lower.includes("surpris") || lower.includes("amazing")) return "surprised"
  
  return "neutral"
}


