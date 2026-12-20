"use client";

import { FormEvent, useEffect, useRef, useState } from "react";

type ChatMessage = { role: "user" | "assistant"; content: string };

export function ChatbotWidget() {
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [messages, loading, open]);

  async function sendMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const content = message.trim();
    if (!content || loading) return;

    const nextMessages = [...messages, { role: "user" as const, content }];
    setMessages(nextMessages);
    setMessage("");
    setError("");
    setLoading(true);

    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/chatbot`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: nextMessages.slice(-10) }),
      });
      const payload = (await response.json()) as { reply?: string; error?: string };
      if (!response.ok || !payload.reply) {
        throw new Error(payload.error || "The assistant is unavailable right now.");
      }
      setMessages([...nextMessages, { role: "assistant", content: payload.reply }]);
    } catch (sendError) {
      setError(sendError instanceof Error ? sendError.message : "Could not send your message.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="chatbot-root">
      {open && (
        <section className="chatbot-panel" aria-label="Blood donation assistant">
          <header className="chatbot-header">
            <div><strong>Ask Red Thread</strong><span>Blood donation information</span></div>
            <button className="chatbot-close" type="button" onClick={() => setOpen(false)} aria-label="Close chat">×</button>
          </header>
          <p className="chatbot-disclaimer">General information only. For personal medical advice or eligibility, consult a healthcare professional or blood bank.</p>
          <div className="chatbot-messages" aria-live="polite">
            {messages.length === 0 && <p className="chatbot-empty">Hello! Ask about preparing to donate, the donation process, or aftercare.</p>}
            {messages.map((item, index) => (
              <p className={`chatbot-message chatbot-message-${item.role}`} key={`${item.role}-${index}`}>{item.content}</p>
            ))}
            {loading && <p className="chatbot-typing" role="status">Preparing a reply…</p>}
            <div ref={endRef} />
          </div>
          {error && <p className="chatbot-error" role="alert">{error}</p>}
          <form className="chatbot-form" onSubmit={sendMessage}>
            <label className="sr-only" htmlFor="chatbot-message">Your question</label>
            <input id="chatbot-message" value={message} onChange={(event) => setMessage(event.target.value)} maxLength={1200} placeholder="Ask a question…" disabled={loading} />
            <button className="button button-small" type="submit" disabled={loading || !message.trim()}>Send</button>
          </form>
        </section>
      )}
      <button className="chatbot-launcher" type="button" onClick={() => setOpen((value) => !value)} aria-expanded={open} aria-label={open ? "Close blood donation chat" : "Open blood donation chat"}>
        <span aria-hidden="true">{open ? "×" : "✦"}</span>{open ? "Close chat" : "Ask about donation"}
      </button>
    </div>
  );
}
