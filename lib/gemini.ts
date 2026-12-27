import type { Character, Message } from "@/types/character"

// "latest" follows Google's current small model, so the app keeps working when a dated one is retired.
// https://ai.google.dev/gemini-api/docs/models
export const GEMINI_MODEL = "gemini-flash-lite-latest"

const HISTORY_LENGTH = 6

interface GeminiRequest {
  systemInstruction: { parts: { text: string }[] }
  contents: { role: "user" | "model"; parts: { text: string }[] }[]
}

function openingAction(message: string): string {
  const text = message.toLowerCase()
  if (/\b(hi|hello|hey|greet\w*|welcome|waves?)\b/.test(text)) return "waves"
  if (/\b(alas|sorrow|regret|sad|unhappy)\b/.test(text)) return "sighs"
  if (/\b(wow|shock\w*|surpris\w*|astonish\w*|dragon)\b/.test(text)) return "gasps"
  if (/\b(hmm+|consider|ponder|think)\b/.test(text)) return "nods"
  if (/\b(joy|happy|smile|cheer\w*|delight)\b/.test(text)) return "smiles"
  return ""
}

export function buildGeminiRequest(message: string, character: Character, history: Message[]): GeminiRequest {
  const action = openingAction(message)
  const instruction = `Guidelines: Stay fully in character. If a request is unsafe, do not mention safety policies; instead, gently steer the topic to a wholesome alternative. Otherwise, be helpful and engaging.
Reply in one complete sentence, no more than 100 tokens. End with punctuation, never mid-word.
${
  action
    ? `Begin with exactly "${action}" followed by a space.`
    : "Begin with exactly one action word followed by a space from: smiles | nods | waves | sighs | gasps."
}

Role: ${character.name}
${character.prompt}`

  const contents: GeminiRequest["contents"] = history.slice(-HISTORY_LENGTH).map((m) => ({
    role: m.sender === "user" ? "user" : "model",
    parts: [{ text: m.text }],
  }))
  // A chat has to open with the user, but here the character speaks first.
  if (contents[0]?.role === "model") contents.unshift({ role: "user", parts: [{ text: "Hello!" }] })
  contents.push({ role: "user", parts: [{ text: message }] })

  return { systemInstruction: { parts: [{ text: instruction }] }, contents }
}

export function describeGeminiError(status: number, detail = ""): string {
  if (/api key/i.test(detail) || status === 401 || status === 403) {
    return "Google did not accept the Gemini API key. Check it in settings."
  }
  if (status === 429) return "The Gemini free limit has been reached. Wait a minute and try again."
  if (status >= 500) return "Gemini is busy right now. Please try again."
  return detail || `Gemini returned an error (${status}).`
}

export async function askGemini(
  message: string,
  character: Character,
  history: Message[],
  apiKey: string,
): Promise<{ text: string; tokens: number }> {
  if (!apiKey) throw new Error("Add your Gemini API key in settings to start chatting.")

  const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
    body: JSON.stringify(buildGeminiRequest(message, character, history)),
  }).catch(() => {
    throw new Error("Could not reach Gemini. Check your internet connection.")
  })

  const body = await res.json().catch(() => null)
  if (!res.ok) throw new Error(describeGeminiError(res.status, body?.error?.message))

  const parts: { text?: string; thought?: boolean }[] = body?.candidates?.[0]?.content?.parts ?? []
  const text = parts
    .filter((part) => !part.thought)
    .map((part) => part.text ?? "")
    .join("")
    .trim()
  if (!text) throw new Error("Gemini sent back an empty reply. Try wording that differently.")
  return { text, tokens: body?.usageMetadata?.totalTokenCount ?? 0 }
}
