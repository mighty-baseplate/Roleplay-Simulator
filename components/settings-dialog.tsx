"use client"

import { useState, useEffect } from "react"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Settings, Eye, EyeOff, ExternalLink, Save, X } from "lucide-react"
import { useApiKeys } from "@/hooks/useApiKeys"

interface SettingsDialogProps {
  open?: boolean
  onOpenChange?: (open: boolean) => void
}

export function SettingsDialog({ open: externalOpen, onOpenChange: externalOnOpenChange }: SettingsDialogProps = {}) {
  const { apiKeys, saveApiKeys, hasGeminiKey, hasElevenLabsKey, isLoaded } = useApiKeys()
  const [geminiKey, setGeminiKey] = useState("")
  const [elevenLabsKey, setElevenLabsKey] = useState("")
  const [showGeminiKey, setShowGeminiKey] = useState(false)
  const [showElevenLabsKey, setShowElevenLabsKey] = useState(false)
  const [internalOpen, setInternalOpen] = useState(false)

  // Use external state if provided, otherwise use internal state
  const open = externalOpen !== undefined ? externalOpen : internalOpen
  const setOpen = externalOnOpenChange || setInternalOpen

  useEffect(() => {
    if (isLoaded) {
      setGeminiKey(apiKeys.geminiApiKey)
      setElevenLabsKey(apiKeys.elevenLabsApiKey)
    }
  }, [apiKeys, isLoaded])

  const handleSave = () => {
    saveApiKeys({
      geminiApiKey: geminiKey.trim(),
      elevenLabsApiKey: elevenLabsKey.trim(),
    })
    setOpen(false)
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      {externalOpen === undefined && (
        <DialogTrigger asChild>
          <Button variant="outline" size="icon" className="relative group" title="Settings" aria-label="Settings">
            <Settings className="h-5 w-5 transition-transform group-hover:rotate-90 duration-300" />
            {isLoaded && !hasGeminiKey && (
              <span className="absolute -top-1 -right-1 h-3 w-3 bg-red-500 rounded-full border-2 border-background animate-pulse" />
            )}
          </Button>
        </DialogTrigger>
      )}
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 rounded-lg bg-gradient-to-br from-blue-500 to-purple-600">
              <Settings className="h-5 w-5 text-white" />
            </div>
            <DialogTitle className="text-xl">API Configuration</DialogTitle>
          </div>
          <DialogDescription className="text-base">
            Add your API keys here. Only the Gemini key is needed to chat.
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-6 py-4">
          {/* Gemini API Key */}
          <div className="space-y-3 p-4 rounded-lg bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-950/30 dark:to-indigo-950/30 border border-blue-200 dark:border-blue-800">
            <div className="flex items-center justify-between">
              <Label htmlFor="gemini-key" className="text-base font-semibold flex items-center gap-2">
                🤖 Google Gemini API Key 
                {hasGeminiKey && <span className="text-xs font-normal text-green-600 dark:text-green-400 bg-green-100 dark:bg-green-900/30 px-2 py-1 rounded-full">✓ Active</span>}
              </Label>
              <a 
                href="https://aistudio.google.com/app/apikey" 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-xs text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1 font-medium"
              >
                Get Key <ExternalLink className="h-3 w-3" />
              </a>
            </div>
            <div className="relative">
              <Input
                id="gemini-key"
                type={showGeminiKey ? "text" : "password"}
                placeholder="Enter your Gemini key..."
                value={geminiKey}
                onChange={(e) => setGeminiKey(e.target.value)}
                className="pr-10 font-mono text-sm"
              />
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="absolute right-0 top-0 h-full"
                onClick={() => setShowGeminiKey(!showGeminiKey)}
              >
                {showGeminiKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </Button>
            </div>
            <p className="text-xs text-blue-700 dark:text-blue-300">
              <strong>Powers AI conversations</strong> • Has a free tier • No credit card required
            </p>
          </div>

          {/* ElevenLabs API Key */}
          <div className="space-y-3 p-4 rounded-lg bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-950/30 dark:to-pink-950/30 border border-purple-200 dark:border-purple-800">
            <div className="flex items-center justify-between">
              <Label htmlFor="elevenlabs-key" className="text-base font-semibold flex items-center gap-2">
                🎙️ ElevenLabs API Key 
                {hasElevenLabsKey && <span className="text-xs font-normal text-green-600 dark:text-green-400 bg-green-100 dark:bg-green-900/30 px-2 py-1 rounded-full">✓ Active</span>}
              </Label>
              <a 
                href="https://elevenlabs.io/app/settings/api-keys" 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-xs text-purple-600 dark:text-purple-400 hover:underline flex items-center gap-1 font-medium"
              >
                Get Key <ExternalLink className="h-3 w-3" />
              </a>
            </div>
            <div className="relative">
              <Input
                id="elevenlabs-key"
                type={showElevenLabsKey ? "text" : "password"}
                placeholder="Enter your ElevenLabs key..."
                value={elevenLabsKey}
                onChange={(e) => setElevenLabsKey(e.target.value)}
                className="pr-10 font-mono text-sm"
              />
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="absolute right-0 top-0 h-full"
                onClick={() => setShowElevenLabsKey(!showElevenLabsKey)}
              >
                {showElevenLabsKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </Button>
            </div>
            <p className="text-xs text-purple-700 dark:text-purple-300">
              <strong>Optional character voices</strong> • Needs a paid ElevenLabs plan • Without it, your browser reads replies aloud
            </p>
          </div>

          {/* Privacy Notice */}
          <div className="bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-950/20 dark:to-emerald-950/20 p-4 rounded-lg border border-green-200 dark:border-green-800">
            <p className="text-sm font-semibold text-green-900 dark:text-green-100 mb-2 flex items-center gap-2">
              🔒 Your Privacy Matters
            </p>
            <p className="text-xs text-green-800 dark:text-green-200 leading-relaxed">
              Your API keys are stored <strong>only in your browser's localStorage</strong> and sent directly to Google/ElevenLabs. 
              They never pass through this site's server, and you can clear them here at any time.
            </p>
          </div>
        </div>

        <div className="flex justify-end items-center gap-3 pt-2">
          <Button variant="outline" onClick={() => setOpen(false)} className="gap-2">
            <X className="h-4 w-4" />
            Cancel
          </Button>
          <Button variant="outline" onClick={handleSave} className="gap-2 border-green-500 text-green-600 hover:bg-green-50 dark:hover:bg-green-950/30">
            <Save className="h-4 w-4" />
            Save Keys
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
