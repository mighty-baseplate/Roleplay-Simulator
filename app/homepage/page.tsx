"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { ApiKeySetupPrompt } from "@/components/api-key-setup-prompt"
import { SettingsDialog } from "@/components/settings-dialog"

export default function HomePage() {
  const router = useRouter()
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 })
  const [scrollY, setScrollY] = useState(0)

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setMousePosition({ x: e.clientX, y: e.clientY })
    }

    const handleScroll = () => {
      setScrollY(window.scrollY)
    }

    window.addEventListener('mousemove', handleMouseMove)
    window.addEventListener('scroll', handleScroll)

    return () => {
      window.removeEventListener('mousemove', handleMouseMove)
      window.removeEventListener('scroll', handleScroll)
    }
  }, [])

  const handleEnterSimulator = () => {
    router.push('/characters')
  }

  return (
    <>
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-indigo-900 relative overflow-hidden">
      {/* Settings Button - Top Right */}
      <div className="absolute top-4 right-4 z-50">
        <SettingsDialog />
      </div>
      
      {/* Galaxy Background */}
      <div className="absolute inset-0">
        {/* Base gradient */}
        <div className="absolute inset-0 bg-gradient-to-br from-slate-900 via-purple-900 to-indigo-900"></div>
        
        {/* Animated nebula clouds */}
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-purple-500/20 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-indigo-500/20 rounded-full blur-3xl animate-pulse delay-1000"></div>
        <div className="absolute top-1/2 right-1/3 w-64 h-64 bg-pink-500/15 rounded-full blur-2xl animate-pulse delay-2000"></div>
        
        {/* Additional gradient overlays for depth */}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-900/50 via-transparent to-transparent"></div>
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-purple-900/10 to-transparent"></div>
        <div className="absolute inset-0 bg-gradient-to-br from-transparent via-indigo-900/5 to-transparent"></div>
      </div>

      {/* Main Content */}
      <div className="relative z-10 flex flex-col items-center justify-center min-h-screen px-6 py-8">
        {/* Title Section */}
        <div className="text-center mb-16 max-w-4xl mx-auto">
          <h1 className="text-5xl md:text-7xl font-bold mb-6">
            <span className="bg-gradient-to-r from-purple-400 via-pink-500 to-indigo-500 bg-clip-text text-transparent animate-pulse">
              Roleplay Simulator
            </span>
          </h1>
          <p className="text-lg md:text-xl text-gray-300/80 max-w-3xl mx-auto leading-relaxed">
            Experience immersive conversations with AI characters. Each character has unique personalities, emotions, and responses that bring your roleplay scenarios to life.
          </p>
        </div>

        {/* Template Boxes */}
        <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto mb-12">
          {/* Credits Box */}
          <Card className="group relative p-8 bg-white/10 backdrop-blur-xl border border-white/20 hover:border-purple-400/50 transition-all duration-500 hover:scale-105 hover:shadow-2xl hover:shadow-purple-500/20">
            <div className="text-center">
              <div className="w-16 h-16 mx-auto mb-4 bg-gradient-to-br from-purple-400 to-pink-500 rounded-full flex items-center justify-center text-2xl">
                💎
              </div>
              <h3 className="text-xl font-bold text-white mb-3">Credits</h3>
              <p className="text-gray-300/80 text-sm leading-relaxed">
                Advanced AI technology powered by Google's Generative AI and ElevenLabs for realistic character interactions.
              </p>
            </div>
          </Card>

          {/* API Integration Box */}
          <Card className="group relative p-8 bg-white/10 backdrop-blur-xl border border-white/20 hover:border-indigo-400/50 transition-all duration-500 hover:scale-105 hover:shadow-2xl hover:shadow-indigo-500/20">
            <div className="text-center">
              <div className="w-16 h-16 mx-auto mb-4 bg-gradient-to-br from-indigo-400 to-cyan-500 rounded-full flex items-center justify-center text-2xl">
                ⚡
              </div>
              <h3 className="text-xl font-bold text-white mb-3">API Integration</h3>
              <p className="text-gray-300/80 text-sm leading-relaxed">
                Seamless integration with cutting-edge AI services for natural language processing and text-to-speech capabilities.
              </p>
            </div>
          </Card>

          {/* Character Roleplay Box */}
          <Card className="group relative p-8 bg-white/10 backdrop-blur-xl border border-white/20 hover:border-pink-400/50 transition-all duration-500 hover:scale-105 hover:shadow-2xl hover:shadow-pink-500/20">
            <div className="text-center">
              <div className="w-16 h-16 mx-auto mb-4 bg-gradient-to-br from-pink-400 to-rose-500 rounded-full flex items-center justify-center text-2xl">
                🎭
              </div>
              <h3 className="text-xl font-bold text-white mb-3">Character Roleplay</h3>
              <p className="text-gray-300/80 text-sm leading-relaxed">
                Engage with diverse AI characters, each with unique personalities, emotions, and interactive capabilities.
              </p>
            </div>
          </Card>
        </div>

        {/* Enter Simulator Button */}
        <Button 
          onClick={handleEnterSimulator}
          className="group relative px-12 py-4 text-lg font-semibold bg-gradient-to-r from-purple-600 via-pink-600 to-indigo-600 hover:from-purple-500 hover:via-pink-500 hover:to-indigo-500 text-white border-0 rounded-full shadow-2xl hover:shadow-purple-500/30 transition-all duration-500 hover:scale-105 hover:-translate-y-1"
        >
          <span className="relative z-10">Enter Simulator</span>
          <div className="absolute inset-0 bg-gradient-to-r from-purple-600 via-pink-600 to-indigo-600 rounded-full blur opacity-0 group-hover:opacity-75 transition-opacity duration-500"></div>
        </Button>
      </div>
    </div>
    <ApiKeySetupPrompt />
    </>
  )
}
