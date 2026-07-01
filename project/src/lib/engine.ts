import { correctText } from "./spellcheck";
import { CODE_SNIPPETS, EXPLANATIONS, LANGUAGE_NAMES, PHRASES } from "./knowledge";

export interface ChatContext {
  userName: string | null;
  lastTopic: string | null;
  lastLanguage: string | null;
  turns: number;
}

export function createContext(): ChatContext {
  return { userName: null, lastTopic: null, lastLanguage: null, turns: 0 };
}

export interface EngineResult {
  correctedText: string;
  correctionNote: string | null;
  reply: string;
}

function detectScript(text: string): string | null {
  if (/[\u0600-\u06FF]/.test(text)) return "ar";
  if (/[\u0900-\u097F]/.test(text)) return "hi";
  if (/[\u4E00-\u9FFF]/.test(text)) return "zh";
  if (/[\u0400-\u04FF]/.test(text)) return "ru";
  const lower = text.toLowerCase();
  if (/\b(bonjour|salut|merci|comment ça va|s'il vous plait|au revoir)\b/.test(lower)) return "fr";
  if (/\b(hola|gracias|como estas|buenos dias|adios)\b/.test(lower)) return "es";
  if (/\b(hallo|danke|wie geht|guten morgen)\b/.test(lower)) return "de";
  return null;
}

function safeMathEval(expr: string): number | null {
  const cleaned = expr.replace(/[^0-9+\-*/().%\s]/g, "");
  if (!cleaned.trim() || !/\d/.test(cleaned)) return null;
  try {
    // eslint-disable-next-line no-new-func
    const fn = new Function(`return (${cleaned})`);
    const result = fn();
    return typeof result === "number" && isFinite(result) ? result : null;
  } catch {
    return null;
  }
}

function findExplanation(text: string): { key: string; value: string } | null {
  const lower = text.toLowerCase();
  let best: { key: string; value: string } | null = null;
  for (const key of Object.keys(EXPLANATIONS)) {
    if (lower.includes(key)) {
      if (!best || key.length > best.key.length) {
        best = { key, value: EXPLANATIONS[key] };
      }
    }
  }
  return best;
}

function findCodeSnippet(text: string) {
  const lower = text.toLowerCase();
  let best = null;
  let bestScore = 0;
  for (const snippet of CODE_SNIPPETS) {
    const score = snippet.keywords.filter((k) => lower.includes(k)).length;
    if (score > bestScore) {
      bestScore = score;
      best = snippet;
    }
  }
  return bestScore > 0 ? best : null;
}

function preferredLangFromText(text: string): string | null {
  const lower = text.toLowerCase();
  for (const [code, name] of Object.entries(LANGUAGE_NAMES)) {
    if (lower.includes(name.toLowerCase()) || lower.includes(code)) return code;
  }
  return null;
}

export function generateResponse(rawInput: string, ctx: ChatContext): EngineResult {
  const correction = correctText(rawInput.trim());
  const text = correction.corrected;
  const lower = text.toLowerCase().trim();
  ctx.turns += 1;

  let correctionNote: string | null = null;
  if (correction.changed) {
    const fixList = correction.fixes
      .slice(0, 4)
      .map((f) => `"${f.from}" → "${f.to}"`)
      .join(", ");
    correctionNote = `I noticed a few typos and auto-corrected them: ${fixList}.`;
  }

  // Detect and remember the user's name
  const nameMatch = lower.match(/\bmy name is ([a-z]+)/) || lower.match(/\bi am ([a-z]+)\b/) || lower.match(/\bi'm ([a-z]+)\b/);
  if (nameMatch) {
    const name = nameMatch[1];
    ctx.userName = name.charAt(0).toUpperCase() + name.slice(1);
    return {
      correctedText: text,
      correctionNote,
      reply: `Nice to meet you, ${ctx.userName}! 😊 I'm Z9 AI v1.2 — how can I help you today?`,
    };
  }

  // Detect foreign script / language used by the user
  const script = detectScript(rawInput);
  if (script && script !== "en") {
    ctx.lastLanguage = script;
  }

  // --- Intent: greeting ---
  if (/^(hi|hello|hey|hola|bonjour|salut|namaste|yo|sup|good (morning|afternoon|evening))\b/.test(lower)) {
    const namePart = ctx.userName ? `, ${ctx.userName}` : "";
    return {
      correctedText: text,
      correctionNote,
      reply: `Hey there${namePart}! 👋 I'm **Z9 AI v1.2**. I can help you with coding, explanations, translations, learning support, or just a friendly chat. What's on your mind?`,
    };
  }

  // --- Intent: farewell ---
  if (/\b(bye|goodbye|see you|see ya|catch you later|adios|au revoir)\b/.test(lower)) {
    return {
      correctedText: text,
      correctionNote,
      reply: `Goodbye${ctx.userName ? ", " + ctx.userName : ""}! 👋 It was great chatting with you. Come back anytime — Z9 AI will be here.`,
    };
  }

  // --- Intent: thanks ---
  if (/\b(thank you|thanks|thank u|appreciate it)\b/.test(lower)) {
    return {
      correctedText: text,
      correctionNote,
      reply: `You're very welcome! 😊 Let me know if there's anything else you'd like to explore.`,
    };
  }

  // --- Intent: about the bot ---
  if (/\b(who are you|what are you|your name|about you|about z9|what is z9)\b/.test(lower)) {
    return {
      correctedText: text,
      correctionNote,
      reply:
        "I'm **Z9 AI v1.2** — an intelligent chatbot built to understand you naturally, even with typos or incomplete sentences. I can correct spelling on the fly, chat in multiple languages, remember our conversation, and help with coding, learning, and everyday questions. My mission is simple: understand what you *mean*, not just what you type. 🚀",
    };
  }

  // --- Intent: how are you ---
  if (/\b(how are you|how're you|how you doing|what's up|whats up)\b/.test(lower)) {
    return {
      correctedText: text,
      correctionNote,
      reply: `I'm running smoothly and ready to help! ⚡ How about you — what can I do for you today?`,
    };
  }

  // --- Intent: translation ---
  const translateMatch =
    lower.match(/translate\s+"?([a-z' ]+?)"?\s+(?:to|into)\s+([a-z]+)/) ||
    lower.match(/how do (?:you|i) say\s+"?([a-z' ]+?)"?\s+in\s+([a-z]+)/) ||
    lower.match(/what is\s+"?([a-z' ]+?)"?\s+in\s+([a-z]+)/);
  if (translateMatch) {
    const phraseText = translateMatch[1].trim();
    const targetLangName = translateMatch[2].trim();
    const targetCode = Object.entries(LANGUAGE_NAMES).find(
      ([, name]) => name.toLowerCase() === targetLangName || name.toLowerCase().startsWith(targetLangName)
    )?.[0];
    const phraseEntry = PHRASES.find((p) => p.en === phraseText || p.en.includes(phraseText));
    ctx.lastTopic = "translation";
    if (phraseEntry && targetCode && targetCode in phraseEntry) {
      const translated = (phraseEntry as any)[targetCode];
      return {
        correctedText: text,
        correctionNote,
        reply: `🌍 "${phraseEntry.en}" in ${LANGUAGE_NAMES[targetCode]} is: **${translated}**`,
      };
    }
    if (!targetCode) {
      return {
        correctedText: text,
        correctionNote,
        reply: `I can translate into English, Spanish, French, German, Hindi, Arabic, or Chinese right now. Try: "translate hello to Spanish".`,
      };
    }
    return {
      correctedText: text,
      correctionNote,
      reply: `I don't have "${phraseText}" in my phrasebook yet, but I know common phrases like hello, thank you, goodbye, please, yes, no, and more. Try one of those!`,
    };
  }

  // --- Intent: math ---
  if (/^(what is|what's|calculate|solve|compute)?\s*[\d\s+\-*/().%^]+[\d)]$/.test(lower.replace(/what is|what's|calculate|solve|compute/g, "").trim()) &&
    /\d/.test(lower)) {
    const expr = lower.replace(/what is|what's|calculate|solve|compute|=|\?/g, "").trim();
    const result = safeMathEval(expr);
    if (result !== null) {
      ctx.lastTopic = "math";
      return {
        correctedText: text,
        correctionNote,
        reply: `🧮 ${expr.trim()} = **${result}**`,
      };
    }
  }

  // --- Intent: coding help ---
  if (/\b(code|coding|program|programming|function|script|debug|error|bug|algorithm|snippet|javascript|python|java|c\+\+|react|node)\b/.test(lower)) {
    const snippet = findCodeSnippet(lower);
    const preferredLang = preferredLangFromText(lower);
    ctx.lastTopic = "coding";
    if (snippet) {
      void preferredLang;
      const code = lower.includes("python") ? snippet.python : lower.includes("javascript") || lower.includes("js") ? snippet.javascript : `Python:\n${snippet.python}\n\nJavaScript:\n${snippet.javascript}`;
      return {
        correctedText: text,
        correctionNote,
        reply: `💻 Here's **${snippet.title}**:\n\n\`\`\`\n${code}\n\`\`\`\n\nWant it in another language, or should I explain how it works?`,
      };
    }
    if (/\b(error|bug|debug|not working|doesn't work|isn't working)\b/.test(lower)) {
      return {
        correctedText: text,
        correctionNote,
        reply: `🐞 I'd be happy to help debug that! Please paste the exact error message (or a snippet of the code) and tell me what you expected to happen versus what actually happened.`,
      };
    }
    return {
      correctedText: text,
      correctionNote,
      reply: `💻 I can help with coding! I know common patterns like reversing strings, sorting arrays, fibonacci, factorial, prime checks, palindromes, binary search, and API calls. Tell me what you're building, or paste your code and I'll take a look.`,
    };
  }

  // --- Intent: explanation / "what is" ---
  if (/^(what is|what's|define|explain|tell me about|meaning of|what does .* mean)/.test(lower) || lower.startsWith("explain")) {
    const explanation = findExplanation(lower);
    if (explanation) {
      ctx.lastTopic = explanation.key;
      return {
        correctedText: text,
        correctionNote,
        reply: `📘 ${explanation.value}\n\nWant a simpler explanation, an example, or how it's used in the real world?`,
      };
    }
    const topicMatch = lower.match(/(?:what is|what's|define|explain|tell me about|meaning of)\s+(.*)/);
    const topic = topicMatch ? topicMatch[1].replace(/[?.!]/g, "").trim() : "that";
    return {
      correctedText: text,
      correctionNote,
      reply: `That's a great question about "${topic}". I don't have a ready-made explanation for it yet, but tell me a bit more context and I'll do my best to break it down for you step by step.`,
    };
  }

  // --- Intent: learning support ---
  if (/\b(help me learn|study tips|how to learn|how do i learn|learning support|improve my skills)\b/.test(lower)) {
    ctx.lastTopic = "learning";
    return {
      correctedText: text,
      correctionNote,
      reply: `📈 Great mindset! Here's a simple approach:\n\n1. **Break it down** — split the topic into small, digestible pieces.\n2. **Practice actively** — build tiny projects or solve problems instead of just reading.\n3. **Teach it back** — explain the concept in your own words.\n4. **Review with spacing** — revisit the material after a day, then a week.\n\nWhat subject or skill are you focusing on? I can tailor a study plan for it.`,
    };
  }

  // --- Follow-up using context ---
  if (/^(and|what about|how about|also)\b/.test(lower) && ctx.lastTopic) {
    return {
      correctedText: text,
      correctionNote,
      reply: `Continuing on **${ctx.lastTopic}** — could you clarify exactly what you'd like to know next? I want to make sure I answer the right part of it.`,
    };
  }

  if (/^(explain (it|that)|simpler|in simple terms|like i'm 5|eli5)/.test(lower) && ctx.lastTopic && EXPLANATIONS[ctx.lastTopic]) {
    return {
      correctedText: text,
      correctionNote,
      reply: `Sure, here's a simpler take: ${EXPLANATIONS[ctx.lastTopic].split(".")[0]}. Think of it like everyday building blocks working together to get a job done. 🙂`,
    };
  }

  // --- Fallback: contextual, friendly, still useful ---
  const fallbacks = [
    `I want to make sure I understand you correctly — could you rephrase that or add a bit more detail?`,
    `Interesting! Tell me more about what you need — are you looking for an explanation, coding help, a translation, or just a chat?`,
    `I'm listening. Could you share a little more context so I can give you the most helpful answer?`,
  ];
  const fallback = fallbacks[ctx.turns % fallbacks.length];
  return {
    correctedText: text,
    correctionNote,
    reply: fallback,
  };
}
