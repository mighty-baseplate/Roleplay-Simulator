"use client"

import type { Message, Character } from "@/types/character"
import { cn, needsDarkText } from "@/lib/utils"
import { useState, useEffect } from "react"
import { spokenWords } from "@/lib/reply"

interface ChatBubbleProps {
  message: Message
  character: Character
  isLatest?: boolean
  showAvatar?: boolean
  compact?: boolean
  showName?: boolean
  seen?: boolean
}

export function ChatBubble({ message, character, isLatest, showAvatar = true, compact = false, showName = false, seen = false }: ChatBubbleProps) {
  const isUser = message.sender === "user"
  const ownText = needsDarkText(character.themeColor) ? "text-gray-900" : "text-white"
  const [isVisible, setIsVisible] = useState(false)

  useEffect(() => {
    const timer = setTimeout(() => setIsVisible(true), 100)
    return () => clearTimeout(timer)
  }, [])

  // Characters act out their mood with their picture, so their stage directions are hidden.
  const displayText = isUser ? message.text : spokenWords(message.text)

  return (
    <div
      className={cn(
        "flex gap-3 transition-all duration-500",
        isUser ? "flex-row-reverse" : "flex-row",
        isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4",
        compact ? "mb-2" : "mb-6",
      )}
    >
      {showAvatar && (
        <div className="relative flex-shrink-0">
          <img
            src={message.avatar || "/placeholder.svg"}
            alt={isUser ? "You" : character.name}
            className="w-10 h-10 md:w-12 md:h-12 rounded-full border-3 border-white shadow-lg transition-transform hover:scale-105"
          />
          {!isUser && message.emotion && (
            <div
              className="absolute -top-1 -right-1 w-4 h-4 rounded-full border-2 border-white text-xs flex items-center justify-center"
              style={{ backgroundColor: character.themeColor }}
              title={`Emotion: ${message.emotion}`}
            >
              {message.emotion === "happy" && "😊"}
              {message.emotion === "thinking" && "🤔"}
              {message.emotion === "surprised" && "😲"}
              {message.emotion === "sad" && "😔"}
              {message.emotion === "waving" && "👋"}
              {message.emotion === "neutral" && "😐"}
            </div>
          )}
        </div>
      )}

      <div className={cn("flex flex-col max-w-[80%] md:max-w-[70%]", compact ? "-mt-3" : undefined)}>
        <div
          className={cn(
            "rounded-2xl px-5 py-3 md:py-4 shadow-lg transition-all duration-300 hover:shadow-xl",
            isUser
              ? cn(ownText, "rounded-br-md ml-auto")
              : "text-foreground rounded-bl-md border-l-4 bg-card/80 backdrop-blur",
            isLatest && "animate-pulse-once",
          )}
          style={
            isUser
              ? {
                  background: `linear-gradient(135deg, ${character.themeColor}, ${character.themeColor}cc)`,
                  boxShadow: `0 8px 18px ${character.themeColor}33`,
                }
              : {
                  borderLeftColor: character.themeColor,
                  boxShadow: `0 4px 15px ${character.themeColor}15`,
                }
          }
        >
          <p className={cn("text-sm leading-relaxed font-medium", isUser ? ownText : "text-foreground")}>{displayText}</p>

          <div className={cn("flex items-center justify-between pt-2 border-t border-border/60", compact ? "mt-2" : "mt-3") }>
            <p className={cn("text-xs opacity-80 font-medium", isUser ? ownText : "text-muted-foreground") }>
              {message.timestamp.toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit",
              })}
            </p>

            {isUser && isLatest && (
              <span className="text-[10px] opacity-80 ml-2">Delivered</span>
            )}
          </div>
          {isUser && seen && (
            <div className="mt-1 text-[10px] opacity-70 text-right">Seen</div>
          )}
        </div>

        {!isUser && showName && <p className="text-xs text-gray-500 mt-1 ml-2 font-medium">{character.name}</p>}
      </div>
    </div>
  )
}

export default ChatBubble
