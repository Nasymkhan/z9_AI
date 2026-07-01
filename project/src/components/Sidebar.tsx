import { cn } from "../utils/cn";

const FEATURES = [
  { icon: "🔬", label: "Gemini-powered research & reasoning" },
  { icon: "🧠", label: "Advanced natural language understanding" },
  { icon: "✨", label: "Automatic spelling & grammar fixes" },
  { icon: "🌍", label: "Multi-language support" },
  { icon: "💬", label: "Human-like conversations" },
  { icon: "⚡", label: "Fast, intelligent responses" },
  { icon: "📄", label: "Context-aware understanding" },
  { icon: "💡", label: "Coding, learning & general help" },
  { icon: "🔄", label: "Remembers conversation context" },
  { icon: "🛡️", label: "Smart offline fallback if cloud is unreachable" },
];

const SUGGESTIONS = [
  "helo can u explain wat is an api",
  "write a python function for fibonacci",
  "translate thank you to french",
  "help me learn javascript faster",
  "what is artificial inteligence",
];

interface SidebarProps {
  open: boolean;
  onClose: () => void;
  onNewChat: () => void;
  onSuggestion: (text: string) => void;
  messageCount: number;
}

export default function Sidebar({ open, onClose, onNewChat, onSuggestion, messageCount }: SidebarProps) {
  return (
    <>
      {open && (
        <div
          className="fixed inset-0 z-30 bg-black/50 backdrop-blur-sm lg:hidden"
          onClick={onClose}
        />
      )}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-40 flex w-72 shrink-0 transform flex-col border-r border-white/10 bg-slate-950/95 p-5 transition-transform duration-300 lg:static lg:z-auto lg:translate-x-0 lg:bg-slate-950/60",
          open ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-fuchsia-500 via-violet-500 to-indigo-600 text-lg font-black text-white shadow-lg shadow-violet-900/50">
            Z9
          </div>
          <div>
            <p className="text-sm font-bold tracking-tight text-white">Z9 AI</p>
            <p className="text-[11px] font-medium text-violet-300">v1.2 · Gemini-powered</p>
          </div>
        </div>

        <button
          onClick={onNewChat}
          className="mt-5 flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/5 py-2.5 text-sm font-medium text-white transition hover:border-violet-400/40 hover:bg-white/10"
        >
          <span className="text-base leading-none">+</span> New Conversation
        </button>

        <div className="mt-6">
          <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            Try asking
          </p>
          <div className="flex flex-col gap-2">
            {SUGGESTIONS.map((s) => (
              <button
                key={s}
                onClick={() => onSuggestion(s)}
                className="rounded-lg border border-white/5 bg-white/[0.03] px-3 py-2 text-left text-xs text-slate-300 transition hover:border-violet-400/30 hover:bg-white/[0.08] hover:text-white"
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-6 flex-1 overflow-y-auto pr-1">
          <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            Key Features
          </p>
          <ul className="space-y-2">
            {FEATURES.map((f) => (
              <li
                key={f.label}
                className="flex items-start gap-2 rounded-lg px-2 py-1.5 text-xs text-slate-300"
              >
                <span className="text-sm">{f.icon}</span>
                <span>{f.label}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-4 rounded-xl border border-white/10 bg-gradient-to-br from-violet-500/10 to-indigo-500/10 p-3">
          <p className="text-[11px] leading-relaxed text-slate-400">
            <span className="font-semibold text-violet-300">Mission:</span> Making AI
            communication simple, intelligent, and accessible — understanding what you
            mean, not just what you type.
          </p>
        </div>

        <div className="mt-4 flex items-center justify-between text-[11px] text-slate-500">
          <span className="flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 shadow shadow-emerald-500/50" />
            Online
          </span>
          <span>{messageCount} messages</span>
        </div>
      </aside>
    </>
  );
}
