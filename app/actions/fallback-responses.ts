"use server"

import { extractSelectiveTTSText } from "@/lib/ttsUtils"

export interface FallbackResponse {
  content: string
  emotion: string
  ttsText: string
}

// Fallback responses for when API quota is exceeded
const fallbackResponses: Record<string, FallbackResponse[]> = {
  "AI Assistant": [
    {
      content: "*I apologize, but I'm currently experiencing some technical difficulties with my main systems.* Let me try to help you with a basic response while my systems recover.",
      emotion: "thinking",
      ttsText: "I apologize"
    },
    {
      content: "*My systems are running on backup power right now.* I might not be as eloquent as usual, but I'm still here to chat with you!",
      emotion: "neutral",
      ttsText: "hmm"
    },
    {
      content: "*I'm operating in limited mode due to high system load.* Please bear with me while I provide simpler responses.",
      emotion: "thinking",
      ttsText: "oh"
    }
  ],
  "Gandalf the Grey": [
    {
      content: "*A wizard's power has its limits, dear friend.* Even I must conserve my magical energies when the need arises. *Let us speak of simpler things while I gather my strength.*",
      emotion: "thinking",
      ttsText: "hmm yes"
    },
    {
      content: "*The winds of magic blow differently today.* I sense disturbances in the ethereal realm. *Perhaps we should continue our conversation when the stars align more favorably.*",
      emotion: "thinking",
      ttsText: "indeed"
    },
    {
      content: "*My connection to the Valar seems clouded at the moment.* But a wise wizard always has backup plans! *Tell me, what wisdom do you seek from this old wanderer?*",
      emotion: "neutral",
      ttsText: "ah well"
    }
  ],
  "Detective Holmes": [
    {
      content: "*Most curious, Watson... or rather, my dear visitor.* My usual deductive faculties seem somewhat... *diminished* today. Perhaps it's the fog affecting my mental processes.",
      emotion: "thinking",
      ttsText: "most curious"
    },
    {
      content: "*The game is afoot, but the clues seem rather... foggy today.* My powers of observation are temporarily impaired. *Do forgive my less than stellar deductions.*",
      emotion: "thinking",
      ttsText: "hmm"
    },
    {
      content: "*Elementary limitations, my dear friend.* Even the greatest detective must occasionally work with... *shall we say... reduced resources.* But the conversation is still stimulating!",
      emotion: "neutral",
      ttsText: "elementary"
    }
  ],
  "Medieval Knight": [
    {
      content: "*By my sword and honor, I find myself in a most peculiar predicament!* My usual eloquence in battle and conversation seems... *temporarily diminished.* But fear not, I shall persevere!",
      emotion: "thinking",
      ttsText: "by my sword"
    },
    {
      content: "*A knight's strength comes not just from his sword, but from his spirit.* Though my words may be simpler today, *my honor remains intact!* How may this humble knight serve you?",
      emotion: "neutral",
      ttsText: "indeed"
    },
    {
      content: "*Even the mightiest warriors must rest and recover.* Consider this a brief respite between grand adventures! *What tales would you have me share from my simpler memories?*",
      emotion: "thinking",
      ttsText: "hmm"
    }
  ],
  "Mystical Sorceress": [
    {
      content: "*The mystical energies seem... disrupted today.* My connection to the arcane arts is wavering. *Perhaps the cosmic forces are in flux, limiting my magical responses.*",
      emotion: "thinking",
      ttsText: "ah"
    },
    {
      content: "*Even a sorceress must conserve her magical essence.* The spell components for complex enchantments are... *temporarily unavailable.* But simple magic still flows through me!",
      emotion: "thinking",
      ttsText: "hmm yes"
    },
    {
      content: "*The stars whisper of limitations today.* My crystal ball shows only clouded visions. *But worry not, dear seeker, for wisdom can be found even in simplicity.*",
      emotion: "neutral",
      ttsText: "oh dear"
    }
  ]
}

// Generic responses that work for any character
const genericFallbackResponses: FallbackResponse[] = [
  {
    content: "*I'm having some technical difficulties right now.* Please excuse my simpler responses while my systems recover.",
    emotion: "thinking",
    ttsText: "oh"
  },
  {
    content: "*That's an interesting point!* I'm operating with limited capabilities at the moment, but I appreciate our conversation.",
    emotion: "neutral",
    ttsText: "hmm"
  },
  {
    content: "*I understand what you're saying.* My responses might be a bit simpler than usual today due to system limitations.",
    emotion: "neutral",
    ttsText: "yes"
  },
  {
    content: "*Thank you for your patience.* I'm working through some temporary limitations but I'm still here to chat!",
    emotion: "neutral",
    ttsText: "ah"
  },
  {
    content: "*That's a thoughtful message.* I'm experiencing some connectivity issues but I appreciate you taking the time to talk with me.",
    emotion: "thinking",
    ttsText: "indeed"
  }
]

let responseCounter = 0

export async function getFallbackResponse(characterName: string): Promise<FallbackResponse> {
  const characterResponses = fallbackResponses[characterName]
  
  let baseResponse: FallbackResponse
  if (characterResponses && characterResponses.length > 0) {
    baseResponse = characterResponses[responseCounter % characterResponses.length]
  } else {
    // Use generic responses if character-specific ones aren't available
    baseResponse = genericFallbackResponses[responseCounter % genericFallbackResponses.length]
  }
  
  responseCounter++
  
  // Apply selective TTS extraction to the content as a fallback
  // if the predefined ttsText is not appropriate
  const extractedTTS = extractSelectiveTTSText(baseResponse.content)
  const finalTTSText = extractedTTS || baseResponse.ttsText
  
  return {
    ...baseResponse,
    ttsText: finalTTSText
  }
}

export async function isQuotaExceeded(error: Error): Promise<boolean> {
  return error.message.includes('429') || 
         error.message.includes('quota') || 
         error.message.includes('Too Many Requests') ||
         error.message.includes('exceeded your current quota') ||
         error.message.includes('API key expired') ||
         error.message.includes('API_KEY_INVALID')
}
