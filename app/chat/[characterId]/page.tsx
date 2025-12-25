"use client"

import { ChatInterface } from "@/components/chat/ChatInterface"
import { ApiKeySetupPrompt } from "@/components/api-key-setup-prompt"
import { useParams } from "next/navigation"

export default function ChatPage() {
  const params = useParams()
  const characterId = params.characterId as string

  return (
    <>
      <ChatInterface characterId={characterId} />
      <ApiKeySetupPrompt />
    </>
  )
}
