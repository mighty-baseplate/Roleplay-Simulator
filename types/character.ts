export interface Character {
  id: string
  name: string
  avatar: string
  personality: string
  description: string
  themeColor: string
  backgroundColor: string
  prompt: string
  voiceId: string // from the ElevenLabs voice library
  browserVoice: { pitch: number; rate: number }
  voiceSettings: {
    stability: number
    similarity_boost: number
    style: number
    use_speaker_boost: boolean
  }
  emotionalImages: {
    neutral: string
    happy: string
    thinking: string
    sad: string
    waving: string
    surprised: string
  }
}

export interface Message {
  id: string
  text: string
  sender: "user" | "ai"
  timestamp: Date
  avatar: string
  emotion?: string
  failed?: boolean
}
