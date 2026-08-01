export default function TypingIndicator() {
  return (
    <div className="msg ai" aria-live="polite" aria-label="Assistant is typing">
      <div className="bubble typing-bubble">
        <span className="typing-dot" />
        <span className="typing-dot" />
        <span className="typing-dot" />
      </div>
      <div className="meta">Searching approved policy documents…</div>
    </div>
  );
}
