import assert from "node:assert/strict"
import { afterEach, test } from "node:test"
import { askGemini, buildGeminiRequest, describeGeminiError } from "../lib/gemini.ts"

const character = { name: "Gandalf", prompt: "You are Gandalf." } as any
const message = (sender: string, text: string) => ({ sender, text }) as any
const realFetch = globalThis.fetch
afterEach(() => {
  globalThis.fetch = realFetch
})

test("the new message is sent once, after the history", () => {
  const { contents } = buildGeminiRequest("Tell me a riddle", character, [message("ai", "Welcome!"), message("user", "Hi")])
  assert.deepEqual(
    contents.map((c) => [c.role, c.parts[0].text]),
    [["user", "Hello!"], ["model", "Welcome!"], ["user", "Hi"], ["user", "Tell me a riddle"]],
  )
})

test("the opening action follows whole words only", () => {
  const instruction = (text: string) => buildGeminiRequest(text, character, []).systemInstruction.parts[0].text
  assert.match(instruction("Hi there"), /exactly "waves"/)
  assert.match(instruction("Which path is this?"), /exactly one action word/)
})

test("the key goes to Google in a header, never in the address", async () => {
  let call: any
  globalThis.fetch = (async (url: string, init: any) => {
    call = { url, init }
    return Response.json({
      candidates: [{ content: { parts: [{ text: "secret plan", thought: true }, { text: "nods Indeed." }] } }],
      usageMetadata: { totalTokenCount: 12 },
    })
  }) as any
  assert.deepEqual(await askGemini("Hm", character, [], "my-key"), { text: "nods Indeed.", tokens: 12 })
  assert.equal(new URL(call.url).host, "generativelanguage.googleapis.com")
  assert.ok(!call.url.includes("my-key"))
  assert.equal(call.init.headers["x-goog-api-key"], "my-key")
})

test("errors say what to do", async () => {
  await assert.rejects(askGemini("Hi", character, [], ""), /Add your Gemini API key/)
  assert.match(describeGeminiError(400, "API key not valid. Please pass a valid API key."), /did not accept/)
  assert.match(describeGeminiError(429), /limit/)
})
