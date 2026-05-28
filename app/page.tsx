"use client";

import { FormEvent, useMemo, useRef, useState } from "react";
import { Bot, Circle, Loader2, Send, Terminal, UserRound } from "lucide-react";

type AgentResponse = {
  answer?: string;
  model?: string;
  error?: string;
};

type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  content: string;
};

const samplePrompts = [
  "Use the diagnostic tool and tell me what model this app is using.",
  "Draft a small Vercel test plan for this agent.",
  "What should I check before sharing this demo?",
];

export default function Home() {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      content:
        "Ready. Ask me to inspect the project wiring, test the agent, or sketch a Vercel deployment path.",
    },
  ]);
  const [draft, setDraft] = useState("");
  const [model, setModel] = useState("deepseek/deepseek-v4-flash");
  const [error, setError] = useState("");
  const [isRunning, setIsRunning] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const transcript = useMemo(
    () =>
      messages
        .map((message) => `${message.role === "user" ? "User" : "Assistant"}: ${message.content}`)
        .join("\n\n"),
    [messages],
  );

  async function sendMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const prompt = draft.trim();

    if (!prompt || isRunning) {
      return;
    }

    const userMessage: ChatMessage = {
      id: crypto.randomUUID(),
      role: "user",
      content: prompt,
    };

    setMessages((current) => [...current, userMessage]);
    setDraft("");
    setIsRunning(true);
    setError("");

    try {
      const context = transcript
        ? `Continue this chat. Keep responses concise.\n\n${transcript}\n\nUser: ${prompt}`
        : prompt;

      const response = await fetch("/api/agent", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ prompt: context }),
      });

      const data = (await response.json()) as AgentResponse;

      if (!response.ok) {
        throw new Error(data.error ?? "The agent request failed.");
      }

      setMessages((current) => [
        ...current,
        {
          id: crypto.randomUUID(),
          role: "assistant",
          content: data.answer ?? "",
        },
      ]);
      setModel(data.model ?? model);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Something went wrong.");
    } finally {
      setIsRunning(false);
    }
  }

  return (
    <main className="shell">
      <section className="terminalFrame">
        <aside className="sidebar" aria-label="Session details">
          <div className="sessionTitle">
            <Terminal size={18} />
            <span>agents-sdk-test</span>
          </div>
          <div className="metaBlock">
            <p>provider</p>
            <strong>OpenRouter</strong>
          </div>
          <div className="metaBlock">
            <p>model</p>
            <strong>{model}</strong>
          </div>
          <div className="metaBlock">
            <p>runtime</p>
            <strong>Vercel / Node</strong>
          </div>
        </aside>

        <section className="chatPanel">
          <header className="topbar">
            <div>
              <h1>Agents SDK Test</h1>
              <p>Chat with the OpenRouter-backed agent</p>
            </div>
            <span className="status">
              <Circle size={9} fill="currentColor" />
              {isRunning ? "thinking" : "ready"}
            </span>
          </header>

          <div className="messages" aria-live="polite">
            {messages.map((message) => (
              <article className={`message ${message.role}`} key={message.id}>
                <div className="avatar" aria-hidden="true">
                  {message.role === "assistant" ? <Bot size={17} /> : <UserRound size={17} />}
                </div>
                <div className="bubble">
                  <div className="role">{message.role === "assistant" ? "assistant" : "you"}</div>
                  <p>{message.content}</p>
                </div>
              </article>
            ))}
            {isRunning ? (
              <article className="message assistant">
                <div className="avatar" aria-hidden="true">
                  <Bot size={17} />
                </div>
                <div className="bubble pending">
                  <div className="role">assistant</div>
                  <p>
                    <Loader2 className="spin" size={15} />
                    Thinking
                  </p>
                </div>
              </article>
            ) : null}
          </div>

          {error ? <p className="error">{error}</p> : null}

          <div className="suggestions" aria-label="Sample prompts">
            {samplePrompts.map((sample) => (
              <button
                key={sample}
                type="button"
                onClick={() => {
                  setDraft(sample);
                  textareaRef.current?.focus();
                }}
              >
                {sample}
              </button>
            ))}
          </div>

          <form className="composer" onSubmit={sendMessage}>
            <textarea
              ref={textareaRef}
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter" && !event.shiftKey) {
                  event.preventDefault();
                  event.currentTarget.form?.requestSubmit();
                }
              }}
              placeholder="Message the agent"
              rows={1}
            />
            <button className="sendButton" type="submit" disabled={isRunning || !draft.trim()}>
              {isRunning ? <Loader2 className="spin" size={18} /> : <Send size={18} />}
              <span>Send</span>
            </button>
          </form>
        </section>
      </section>
    </main>
  );
}
