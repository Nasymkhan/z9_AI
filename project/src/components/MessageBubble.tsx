import { cn } from "../utils/cn";
import FormattedMessage from "./FormattedMessage";
import type { ChatMessage } from "../types";

export default function MessageBubble({ message }: { message: ChatMessage }) {
  const isUser = message.role === "user";

  return (
    <div className={cn("flex w-full gap-3", isUser ? "flex-row-reverse" : "flex-row")}>
      <div
        className={cn(
          "flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold shadow",
          isUser
            ? "bg-gradient-to-br from-sky-500 to-indigo-500 text-white"
            : "bg-gradient-to-br from-fuchsia-500 via-violet-500 to-indigo-600 text-white"
        )}
      >
        {isUser ? "You" : "Z9"}
      </div>

      <div className={cn("flex max-w-[78%] flex-col gap-1", isUser ? "items-end" : "items-start")}>
        {message.correctionNote && (
          <div className="rounded-lg border border-amber-400/30 bg-amber-400/10 px-3 py-1.5 text-[11px] italic text-amber-200/90">
            ✨ {message.correctionNote}
          </div>
        )}
        <div
          className={cn(
            "rounded-2xl px-4 py-2.5 text-sm shadow-md",
            isUser
              ? "rounded-tr-sm bg-gradient-to-br from-sky-500 to-indigo-600 text-white"
              : "rounded-tl-sm border border-white/10 bg-white/[0.06] text-slate-100 backdrop-blur"
          )}
        >
          <FormattedMessage text={message.text} />
        </div>
        <span className="px-1 text-[10px] uppercase tracking-wide text-slate-500">
          {message.time}
        </span>
      </div>
    </div>
  );
}
