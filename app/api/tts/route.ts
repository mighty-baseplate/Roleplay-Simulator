import { NextRequest, NextResponse } from "next/server"

// Temporary switch to ElevenLabs TTS
// Expects ELEVENLABS_API_KEY in env. Optional query: voice_id
// Docs: https://api.elevenlabs.io

export async function POST(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const voiceId = searchParams.get("voice_id") || "21m00Tcm4TlvDq8ikWAM" // default: Rachel
    
    const body = await request.json().catch(() => ({})) as { text?: string; model_id?: string; voice_settings?: any; apiKey?: string }
    const text = body?.text || ""
    const apiKey = body?.apiKey || ""
    
    if (!apiKey) {
      return new NextResponse("ElevenLabs API key not provided. Please configure your API key in settings.", { status: 400 })
    }
    
    if (!text) {
      return new NextResponse("Missing text", { status: 400 })
    }

    const upstream = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "xi-api-key": apiKey as string,
        "accept": "audio/mpeg",
      },
      body: JSON.stringify({
        text,
        model_id: body?.model_id || "eleven_monolingual_v1",
        voice_settings: body?.voice_settings || { stability: 0.4, similarity_boost: 0.7 },
      }),
    })

    if (!upstream.ok) {
      const errText = await upstream.text().catch(() => "")
      return new NextResponse(errText || "Upstream TTS error", { status: upstream.status })
    }

    const arrayBuffer = await upstream.arrayBuffer()
    if (!arrayBuffer || arrayBuffer.byteLength === 0) {
      return new NextResponse("No audio", { status: 204 })
    }

    return new NextResponse(arrayBuffer, {
      status: 200,
      headers: {
        "Content-Type": "audio/mpeg",
        "Cache-Control": "no-store",
      },
    })
  } catch (e: any) {
    return new NextResponse(e?.message || "TTS proxy error", { status: 500 })
  }
}


