import assert from "node:assert/strict"
import { test } from "node:test"
import { parseReply, spokenWords, textForSpeech } from "../lib/reply.ts"

const parse = (raw: string) => parseReply(raw, "Sherlock Holmes")

test("the action word at the start sets the mood and is not shown", () => {
  assert.deepEqual(parse("smiles My dear fellow, the case is solved!"), {
    text: "My dear fellow, the case is solved!",
    emotion: "happy",
  })
  for (const raw of ["*waves* Good evening.", "Waves. Good evening.", "(waves) good evening."]) {
    assert.deepEqual(parse(raw), { text: "Good evening.", emotion: "waving" })
  }
})

test("the same words in the middle of a sentence stay", () => {
  const text = "The thief smiles while the sailor waves and observes the docks."
  assert.equal(parse(`nods ${text}`).text, text)
  assert.equal(parse(text).text, text)
})

test("the character's own name in front is removed", () => {
  assert.equal(parse("Sherlock Holmes: Elementary.").text, "Elementary.")
})

test("a longer stage direction also sets the mood", () => {
  assert.equal(parse("*strokes beard thoughtfully* The answer lies east.").emotion, "thinking")
  assert.equal(parse("Oh? *data anomaly detected* A cat!").emotion, "surprised")
})

test("the bubble hides stage directions but is never empty", () => {
  assert.equal(spokenWords("*draws sword* For honor, my lord!"), "For honor, my lord!")
  assert.equal(spokenWords("*bows*"), "bows")
})

test("speech leaves out links, symbols and stage directions but keeps every language", () => {
  assert.equal(textForSpeech("*nods* See https://example.com now 🎵 ok?"), "See now ok?")
  assert.equal(textForSpeech("नमस्ते, दोस्त! Ça va?"), "नमस्ते, दोस्त! Ça va?")
})
