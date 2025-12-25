# 🎭 Roleplay Chat Simulator

An immersive AI-powered roleplay chat experience featuring dynamic character emotions, text-to-speech voices, and beautiful animations.

[![Live Demo](https://img.shields.io/badge/🌐_Live_Demo-Visit_Site-purple?style=for-the-badge)](https://roleplay-simulator.netlify.app)
[![GitHub](https://img.shields.io/badge/GitHub-Repository-black?style=for-the-badge&logo=github)](https://github.com/mighty-baseplate/Roleplay-Simulator)

![Next.js](https://img.shields.io/badge/Next.js-14-black?style=flat-square&logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?style=flat-square&logo=typescript)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-3-38B2AC?style=flat-square&logo=tailwind-css)

## 📸 Preview

<p align="center">
  <img src="pics/preview-home.png" alt="Homepage" width="800"/>
</p>

<p align="center">
  <img src="pics/preview-characters.png" alt="Character Selection" width="800"/>
</p>

## ✨ Features

- 🤖 **AI-Powered Conversations** - Chat with characters powered by Google Gemini AI
- 🎭 **Dynamic Emotions** - Characters express emotions through animated facial expressions
- 🔊 **Voice Synthesis** - High-quality text-to-speech using ElevenLabs
- 🌌 **Immersive UI** - Beautiful galaxy-themed interface with smooth animations
- 🔐 **Privacy First** - API keys stored only in your browser's localStorage
- 🌙 **Dark/Light Mode** - Toggle between themes
- 📱 **Responsive** - Works on desktop and mobile

## 🎮 Characters

- 🧙‍♂️ **Gandalf the Grey** - The wise wizard from Middle-earth
- 🤖 **AI Robot** - A helpful technological assistant
- ⚔️ **Medieval Knight** - A noble warrior with tales of valor
- 🔍 **Sherlock Holmes** - The brilliant detective of Baker Street
- *...and more!*

## 🚀 Getting Started

### Prerequisites

- Node.js 18+
- npm or pnpm

### Installation

```bash
# Clone the repository
git clone https://github.com/mighty-baseplate/Roleplay-Simulator.git
cd Roleplay-Simulator

# Install dependencies
npm install

# Start development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### API Keys Setup

This app uses **user-provided API keys** - no server-side configuration needed!

1. **Google Gemini API** (Free tier available)
   - Get your key at [aistudio.google.com](https://aistudio.google.com/app/apikey)

2. **ElevenLabs API** (Free tier: 10,000 chars/month)
   - Get your key at [elevenlabs.io](https://elevenlabs.io/app/settings/api-keys)

3. Enter your keys in the app's Settings dialog (⚙️ icon)

## 🏗️ Tech Stack

| Category | Technology |
|----------|------------|
| Framework | Next.js 14 (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS + shadcn/ui |
| AI | Google Gemini API |
| Voice | ElevenLabs API |
| Deployment | Netlify / Vercel |

## 📁 Project Structure

```
├── app/                    # Next.js app router pages
│   ├── api/               # API routes (Gemini, TTS, Usage)
│   ├── characters/        # Character selection page
│   ├── chat/             # Chat interface
│   └── homepage/         # Landing page
├── components/           # React components
│   ├── chat/            # Chat UI components
│   ├── character/       # Character display
│   ├── ui/              # shadcn/ui components
│   └── ...              # Settings, GitHub link, etc.
├── hooks/               # Custom React hooks
├── data/                # Character configurations
├── lib/                 # Utility functions
└── public/              # Static assets
```


## 📝 License

MIT License - feel free to use this project for your own purposes.

## 👨‍💻 Author

**mighty-baseplate**

- GitHub: [@mighty-baseplate](https://github.com/mighty-baseplate)

---

⭐ If you like this project, give it a star!
