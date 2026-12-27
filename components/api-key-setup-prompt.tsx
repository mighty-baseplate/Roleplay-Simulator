"use client"

import { useEffect, useState } from "react"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { AlertCircle, Key, Sparkles, Clock, Settings } from "lucide-react"
import { useApiKeys } from "@/hooks/useApiKeys"
import { SettingsDialog } from "./settings-dialog"

export function ApiKeySetupPrompt() {
  const { hasGeminiKey, isLoaded } = useApiKeys()
  const [open, setOpen] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)

  useEffect(() => {
    if (isLoaded && !hasGeminiKey) {
      // Show prompt after a short delay for better UX
      const timer = setTimeout(() => setOpen(true), 500)
      return () => clearTimeout(timer)
    } else {
      setOpen(false)
    }
  }, [isLoaded, hasGeminiKey])

  const handleOpenSettings = () => {
    setOpen(false)
    setSettingsOpen(true)
  }

  if (!isLoaded) return null

  return (
    <>
      <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="sm:max-w-[600px] border-2 border-blue-500/20">
        <DialogHeader>
          <div className="flex items-center gap-3 mb-2">
            <div className="p-3 rounded-full bg-gradient-to-br from-blue-500 to-purple-600">
              <Key className="h-6 w-6 text-white" />
            </div>
            <DialogTitle className="text-2xl">Welcome! Let's Get Started</DialogTitle>
          </div>
          <DialogDescription className="text-base pt-2">
            To chat, you'll need your own Gemini API key. It's free and takes about 2 minutes.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Benefits */}
          <div className="bg-gradient-to-br from-blue-50 to-purple-50 dark:from-blue-950/30 dark:to-purple-950/30 p-5 rounded-xl border border-blue-200 dark:border-blue-800">
            <div className="flex items-start gap-3">
              <Sparkles className="h-5 w-5 text-blue-600 dark:text-blue-400 mt-0.5 flex-shrink-0" />
              <div>
                <h4 className="font-semibold text-blue-900 dark:text-blue-100 mb-2">Why You Need API Keys</h4>
                <ul className="space-y-2 text-sm text-blue-800 dark:text-blue-200">
                  <li className="flex items-center gap-2">
                    <span className="text-blue-500">✓</span>
                    <span><strong>Free to start</strong> - Gemini has a free tier, no credit card required</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="text-blue-500">✓</span>
                    <span><strong>Privacy first</strong> - Keys stored only in your browser</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="text-blue-500">✓</span>
                    <span><strong>You control usage</strong> - Manage your own API costs</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>

          {/* What you need */}
          <div className="space-y-4">
            <h4 className="font-semibold text-lg flex items-center gap-2">
              <span className="text-2xl">🔑</span> What You'll Need:
            </h4>
            
            <div className="space-y-3">
              <div className="flex items-start gap-3 p-4 rounded-lg bg-muted/50 border">
                <span className="text-2xl">1️⃣</span>
                <div className="flex-1">
                  <h5 className="font-semibold mb-1">Google Gemini API Key</h5>
                  <p className="text-sm text-muted-foreground mb-2">Powers the AI conversations</p>
                  <a 
                    href="https://aistudio.google.com/app/apikey" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="text-sm text-blue-600 hover:underline font-medium"
                  >
                    Get free key at aistudio.google.com →
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3 p-4 rounded-lg bg-muted/50 border">
                <span className="text-2xl">2️⃣</span>
                <div className="flex-1">
                  <h5 className="font-semibold mb-1">ElevenLabs API Key</h5>
                  <p className="text-sm text-muted-foreground mb-2">Optional: gives each character their own voice. Needs a paid plan. Without it, your browser reads replies aloud.</p>
                  <a 
                    href="https://elevenlabs.io/app/settings/api-keys" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="text-sm text-blue-600 hover:underline font-medium"
                  >
                    Get a key at elevenlabs.io →
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* CTA */}
          <div className="bg-amber-50 dark:bg-amber-950/20 p-4 rounded-lg border border-amber-200 dark:border-amber-800">
            <div className="flex items-start gap-3">
              <AlertCircle className="h-5 w-5 text-amber-600 dark:text-amber-500 mt-0.5 flex-shrink-0" />
              <p className="text-sm text-amber-800 dark:text-amber-200">
                Once you have your key, click the <strong>Settings</strong> button (⚙️) at the top to enter it.
              </p>
            </div>
          </div>
        </div>

        <div className="flex justify-end items-center gap-3 pt-2">
          <Button variant="outline" onClick={() => setOpen(false)} className="gap-2">
            <Clock className="h-4 w-4" />
            I'll do this later
          </Button>
          <Button variant="outline" onClick={handleOpenSettings} className="gap-2 border-blue-500 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950/30">
            <Settings className="h-4 w-4" />
            Open Settings
          </Button>
        </div>
      </DialogContent>
    </Dialog>
    <SettingsDialog open={settingsOpen} onOpenChange={setSettingsOpen} />
    </>
  )
}
