/**
 * Utility functions for Text-to-Speech selective reading
 */

/**
 * Extracts only the text that should be read by TTS based on specific rules:
 * - Only text within asterisks: *hmm*, *thinking*, *chuckles*, *sighs*
 * - Short emotional expressions: "hmm", "ooh", "ah", "oh no"
 * - Single words or very short phrases (2-3 words max)
 * 
 * @param text The full message text
 * @returns The filtered text for TTS or null if nothing should be read
 */
export function extractSelectiveTTSText(text: string): string | null {
  if (!text || text.trim().length === 0) {
    return null;
  }

  // 1. Extract text within asterisks (highest priority)
  const asteriskMatches = text.match(/\*(.*?)\*/g);
  if (asteriskMatches && asteriskMatches.length > 0) {
    const asteriskText = asteriskMatches
      .map(match => match.replace(/\*/g, "").trim())
      .filter(text => text.length > 0)
      .join(" ");
    
    if (asteriskText.length > 0) {
      return cleanTTSText(asteriskText);
    }
  }

  // 2. Check for short emotional expressions (standalone, not part of longer sentences)
  const emotionalExpressions = [
    'hmm', 'hm', 'mm', 'mmm',
    'ooh', 'oh', 'ah', 'ahh',
    'uh', 'uhh', 'um', 'umm',
    'wow', 'whoa', 'hey',
    'yes', 'no', 'okay', 'ok',
    'oh no', 'oh my', 'oh dear',
    'i see', 'indeed', 'exactly',
    'well well', 'my my'
  ];

  // Remove punctuation and convert to lowercase for checking
  const cleanText = text.toLowerCase()
    .replace(/[^\w\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  // Check if the entire message is just a short emotional expression
  if (emotionalExpressions.includes(cleanText)) {
    return cleanTTSText(cleanText);
  }

  // 3. Check for very short phrases (1-3 words max) that are standalone
  const words = cleanText.split(' ').filter(word => word.length > 0);
  if (words.length <= 3 && words.length > 0) {
    // Only allow if it doesn't look like part of a longer sentence
    // (no complex punctuation, no articles starting longer thoughts)
    const startsWithArticle = ['the', 'a', 'an', 'this', 'that', 'these', 'those'].includes(words[0]);
    const hasComplexStructure = text.includes(',') || text.includes(';') || text.includes(':') || 
                               text.includes('because') || text.includes('however') || text.includes('therefore');
    
    if (!startsWithArticle && !hasComplexStructure) {
      return cleanTTSText(cleanText);
    }
  }

  // If none of the above criteria are met, don't read anything
  return null;
}

/**
 * Cleans TTS text by removing unwanted characters and formatting
 * @param text The text to clean
 * @returns The cleaned text
 */
function cleanTTSText(text: string): string {
  return text
    // Remove extra punctuation (but keep basic ones for natural speech)
    .replace(/[^\w\s.,!?'-]/g, ' ')
    // Remove multiple spaces
    .replace(/\s+/g, ' ')
    // Remove standalone punctuation
    .replace(/\s+[.,!?]\s+/g, ' ')
    // Clean up edges
    .trim();
}

/**
 * Determines if a text should have TTS enabled based on content analysis
 * @param text The message text
 * @returns Whether TTS should be enabled for this text
 */
export function shouldEnableTTS(text: string): boolean {
  const ttsText = extractSelectiveTTSText(text);
  return ttsText !== null && ttsText.length > 0;
}

/**
 * For debugging: shows what would be extracted for TTS
 * @param text The input text
 * @returns Debug information about TTS extraction
 */
export function debugTTSExtraction(text: string): {
  originalText: string;
  extractedTTS: string | null;
  shouldRead: boolean;
  reason: string;
} {
  const extractedTTS = extractSelectiveTTSText(text);
  
  let reason = '';
  if (text.match(/\*(.*?)\*/g)) {
    reason = 'Contains asterisk-wrapped text';
  } else if (extractedTTS && extractedTTS.split(' ').length <= 3) {
    reason = 'Short emotional expression or phrase';
  } else {
    reason = 'Does not meet TTS criteria';
  }
  
  return {
    originalText: text,
    extractedTTS,
    shouldRead: extractedTTS !== null,
    reason
  };
}
