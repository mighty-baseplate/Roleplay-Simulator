"use client"

import type React from "react"

import { useState, useRef, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import type { Character } from "@/types/character"

interface ChatInputProps {
  onSendMessage: (message: string) => void
  disabled?: boolean
  placeholder: string
  character: Character
}

export function ChatInput({ onSendMessage, disabled, placeholder, character }: ChatInputProps) {
  const [message, setMessage] = useState("")
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (!disabled && inputRef.current) {
      inputRef.current.focus()
    }
  }, [disabled])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (message.trim() && !disabled) {
      onSendMessage(message.trim())
      setMessage("")
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      handleSubmit(e)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex gap-3 items-end">
      <div className="flex-1 relative">
        <Input
          ref={inputRef}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          disabled={disabled}
          className="px-5 py-4 text-base rounded-full border-2 transition-all duration-200 focus:ring-2 bg-card text-foreground shadow-sm"
          style={{
            borderColor: `${character.themeColor}30`,
          }}
        />
      </div>

      <Button
        type="submit"
        disabled={!message.trim() || disabled}
        className="h-12 w-12 rounded-full font-semibold transition-all duration-200 hover:scale-105 disabled:scale-100"
        style={{
          backgroundColor: character.themeColor,
          borderColor: character.themeColor,
        }}
        title="Send"
        aria-label="Send"
      >
        ➤
      </Button>
    </form>
  )
}

export default ChatInput
