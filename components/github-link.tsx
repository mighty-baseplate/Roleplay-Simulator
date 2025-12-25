"use client"

import { Github, Sparkles } from "lucide-react"

export function GitHubLink() {
  return (
    <a
      href="https://github.com/mighty-baseplate"
      target="_blank"
      rel="noopener noreferrer"
      className="fixed bottom-4 left-4 z-50 flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-purple-600 via-pink-600 to-indigo-600 hover:from-purple-500 hover:via-pink-500 hover:to-indigo-500 rounded-full shadow-lg shadow-purple-500/25 hover:shadow-purple-500/40 transition-all duration-300 hover:scale-105 group border border-white/20"
    >
      <div className="relative">
        <Github className="h-5 w-5 text-white" />
        <Sparkles className="absolute -top-1 -right-1 h-3 w-3 text-yellow-300 animate-pulse" />
      </div>
      <span className="text-sm font-semibold text-white">
        Made by mighty-baseplate
      </span>
    </a>
  )
}
