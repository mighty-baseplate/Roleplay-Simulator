"use server"

export async function debugEnvironmentVariables() {
  return {
    geminiApiKey: process.env.GEMINI_API_KEY ? "SET" : "NOT SET",
    elevenLabsApiKey: process.env.ELEVENLABS_API_KEY ? "SET" : "NOT SET",
    geminiKeyLength: process.env.GEMINI_API_KEY?.length || 0,
    elevenLabsKeyLength: process.env.ELEVENLABS_API_KEY?.length || 0,
  }
}
