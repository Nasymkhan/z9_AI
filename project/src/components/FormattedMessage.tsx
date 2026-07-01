interface FormattedMessageProps {
  text: string;
}

// Very small markdown-ish renderer: supports ```code blocks```, **bold**, and line breaks.
export default function FormattedMessage({ text }: FormattedMessageProps) {
  const parts = text.split(/```/g);

  return (
    <div className="space-y-2">
      {parts.map((part, i) => {
        if (i % 2 === 1) {
          // code block
          return (
            <pre
              key={i}
              className="overflow-x-auto rounded-lg bg-slate-950 p-3 text-[13px] leading-relaxed text-emerald-300 shadow-inner"
            >
              <code>{part.trim()}</code>
            </pre>
          );
        }
        return (
          <p key={i} className="whitespace-pre-wrap leading-relaxed">
            {renderInline(part)}
          </p>
        );
      })}
    </div>
  );
}

function renderInline(text: string) {
  const segments = text.split(/(\*\*[^*]+\*\*)/g).filter((s) => s !== "");
  return segments.map((seg, idx) => {
    if (seg.startsWith("**") && seg.endsWith("**")) {
      return (
        <strong key={idx} className="font-semibold text-inherit">
          {seg.slice(2, -2)}
        </strong>
      );
    }
    return <span key={idx}>{seg}</span>;
  });
}
