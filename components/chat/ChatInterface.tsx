"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { characters } from "@/data/characters"
import type { Character } from "@/types/character"
import { ChatContainer } from "./ChatContainer"

interface ChatInterfaceProps {
  characterId: string
}

export function ChatInterface({ characterId }: ChatInterfaceProps) {
  const router = useRouter()
  const [character, setCharacter] = useState<Character | null>(null)

  useEffect(() => {
    const foundCharacter = characters.find((c) => c.id === characterId)
    if (foundCharacter) {
      setCharacter(foundCharacter)
    } else {
      router.push("/characters")
    }
  }, [characterId, router])

  if (!character) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 dark:from-slate-900 dark:via-blue-900 dark:to-purple-900">
      <div className="p-4">
        <Button variant="ghost" onClick={() => router.push("/characters")} className="mb-4">
          <span className="mr-2">←</span>
          Back to Characters
        </Button>
      </div>

      <ChatContainer character={character} />
    </div>
  )
}
