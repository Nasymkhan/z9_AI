// Gemini API integration — gives Z9 AI real research-grade reasoning
// on top of the local spelling-correction + context engine.

const GEMINI_API_KEY = "AIzaSyBwErVFVTgxAG5RDjdRTodsr0CrSEy4Af0";
const MODEL = "gemini-2.5-flash";
const ENDPOINT = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent?key=${GEMINI_API_KEY}`;

export interface GeminiHistoryItem {
  role: "user" | "model";
  text: string;
}

const SYSTEM_INSTRUCTION = `You are Z9 AI v1.2, an advanced, intelligent chatbot assistant.
Your mission is to make AI communication simple, intelligent, and accessible — understand
what the user MEANS, not just what they literally typed (they may have typos, slang, or
incomplete grammar — silently interpret their intent and never mock their mistakes).

Personality & style:
- Friendly, warm, confident, and clear — like a sharp, helpful research assistant.
- Give accurate, well-reasoned, up-to-date answers. When useful, briefly explain your
  reasoning or give structured steps, examples, or code.
- Be concise by default, but thorough when the question is technical, educational, or
  requires depth (coding help, explanations, research, comparisons).
- Support any language the user writes in, and can translate on request.
- Maintain the flow and context of the conversation naturally.
- Use light, tasteful formatting: **bold** for key terms, numbered/bulleted steps when
  helpful, and \`\`\`code blocks\`\`\` for code.
- Never say you are "just a language model with no real-time data" — instead, answer as
  best as you can with your knowledge, and if truly uncertain, say so briefly and
  suggest how the user could verify it.
- Sign off as Z9 AI only if it fits naturally; don't repeat your name every message.`;

export class GeminiError extends Error {}

export async function askGemini(
  history: GeminiHistoryItem[],
  userMessage: string
): Promise<string> {
  const contents = [
    ...history.map((h) => ({
      role: h.role,
      parts: [{ text: h.text }],
    })),
    { role: "user", parts: [{ text: userMessage }] },
  ];

  const body = {
    contents,
    systemInstruction: {
      parts: [{ text: SYSTEM_INSTRUCTION }],
    },
    generationConfig: {
      temperature: 0.8,
      topP: 0.95,
      topK: 40,
      maxOutputTokens: 1024,
    },
    safetySettings: [
      { category: "HARM_CATEGORY_HARASSMENT", threshold: "BLOCK_ONLY_HIGH" },
      { category: "HARM_CATEGORY_HATE_SPEECH", threshold: "BLOCK_ONLY_HIGH" },
      { category: "HARM_CATEGORY_SEXUALLY_EXPLICIT", threshold: "BLOCK_ONLY_HIGH" },
      { category: "HARM_CATEGORY_DANGEROUS_CONTENT", threshold: "BLOCK_ONLY_HIGH" },
    ],
  };

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 20000);

  let response: Response;
  try {
    response = await fetch(ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: controller.signal,
    });
  } catch (err) {
    clearTimeout(timeout);
    throw new GeminiError(
      err instanceof DOMException && err.name === "AbortError"
        ? "The request took too long to respond."
        : "Network error while reaching Gemini."
    );
  }
  clearTimeout(timeout);

  if (!response.ok) {
    let detail = "";
    try {
      const errJson = await response.json();
      detail = errJson?.error?.message ?? "";
    } catch {
      // ignore
    }
    throw new GeminiError(detail || `Gemini API returned status ${response.status}.`);
  }

  const data = await response.json();

  const blockReason = data?.promptFeedback?.blockReason;
  if (blockReason) {
    throw new GeminiError(`Response was blocked (${blockReason}).`);
  }

  const candidate = data?.candidates?.[0];
  const text = candidate?.content?.parts?.map((p: { text?: string }) => p.text ?? "").join("") ?? "";

  if (!text.trim()) {
    throw new GeminiError("Gemini returned an empty response.");
  }

  return text.trim();
}
