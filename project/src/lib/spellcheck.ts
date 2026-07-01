// Lightweight spelling / shorthand correction engine.
// Combines a direct lookup table for very common typos & internet shorthand
// with a Levenshtein-distance fuzzy matcher against a domain vocabulary.

const DIRECT_CORRECTIONS: Record<string, string> = {
  helo: "hello", hllo: "hello", hlo: "hello", heyy: "hey", heyyy: "hey",
  hii: "hi", hiii: "hi", yo: "yo", sup: "sup",
  wat: "what", wut: "what", wht: "what", whts: "what's",
  u: "you", ur: "your", youre: "you're", r: "are", ru: "are you",
  pls: "please", plz: "please", plzz: "please",
  thx: "thanks", thnx: "thanks", tnx: "thanks", ty: "thank you",
  teh: "the", hte: "the", tge: "the",
  htat: "that", taht: "that", thsi: "this", tihs: "this",
  recieve: "receive", recieved: "received", seperate: "separate",
  definately: "definitely", definatly: "definitely",
  wich: "which", becuase: "because", becasue: "because", cuz: "because", bcz: "because", bcoz: "because",
  explane: "explain", explaine: "explain", exlpain: "explain", explian: "explain",
  progamming: "programming", progrmming: "programming", programing: "programming", codeing: "coding",
  javascrpit: "javascript", javasript: "javascript", javascprit: "javascript",
  pyhton: "python", phyton: "python", pyton: "python",
  wnat: "want", wana: "want to", wanna: "want to", gonna: "going to",
  cant: "can't", dont: "don't", wont: "won't", didnt: "didn't", doesnt: "doesn't", isnt: "isn't",
  im: "i'm", ive: "i've", id: "i'd", ill: "i'll",
  hw: "how", wy: "why", y: "why",
  langauge: "language", langague: "language", languge: "language",
  helpp: "help", plese: "please", sorrry: "sorry", sory: "sorry",
  writting: "writing", untill: "until", neccessary: "necessary",
  occured: "occurred", acheive: "achieve", freind: "friend", wierd: "weird",
  knowlege: "knowledge", knowlage: "knowledge", knowldge: "knowledge",
  aplication: "application", functoin: "function",
  fucntion: "function", fucntoin: "function", varible: "variable", varaible: "variable",
  arry: "array", arrray: "array", lop: "loop", loope: "loop",
  algoritm: "algorithm", algorithim: "algorithm", databse: "database",
  wesite: "website", webiste: "website", wesbite: "website",
  computr: "computer", compter: "computer",
  intelligance: "intelligence", inteligence: "intelligence", artifical: "artificial",
  chatbo: "chatbot", chatbott: "chatbot", asistant: "assistant", assitant: "assistant",
  mesage: "message", mesages: "messages", messsage: "message",
  ques: "question", qustion: "question", questoin: "question",
  ans: "answer", awnser: "answer", anwser: "answer",
  wheni: "when i", wheres: "where's",
  gud: "good", nyc: "nice", grt: "great", gr8: "great",
  k: "ok", kk: "ok", okey: "okay",
  tmrw: "tomorrow", "2day": "today", "2moro": "tomorrow", rn: "right now",
};

// Vocabulary used for fuzzy (edit-distance) correction of words that
// aren't in the direct table but are "close enough" to a known word.
const VOCABULARY = [
  "hello", "hi", "hey", "please", "thanks", "thank", "you", "your",
  "what", "why", "how", "when", "where", "who", "which", "explain",
  "define", "meaning", "example", "help", "learn", "study", "understand",
  "python", "javascript", "typescript", "java", "programming", "coding",
  "function", "variable", "array", "object", "loop", "algorithm",
  "database", "website", "application", "software", "computer",
  "artificial", "intelligence", "machine", "learning", "chatbot",
  "assistant", "message", "question", "answer", "translate", "language",
  "sorry", "great", "good", "nice", "nice", "code", "debug", "error",
  "react", "node", "html", "css", "api", "server", "client", "network",
];

function levenshtein(a: string, b: string): number {
  const dp: number[][] = Array.from({ length: a.length + 1 }, () =>
    new Array(b.length + 1).fill(0)
  );
  for (let i = 0; i <= a.length; i++) dp[i][0] = i;
  for (let j = 0; j <= b.length; j++) dp[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      if (a[i - 1] === b[j - 1]) {
        dp[i][j] = dp[i - 1][j - 1];
      } else {
        dp[i][j] = 1 + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]);
      }
    }
  }
  return dp[a.length][b.length];
}

function fuzzyMatch(word: string): string | null {
  if (word.length < 4) return null;
  let best: string | null = null;
  let bestDist = Infinity;
  for (const candidate of VOCABULARY) {
    if (Math.abs(candidate.length - word.length) > 2) continue;
    const dist = levenshtein(word, candidate);
    if (dist < bestDist) {
      bestDist = dist;
      best = candidate;
    }
  }
  const threshold = word.length <= 5 ? 1 : 2;
  if (best && bestDist <= threshold && best !== word) return best;
  return null;
}

function matchCase(source: string, target: string): string {
  if (source[0] === source[0].toUpperCase() && source.slice(1) === source.slice(1).toLowerCase()) {
    return target.charAt(0).toUpperCase() + target.slice(1);
  }
  if (source === source.toUpperCase() && source.length > 1) return target.toUpperCase();
  return target;
}

export interface CorrectionResult {
  original: string;
  corrected: string;
  changed: boolean;
  fixes: Array<{ from: string; to: string }>;
}

export function correctText(text: string): CorrectionResult {
  const tokens = text.split(/(\s+)/); // keep whitespace as separate tokens
  const fixes: Array<{ from: string; to: string }> = [];

  const fixedTokens = tokens.map((token) => {
    const wordMatch = token.match(/^([A-Za-z']+)([.,!?;:]*)$/);
    if (!wordMatch) return token;
    const [, word, punct] = wordMatch;
    const lower = word.toLowerCase();

    let replacement: string | null = null;
    if (DIRECT_CORRECTIONS[lower]) {
      replacement = DIRECT_CORRECTIONS[lower];
    } else if (!VOCABULARY.includes(lower)) {
      replacement = fuzzyMatch(lower);
    }

    if (replacement && replacement !== lower) {
      const cased = matchCase(word, replacement);
      fixes.push({ from: word, to: cased });
      return cased + punct;
    }
    return token;
  });

  const corrected = fixedTokens.join("");
  return {
    original: text,
    corrected,
    changed: fixes.length > 0,
    fixes,
  };
}
