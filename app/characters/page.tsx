"use client"

import { CharacterPicker } from "@/components/character/CharacterPicker"
import { ApiKeySetupPrompt } from "@/components/api-key-setup-prompt"

export default function CharactersPage() {
  return (
    <>
      <CharacterPicker />
      <ApiKeySetupPrompt />
    </>
  )
}
