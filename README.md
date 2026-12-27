# Roleplay Simulator

A browser-based chat app where you can talk to AI characters — each with their own personality, voice, and emotional expressions. Built for fun; there is no backend.

[![CI](https://github.com/mighty-baseplate/Roleplay-Simulator/actions/workflows/ci.yml/badge.svg)](https://github.com/mighty-baseplate/Roleplay-Simulator/actions/workflows/ci.yml)

**Live:** https://roleplay-simulator.netlify.app

![A chat with Gandalf, using sample replies](pics/preview-chat.png)

---

## What it does

Pick a character and start chatting. The character responds in-character, switches facial expressions based on mood, and reads responses out loud with an ElevenLabs voice or, without a key, the voice built into your browser. Your browser talks to Google and ElevenLabs directly, so your keys never pass through a server of mine.

Characters currently included: Gandalf, Sherlock Holmes, a Mystical Sorceress, Sir Galahad, DJ Zyx (alien DJ), and an AI Robot.

## Why I built it

I wanted to play around with Gemini's API and ElevenLabs voices, and figured a roleplay format was a good excuse. The emotion detection and dynamic character images ended up being the most interesting part to build.

---

## Setup

Requires Node 22+.

```bash
git clone https://github.com/mighty-baseplate/Roleplay-Simulator.git
cd Roleplay-Simulator
npm install
npm run dev
```

Open http://localhost:3000.

### API keys

- **Google Gemini** (needed, has a free tier) — https://aistudio.google.com/app/apikey
- **ElevenLabs** (optional) — https://elevenlabs.io/app/settings/api-keys. The characters use voices from the ElevenLabs library, which [free accounts can't use through the API](https://elevenlabs.io/docs/overview/capabilities/voices). When ElevenLabs says no, the browser voice takes over.

Enter them in the settings dialog (gear icon). They're saved in your browser's localStorage and sent only to Google and ElevenLabs.

### Checks

```bash
npm test
npm run lint
npm run build
```

---

## Stack

- Next.js 16 (App Router), React 19
- TypeScript
- Tailwind CSS + shadcn/ui
- Google Gemini API (`gemini-flash-lite-latest`)
- ElevenLabs text to speech, with the browser's Web Speech API as fallback
- Deployed on Netlify

---

## Project structure

```
app/
  characters/   # Character selection page
  chat/         # Chat interface (dynamic route per character)
  homepage/     # Landing page
components/
  chat/         # Chat UI (bubbles, input, typing indicator)
  character/    # Character picker and image display
  audio/        # Speech on/off and volume
  ui/           # shadcn/ui base components
data/           # Character definitions (prompts, voices, images)
hooks/          # Saved API keys and audio settings
lib/            # Gemini, speech, and turning replies into text plus mood
tests/          # Tests for lib/
types/          # TypeScript interfaces
public/         # Character images (6 emotions per character)
```

---

## Known issues / TODOs

- Emotion detection is heuristic — it sometimes reads the wrong mood from a response
- No conversation save/load; history resets on refresh
- Browser voices differ between browsers and systems, so characters sound less distinct without an ElevenLabs plan
- Only 6 characters; adding new ones requires manual image preparation

---

## License

MIT
