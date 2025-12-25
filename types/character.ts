export interface Character {
  id: string
  name: string
  avatar: string
  personality: string
  description: string
  themeColor: string
  backgroundColor: string
  prompt: string
  voiceId: string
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
  soundEffects?: {
    typing?: string
    notification?: string
  }
}

export interface Message {
  id: string
  text: string
  sender: "user" | "ai"
  timestamp: Date
  avatar: string
  characterId?: string
  emotion?: string
  ttsText?: string
  audioUrl?: string
}

export interface AudioState {
  isTTSEnabled: boolean
  currentlyPlaying: string | null
  soundEffectsEnabled: boolean
  volume: {
    tts: number
    effects: number
  }
  elevenLabsUsage: {
    charactersUsed: number
    limit: number
  }
}
