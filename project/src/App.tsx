import { useEffect, useRef, useState } from "react";
import Sidebar from "./components/Sidebar";
import MessageBubble from "./components/MessageBubble";
import TypingIndicator from "./components/TypingIndicator";
import ChatInput from "./components/ChatInput";
import { createContext, generateResponse, type ChatContext } from "./lib/engine";
import { correctText } from "./lib/spellcheck";
import { askGemini, type GeminiHistoryItem } from "./lib/gemini";
import type { ChatMessage } from "./types";

function timeNow() {
  return new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function uid() {
  return Math.random().toString(36).slice(2, 10);
}

const WELCOME: ChatMessage = {
  id: "welcome",
  role: "bot",
  text: "Hi! I'm **Z9 AI v1.2** 🤖 — now supercharged with the **Gemini API** for deeper research, clearer reasoning, and more advanced answers. I understand natural language, fix typos automatically, remember our conversation, and can help with coding, explanations, translations, and learning. Try me — even with typos!",
  time: timeNow(),
};

export default function App() {
  const [messages, setMessages] = useState<ChatMessage[]>([WELCOME]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const contextRef = useRef<ChatContext>(createContext());
  const historyRef = useRef<GeminiHistoryItem[]>([]);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [usingCloud, setUsingCloud] = useState(true);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, isTyping]);

  const handleSend = async (text?: string) => {
    const content = (text ?? input).trim();
    if (!content) return;

    const userMsg: ChatMessage = { id: uid(), role: "user", text: content, time: timeNow() };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsTyping(true);

    // Auto-correct typos/shorthand locally first, for clarity + a UI hint.
    const correction = correctText(content);
    const correctionNote = correction.changed
      ? `I noticed a few typos and auto-corrected them: ${correction.fixes
          .slice(0, 4)
          .map((f) => `"${f.from}" → "${f.to}"`)
          .join(", ")}.`
      : null;

    let replyText: string;
    let cloudFailed = false;

    try {
      replyText = await askGemini(historyRef.current, correction.corrected);
      const nextHistory: GeminiHistoryItem[] = [
        ...historyRef.current,
        { role: "user", text: correction.corrected },
        { role: "model", text: replyText },
      ];
      historyRef.current = nextHistory.slice(-20);
      setUsingCloud(true);
    } catch {
      cloudFailed = true;
      setUsingCloud(false);
      // Graceful offline/local fallback so the chat never breaks.
      const local = generateResponse(content, contextRef.current);
      replyText = local.reply;
    }

    const minDelay = 450;
    const remaining = cloudFailed ? minDelay : 0;
    await new Promise((r) => setTimeout(r, remaining));

    const botMsg: ChatMessage = {
      id: uid(),
      role: "bot",
      text: replyText,
      time: timeNow(),
      correctionNote,
    };
    setMessages((prev) => [...prev, botMsg]);
    setIsTyping(false);
  };

  const handleNewChat = () => {
    contextRef.current = createContext();
    historyRef.current = [];
    setUsingCloud(true);
    setMessages([WELCOME]);
    setInput("");
    setSidebarOpen(false);
  };

  return (
    <div className="flex h-screen w-full overflow-hidden bg-slate-950 text-slate-100">
      {/* Ambient background glow */}
      <div className="pointer-events-none fixed inset-0 -z-10 bg-[radial-gradient(ellipse_at_top_left,_rgba(139,92,246,0.18),_transparent_55%),radial-gradient(ellipse_at_bottom_right,_rgba(56,189,248,0.14),_transparent_55%)]" />

      <Sidebar
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        onNewChat={handleNewChat}
        onSuggestion={(s) => {
          setSidebarOpen(false);
          handleSend(s);
        }}
        messageCount={messages.length}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Header */}
        <header className="flex items-center justify-between border-b border-white/10 bg-slate-950/70 px-4 py-3 backdrop-blur lg:px-6">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 text-slate-300 hover:bg-white/5 lg:hidden"
              aria-label="Open menu"
            >
              <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5" stroke="currentColor" strokeWidth={2}>
                <path d="M4 6h16M4 12h16M4 18h16" strokeLinecap="round" />
              </svg>
            </button>
            <div>
              <h1 className="text-sm font-bold tracking-tight text-white sm:text-base">
                Z9 AI <span className="text-violet-400">v1.2</span>
              </h1>
              <p className="text-[11px] text-slate-400">Intelligent Chatbot · always learning your context</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span
              className={
                "hidden items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-medium sm:flex " +
                (usingCloud
                  ? "border-emerald-400/30 bg-emerald-400/10 text-emerald-300"
                  : "border-amber-400/30 bg-amber-400/10 text-amber-300")
              }
            >
              <span className={"h-1.5 w-1.5 rounded-full " + (usingCloud ? "bg-emerald-400" : "bg-amber-400")} />
              {usingCloud ? "Gemini-powered · Research mode" : "Offline fallback mode"}
            </span>
            <button
              onClick={handleNewChat}
              className="rounded-lg border border-white/10 px-3 py-1.5 text-xs font-medium text-slate-300 transition hover:border-red-400/40 hover:text-red-300"
            >
              Clear chat
            </button>
          </div>
        </header>

        {/* Messages */}
        <div ref={scrollRef} className="flex-1 space-y-5 overflow-y-auto px-4 py-6 sm:px-8">
          <div className="mx-auto flex w-full max-w-3xl flex-col gap-5">
            {messages.map((m) => (
              <MessageBubble key={m.id} message={m} />
            ))}
            {isTyping && <TypingIndicator />}
          </div>
        </div>

        {/* Input */}
        <div className="border-t border-white/10 bg-slate-950/70 px-4 py-4 backdrop-blur sm:px-8">
          <div className="mx-auto w-full max-w-3xl">
            <ChatInput value={input} onChange={setInput} onSend={() => handleSend()} disabled={isTyping} />
            <p className="mt-2 text-center text-[10px] text-slate-500">
              Z9 AI v1.2 can make mistakes. It corrects typos and infers intent, but always double-check important info.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
