# Roleplay Simulator

A browser-based chat app where you can talk to AI characters — each with their own personality, voice, and emotional expressions. Built for fun; works without a backend.

**Live:** https://roleplay-simulator.netlify.app

---

## What it does

Pick a character and start chatting. The character responds in-character, switches facial expressions based on mood, and can read responses out loud using ElevenLabs voices. API keys are stored in your browser — nothing goes to a server.

Characters currently included: Gandalf, Sherlock Holmes, a Mystical Sorceress, Sir Galahad, DJ Zyx (alien DJ), and an AI Robot.

## Why I built it

I wanted to play around with Gemini's API and ElevenLabs voices, and figured a roleplay format was a good excuse. The emotion detection and dynamic character images ended up being the most interesting part to build.

---

## Setup

Requires Node 18+.

```bash
git clone https://github.com/mighty-baseplate/Roleplay-Simulator.git
cd Roleplay-Simulator
npm install
npm run dev
```

Open http://localhost:3000.

### API keys

You'll need two keys — both have free tiers:

- **Google Gemini** — https://aistudio.google.com/app/apikey
- **ElevenLabs** (optional, for voice) — https://elevenlabs.io/app/settings/api-keys

Enter them in the settings dialog (gear icon, top right). They're saved to localStorage and never sent anywhere.

---

## Stack

- Next.js 14 (App Router)
- TypeScript
- Tailwind CSS + shadcn/ui
- Google Gemini API (`gemini-2.0-flash-001`)
- ElevenLabs TTS
- Deployed on Netlify

---

## Project structure

```
app/
  api/          # Gemini and TTS route handlers
  characters/   # Character selection page
  chat/         # Chat interface (dynamic route per character)
  homepage/     # Landing page
components/
  chat/         # Chat UI (bubbles, input, typing indicator)
  character/    # Character picker and image display
  audio/        # TTS controls
  ui/           # shadcn/ui base components
hooks/          # useGemmaAPI, useEmotionDetection, useAudioSystem, useApiKeys
data/           # Character definitions (prompts, voices, images)
types/          # TypeScript interfaces
public/         # Character images (6 emotions per character)
```

---

## Known issues / TODOs

- Emotion detection is heuristic — it sometimes reads the wrong mood from a response
- No conversation save/load; history resets on refresh
- ElevenLabs free tier caps out at 10k chars/month, so TTS dies quietly after that
- Mobile layout works but isn't great on small screens
- Only 6 characters; adding new ones requires manual image preparation

---

## License

MIT
