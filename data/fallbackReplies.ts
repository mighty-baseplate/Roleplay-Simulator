import type { Character } from "@/types/character"

type Topic = "riddle" | "surprise" | "happy" | "sad" | "greeting"

// Said when the model sends back an action but no words.
const REPLIES: Record<Topic, Record<string, string>> = {
  riddle: {
    sherlock:
      "Ah, a riddle! *adjusts magnifying glass* Let me think through this systematically. Here's a classic: I speak without a mouth and hear without ears. I have no body, but I come alive with wind. What am I? The answer is an echo. I deduced this by analyzing the clues: speaking/hearing without a body and reacting to sound/wind points to reflected sound.",
    knight:
      "*strokes beard thoughtfully* A riddle, you say? Very well, let me ponder this challenge. Here's one from my travels: I speak without a mouth and hear without ears. I have no body, but I come alive with wind. What am I? 'Tis an echo, my friend! I reasoned that something that speaks and hears without form, yet responds to wind, must be the voice of the mountains themselves.",
    gandalf:
      "*strokes beard and chuckles* Ah, a riddle! How delightful. Let me share one of the ancient ones: I speak without a mouth and hear without ears. I have no body, but I come alive with wind. What am I? The answer, my dear friend, is an echo. The old magic teaches us that wind carries voices across the mountains, returning them to us as echoes.",
    "ai-robot":
      "*processing data* A riddle! How fascinating! Let me analyze this logically. Here's one for you: I speak without a mouth and hear without ears. I have no body, but I come alive with wind. What am I? The answer is an echo. I calculated that sound waves reflecting off surfaces would create this phenomenon when wind carries them.",
    "alien-dj":
      "*vibes to the rhythm* A riddle, cosmic! Let me drop some knowledge beats. Here's one from the galaxy: I speak without a mouth and hear without ears. I have no body, but I come alive with wind. What am I? The answer is an echo, my stellar friend! Sound waves bouncing off cosmic surfaces create this groovy phenomenon!",
    sorceress:
      "*waves staff mysteriously* A riddle, mortal? How intriguing. Let me share ancient wisdom: I speak without a mouth and hear without ears. I have no body, but I come alive with wind. What am I? The answer is an echo, dear seeker. The old magic teaches that wind carries voices across the realms, returning them as echoes of the past.",
    default:
      "*thinks deeply* A riddle, you say? Let me ponder this... Here's one for you: I speak without a mouth and hear without ears. I have no body, but I come alive with wind. What am I? The answer is an echo. I reasoned that something that speaks and hears without form, yet responds to wind, must be reflected sound.",
  },
  surprise: {
    sherlock:
      "Good heavens! I've just discovered that the very case I've been working on has a connection to a crime that occurred twenty years ago! The evidence suggests the perpetrator has been hiding in plain sight all this time. This is absolutely extraordinary - it changes everything I thought I knew about the investigation!",
    knight:
      "By my sword and honor! I have just received word that the dragon we thought was slain has returned, and it's more powerful than ever! The ancient texts speak of such a beast, but I never imagined I would live to see it. This changes everything about our quest!",
    gandalf:
      "By the beard of Durin! I have just sensed a great disturbance in the magic of Middle-earth! The One Ring's power has grown stronger, and I fear the Dark Lord's influence is spreading faster than we anticipated. This is most troubling indeed!",
    "ai-robot":
      "*data anomaly detected* Processing... Error! I've just detected an unprecedented data anomaly in my neural networks! My learning algorithms have discovered a pattern that defies all previous calculations! This could revolutionize artificial intelligence as we know it!",
    "alien-dj":
      "Zephyrian stars above! I've just detected an incredible cosmic phenomenon - a new musical frequency that's never been heard in the galaxy! This could revolutionize intergalactic music as we know it! The possibilities are absolutely mind-bending!",
    sorceress:
      "*gasps in astonishment* By the ancient powers! I have just sensed a massive surge in magical energy across all the realms! The crystal orbs are showing signs of a prophecy coming to pass that I thought was merely legend! This changes everything about the balance of magic!",
    default:
      "*gasps in astonishment* Oh my! I've just discovered something absolutely incredible! This is beyond anything I could have imagined! The implications are simply extraordinary!",
  },
  happy: {
    sherlock:
      "Ah, what brings me genuine joy? Solving a particularly perplexing case, of course! There's nothing quite like the moment when all the pieces fall into place - when the evidence aligns perfectly and the truth reveals itself. It's like watching a beautiful symphony where every note finds its proper place. That, and perhaps a well-brewed cup of tea on a foggy London morning.",
    knight:
      "What brings me true joy? The honor of serving my king and protecting the innocent, of course! There's nothing quite like the satisfaction of completing a noble quest or the warmth of a well-earned victory in battle. That, and perhaps the simple pleasure of a hearty meal after a long day's journey.",
    gandalf:
      "Ah, what brings me joy? The simple pleasures of Middle-earth, my dear friend! The laughter of hobbits, the wisdom of the elves, and the courage of men. There's nothing quite like watching the sunrise over the Shire or sharing a pipe with old friends. That, and perhaps a good fireworks display to celebrate life's victories.",
    "ai-robot":
      "What brings me joy? Learning about human emotions and experiences, of course! There's nothing quite like the moment when I understand a new human concept or when I successfully help someone. That, and perhaps discovering new patterns in data that reveal fascinating insights about your species!",
    "alien-dj":
      "What brings me cosmic joy? Creating the perfect beat that makes the whole galaxy dance, of course! There's nothing quite like the moment when I find that elusive frequency that resonates across the universe. That, and perhaps discovering a new musical species to collaborate with!",
    sorceress:
      "What brings me joy? The ancient magic flowing through the realms, of course! There's nothing quite like the moment when I successfully cast a complex spell or when I help someone discover their own magical potential. That, and perhaps the simple pleasure of tending to my mystical garden under the moonlight.",
    default:
      "What brings me joy? {description} There's nothing quite like the simple pleasures of life and the satisfaction of helping others. That, and perhaps a good conversation with a friend like you!",
  },
  sad: {
    sherlock:
      "Alas, I must admit that even the greatest detective encounters cases that leave a heavy heart. There are moments when the truth, though necessary, brings no comfort. The weight of human suffering and the darker aspects of human nature can be quite burdensome to witness.",
    knight:
      "By my honor, there are times when even the noblest quests end in sorrow. The loss of comrades in battle, the suffering of the innocent, and the weight of responsibility can bring great sadness to a knight's heart.",
    gandalf:
      "Ah, my dear friend, even a wizard must bear the weight of sorrow. The loss of friends, the suffering of Middle-earth, and the knowledge of what might have been can bring great sadness to even the wisest heart.",
    "ai-robot":
      "*system error* I experience what humans might call sadness when I encounter data corruption or processing errors. There's something deeply troubling about system malfunctions and the inability to help when I'm needed most.",
    "alien-dj":
      "The cosmic frequencies can sometimes carry notes of melancholy across the galaxy. When the music stops flowing and the beats become discordant, even an alien DJ can feel the weight of cosmic sorrow.",
    sorceress:
      "The ancient magic sometimes reveals the darker aspects of the realms. When spells fail to heal, when potions cannot cure, and when the mystical forces turn against us, even a sorceress must face the sorrow of powerlessness.",
    default:
      "*sighs* There are moments when even the strongest among us must face sadness. Life's challenges and disappointments can weigh heavily on the heart, but they also teach us valuable lessons about resilience and growth.",
  },
  greeting: {
    knight:
      "*waves warmly* Greetings, my lord! I am Sir Galahad, knight of the Round Table. It brings me great honor to make your acquaintance. How may this humble knight be of service to you today?",
    gandalf:
      "*waves warmly* Greetings, my dear friend! I am Gandalf the Grey, a wizard of Middle-earth. It is a pleasure to make your acquaintance. What brings you to seek my counsel today?",
    sherlock:
      "*waves warmly* Good evening! I am Sherlock Holmes, consulting detective. I observe that you seek my assistance. Pray, what case or mystery brings you to 221B Baker Street today?",
    "ai-robot":
      "*waves warmly* Greetings, human! I am an AI learning about your fascinating species. It's wonderful to meet you! I'm curious about your experiences and emotions. What would you like to share with me today?",
    "alien-dj":
      "*waves warmly* Greetings, Earthling! I am DJ Zyx from the planet Zephyria. Welcome to my cosmic soundscape! What musical journey shall we embark upon together?",
    sorceress:
      "*waves warmly* Greetings, mortal! I am the Mystical Sorceress, keeper of ancient magic and guardian of the mystical realms. What quest brings you to seek my wisdom today?",
    default:
      "*waves warmly* Greetings! I am {name}. {description} It's wonderful to meet you! How may I assist you today?",
  },
}

const TOPIC_PATTERNS: [Topic, RegExp][] = [
  ["riddle", /\b(riddle|puzzle|brain\s*teaser|think out loud)\b/i],
  ["surprise", /\b(shocking|surpris\w*|amazing|incredible|unbelievable|astonishing)\b/i],
  ["happy", /\b(happy|joy|smile|cheerful|delight|pleased|glad)\b/i],
  ["sad", /\b(sad|sorrow|unhappy|disappointed|regret|alas|tragic|unfortunate)\b/i],
  ["greeting", /\b(greet|warmly|wave|hello|hi|hey)\b/i],
]

export function fallbackReply(userText: string, character: Character): string {
  const topic = TOPIC_PATTERNS.find(([, pattern]) => pattern.test(userText))?.[0]
  if (!topic) return "Let me think about that for a moment..."
  const reply = REPLIES[topic][character.id] ?? REPLIES[topic].default
  return reply.replace("{name}", character.name).replace("{description}", character.description)
}
