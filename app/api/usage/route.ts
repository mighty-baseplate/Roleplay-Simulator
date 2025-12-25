import { NextRequest, NextResponse } from "next/server"

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const apiKey = searchParams.get("apiKey") || ""
    if (!apiKey) {
      return NextResponse.json({ error: "Missing ElevenLabs API key" }, { status: 500 })
    }

    const resp = await fetch("https://api.elevenlabs.io/v1/user/subscription", {
      headers: { "xi-api-key": apiKey },
      cache: "no-store",
    })
    if (!resp.ok) {
      const t = await resp.text().catch(() => "")
      return NextResponse.json({ error: t || "Upstream error" }, { status: resp.status })
    }
    const json = await resp.json()
    const character_count = json?.character_count ?? 0
    const character_limit = json?.character_limit ?? 0
    return NextResponse.json({ character_count, character_limit })
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || "Usage error" }, { status: 500 })
  }
}


