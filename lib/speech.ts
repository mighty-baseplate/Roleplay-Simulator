import type { Character } from "@/types/character"

const API = "https://api.elevenlabs.io/v1"
const MODEL = "eleven_flash_v2_5"

export interface VoiceUsage {
  used: number
  limit: number
}

let audio: HTMLAudioElement | null = null
let playback = 0

export function stopSpeaking() {
  playback++
  audio?.pause()
  if (typeof speechSynthesis !== "undefined") speechSynthesis.cancel()
}

export function setSpeechVolume(volume: number) {
  if (audio) audio.volume = volume
}

// Plays the character's ElevenLabs voice, or the browser's own voice when there is
// no key or ElevenLabs turns the request down. Library voices need a paid plan:
// https://elevenlabs.io/docs/overview/capabilities/voices
export async function speak(
  text: string,
  character: Character,
  { apiKey, volume }: { apiKey: string; volume: number },
): Promise<"elevenlabs" | "browser" | "stopped"> {
  stopSpeaking()
  const current = playback

  if (apiKey) {
    try {
      const url = await fetchSpeech(text, character, apiKey)
      if (current !== playback) {
        URL.revokeObjectURL(url)
        return "stopped"
      }
      audio = new Audio(url)
      audio.volume = volume
      audio.onended = () => URL.revokeObjectURL(url)
      await audio.play()
      return "elevenlabs"
    } catch (error) {
      if (current !== playback) return "stopped"
      console.warn("ElevenLabs could not speak, using the browser voice:", error)
    }
  }

  if (typeof speechSynthesis === "undefined") return "stopped"
  const utterance = new SpeechSynthesisUtterance(text)
  utterance.volume = volume
  utterance.pitch = character.browserVoice.pitch
  utterance.rate = character.browserVoice.rate
  speechSynthesis.speak(utterance)
  return "browser"
}

async function fetchSpeech(text: string, character: Character, apiKey: string): Promise<string> {
  const res = await fetch(`${API}/text-to-speech/${character.voiceId}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "xi-api-key": apiKey },
    body: JSON.stringify({ text, model_id: MODEL, voice_settings: character.voiceSettings }),
  })
  if (!res.ok) throw new Error(`status ${res.status}`)
  return URL.createObjectURL(await res.blob())
}

export async function fetchVoiceUsage(apiKey: string): Promise<VoiceUsage | null> {
  try {
    const res = await fetch(`${API}/user/subscription`, { headers: { "xi-api-key": apiKey } })
    if (!res.ok) return null
    const body = await res.json()
    if (typeof body.character_count !== "number") return null
    return { used: body.character_count, limit: body.character_limit ?? 0 }
  } catch {
    return null
  }
}
