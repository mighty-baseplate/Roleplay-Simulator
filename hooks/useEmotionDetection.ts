"use client"

import { useCallback, useEffect, useRef, useState } from "react"

interface UseEmotionDetectionReturn {
  emotion: string
  imageUrl: string
  updateEmotion: (emotion: string, characterId: string) => void
  resetEmotion: (characterId: string) => void
}

export function useEmotionDetection(initialEmotion: string = "neutral", initialCharacterId?: string): UseEmotionDetectionReturn {
  const [emotion, setEmotion] = useState<string>(initialEmotion)
  const [imageUrl, setImageUrl] = useState<string>(
    initialCharacterId ? `/images/characters/${initialCharacterId}-neutral.png` : ""
  )
  const resetTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const buildUrl = (characterId: string, emo: string) => `/images/characters/${characterId}-${emo}.png`

  const clearTimer = () => {
    if (resetTimerRef.current) {
      clearTimeout(resetTimerRef.current)
      resetTimerRef.current = null
    }
  }

  const resetEmotion = useCallback((characterId: string) => {
    clearTimer()
    setEmotion("neutral")
    setImageUrl(buildUrl(characterId, "neutral"))
  }, [])

  const updateEmotion = useCallback((detectedEmotion: string, characterId: string) => {
    const allowed = ["neutral", "happy", "thinking", "sad", "waving", "surprised"]
    const next = allowed.includes(detectedEmotion) ? detectedEmotion : "neutral"

    setEmotion(next)
    setImageUrl(buildUrl(characterId, next))

    clearTimer()
    resetTimerRef.current = setTimeout(() => {
      setEmotion("neutral")
      setImageUrl(buildUrl(characterId, "neutral"))
    }, 6000)
  }, [])

  useEffect(() => {
    return () => clearTimer()
  }, [])

  return { emotion, imageUrl, updateEmotion, resetEmotion }
}


// Map action verbs from LLM output to UI emotion keys
export function mapActionToEmotion(action: string | undefined | null): string {
  const a = (action || "").toLowerCase().trim()
  const mapping: Record<string, string> = {
    // Thinking/contemplative
    nods: "thinking",
    thinks: "thinking",
    pondering: "thinking",
    considers: "thinking",
    muses: "thinking",
    "strokes": "thinking",
    "strokes beard": "thinking",
    observes: "thinking",
    analyzes: "thinking",
    deduces: "thinking",
    contemplates: "thinking",
    reflects: "thinking",
    studies: "thinking",
    examines: "thinking",
    scrutinizes: "thinking",
    meditates: "thinking",
    broods: "thinking",
    ruminates: "thinking",
    deliberates: "thinking",
    cogitates: "thinking",
    speculates: "thinking",
    hypothesizes: "thinking",
    theorizes: "thinking",
    calculates: "thinking",
    computes: "thinking",
    computing: "thinking",
    processes: "thinking",
    "analyzing data": "thinking",
    evaluates: "thinking",
    assesses: "thinking",
    ponders: "thinking",
    wonders: "thinking",
    questions: "thinking",
    puzzles: "thinking",
    perplexes: "thinking",
    baffles: "thinking",

    // Happy/pleased
    smiles: "happy",
    grins: "happy",
    chuckles: "happy",
    beams: "happy",
    laughs: "happy",
    giggles: "happy",
    chortles: "happy",
    delights: "happy",
    rejoices: "happy",
    celebrates: "happy",
    cackles: "happy",
    guffaws: "happy",
    snickers: "happy",
    titters: "happy",
    // duplicate removed
    crows: "happy",
    exults: "happy",
    triumphs: "happy",
    glows: "happy",
    radiates: "happy",
    sparkles: "happy",
    twinkles: "happy",
    brightens: "happy",
    cheers: "happy",
    applauds: "happy",
    claps: "happy",
    dances: "happy",
    skips: "happy",
    bounces: "happy",
    prances: "happy",
    frolics: "happy",
    revels: "happy",
    basks: "happy",
    savors: "happy",
    enjoys: "happy",
    relishes: "happy",
    // DJ Zyx specific actions
    "drops sick beat": "happy",
    "drops beat": "happy",
    "vibes to the rhythm": "happy",
    vibes: "happy",
    "spins cosmic beats": "happy",
    "mixes cosmic sounds": "happy",

    // Waving/greeting
    waves: "waving",
    "waves hand": "waving",
    "waves staff": "waving",
    greets: "waving",
    bows: "waving",
    tips: "waving",
    "tips hat": "waving",
    salutes: "waving",
    hails: "waving",
    welcomes: "waving",
    gestures: "waving",
    signals: "waving",
    beckons: "waving",
    summons: "waving",
    invites: "waving",
    // trimmed list to avoid overlaps/duplicates
    ushers: "waving",
    escorts: "waving",
    guides: "waving",
    leads: "waving",
    directs: "waving",
    points: "waving",
    indicates: "waving",
    motions: "waving",
    // Mystical Sorceress specific actions
    "chants incantation": "thinking",
    "chants": "thinking",
    "casts spell": "thinking",
    "weaves magic": "thinking",
    // removed overlapping keys to avoid duplicate mapping

    // Sad/melancholy
    sighs: "sad",
    frowns: "sad",
    weeps: "sad",
    laments: "sad",
    sobs: "sad",
    mourns: "sad",
    grieves: "sad",
    despairs: "sad",
    droops: "sad",
    // AI Robot specific sad actions
    "system error": "sad",
    "processing error": "sad",
    "data corruption": "sad",
    "circuit malfunction": "sad",
    "neural network failure": "sad",
    "unable to compute": "sad",
    "error detected": "sad",
    "malfunction": "sad",

    // Surprised/shocked
    gasps: "surprised",
    startles: "surprised",
    jolts: "surprised",
    exclaims: "surprised",
    astonishes: "surprised",
    shocks: "surprised",
    amazes: "surprised",
    bewilders: "surprised",
    stuns: "surprised",
    // AI Robot specific surprise actions
    "data anomaly detected": "surprised",
    "unexpected input": "surprised",
    "processing anomaly": "surprised",
    "unprecedented data": "surprised",
    "system overload": "surprised",
    "neural spike": "surprised",
    "circuit surge": "surprised",
    "unexpected pattern": "surprised",
    "data spike": "surprised",
    "processing surge": "surprised",
  }
  return mapping[a] || "neutral"
}

// Heuristic fallback: infer emotion from free text when no leading action is found
export function mapTextToEmotion(text: string): string {
  const t = (text || "").toLowerCase()

  // Thinking indicators (expanded) - for analytical questions and problem-solving
  if (/(\*?hmm\*?|thinks|ponder|muse|consider|contemplate|strokes beard|thoughtfully|analyze|deduce|observe|examine|scrutinize|reflect|study|contemplate|meditate|riddle|computing|analyzing data|chants|casts spell|weaves magic|let me think|i need to|i should|perhaps|maybe|possibly|it depends|that's a good question|interesting question|complex question|difficult question|challenging|requires thought|need to consider)/.test(t)) return "thinking"

  // Happy indicators (expanded) - for positive responses and compliments
  if (/(smile|grin|chuckl|beam|delight|joy|glad|pleased|cheer|giggle|chortle|rejoice|celebrate|wonderful|excellent|brilliant|fantastic|drops beat|vibes|cosmic beats|spins|great question|love that|enjoy|appreciate|thank you|thanks|glad you asked|happy to help|pleasure|delighted|thrilled|excited|amazing|awesome|perfect|beautiful|lovely)/.test(t)) return "happy"

  // Sad indicators (expanded) - for disappointing or sympathetic responses
  if (/(sigh|sorrow|sad|lament|weep|cry|regret|melancholy|mourn|grieve|despair|unfortunate|tragic|disappointed|system error|processing error|data corruption|circuit malfunction|neural network failure|unable to compute|error detected|malfunction|sorry|unfortunately|sadly|regretfully|i wish|if only|too bad|that's too bad|disappointing|heartbreaking|tragic|unfortunate)/.test(t)) return "sad"

  // Waving/greeting indicators (expanded) - exclude when explicitly thinking words present
  if (!/(riddle|think|ponder|muse|consider|contemplate|brainstorm|computing|analyzing|chants|casts spell|weaves magic|let me think|i need to|i should|perhaps|maybe|possibly|it depends|that's a good question|interesting question|complex question|difficult question|challenging|requires thought|need to consider)/.test(t) && /(wave|greet|hail|salute|tips hat|bows|welcome|hello|good day|good morning|good evening|waves staff|nice to meet|pleasure to meet|how do you do|greetings|salutations)/.test(t)) return "waving"

  // Surprised indicators (expanded) - for unexpected information or revelations
  if (/(gasp|astonish|surpris|startl|shock|amaz|bewilder|stun|incredible|unbelievable|remarkable|extraordinary|data anomaly|unexpected input|processing anomaly|unprecedented data|system overload|neural spike|circuit surge|unexpected pattern|data spike|processing surge|really\?|no way|wow|oh my|that's incredible|that's amazing|i had no idea|never knew|didn't expect|unexpected|shocking|stunning|remarkable|extraordinary|fascinating|intriguing)/.test(t)) return "surprised"

  // Question-based emotion detection for normal conversations
  // If the response contains question words or seems to be asking for clarification, use thinking
  if (/(what do you think|how do you|why do you|where do you|when do you|which do you|who do you|do you know|can you tell me|would you like|could you|should i|what about|how about|tell me about|explain|describe|elaborate)/.test(t)) return "thinking"

  // If the response is giving advice or sharing knowledge, use neutral or happy
  if (/(i recommend|i suggest|you should|you could|you might|it's best to|the best way|here's how|let me explain|i'll tell you|i can help|i know|i understand|i see|i get it|that makes sense)/.test(t)) return "neutral"

  return "neutral"
}
