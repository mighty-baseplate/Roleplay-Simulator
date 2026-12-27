import { mapActionToEmotion, mapTextToEmotion } from "./emotion.ts"

export const EMOTIONS = ["neutral", "happy", "thinking", "sad", "waving", "surprised"] as const
export type Emotion = (typeof EMOTIONS)[number]

// The prompt asks for one of these as the first word. Anywhere else they are ordinary words.
const LEADING_ACTION = /^[*([\s]*(smiles|nods|waves|sighs|gasps)\b[*)\]]*[\s.,:;!-]*/i
const STAGE_DIRECTION = /\*([^*]+)\*|\(([^)]+)\)/g

export function parseReply(raw: string, characterName: string): { text: string; emotion: Emotion } {
  let text = raw.trim()
  if (text.toLowerCase().startsWith(`${characterName.toLowerCase()}:`)) {
    text = text.slice(characterName.length + 1).trim()
  }

  let action = ""
  const leading = text.match(LEADING_ACTION)
  if (leading) {
    action = leading[1]
    text = text.slice(leading[0].length)
    text = text.charAt(0).toUpperCase() + text.slice(1)
  }

  let emotion = mapActionToEmotion(action)
  if (emotion === "neutral") {
    for (const match of text.matchAll(STAGE_DIRECTION)) {
      emotion = emotionOfDirection(match[1] ?? match[2])
      if (emotion !== "neutral") break
    }
  }
  if (emotion === "neutral") emotion = mapTextToEmotion(text)
  return { text, emotion: emotion as Emotion }
}

// "strokes beard thoughtfully" is not in the table, but "strokes beard" is.
function emotionOfDirection(direction: string): string {
  const words = direction.toLowerCase().replace(/[^a-z\s]/g, "").trim().split(/\s+/)
  for (let length = words.length; length > 0; length--) {
    const emotion = mapActionToEmotion(words.slice(0, length).join(" "))
    if (emotion !== "neutral") return emotion
  }
  return "neutral"
}

// What the chat bubble shows: the words without stage directions.
export function spokenWords(text: string): string {
  const words = text
    .replace(/\*[^*]*\*/g, " ")
    .replace(/^\s*\([^)]*\)/, " ")
    .replace(/\s+/g, " ")
    .trim()
  return words || text.replace(/\*/g, "").trim()
}

export function textForSpeech(text: string): string {
  return spokenWords(text)
    .replace(/https?:\/\/\S+|www\.\S+/gi, " ")
    .replace(/[^\p{L}\p{M}\p{N}\s.,!?'"-]/gu, " ")
    .replace(/\s+/g, " ")
    .trim()
}
