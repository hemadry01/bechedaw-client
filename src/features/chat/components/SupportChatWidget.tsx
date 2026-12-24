"use client";

import * as React from "react";
import {
  AlertCircle,
  Bot,
  Headset,
  MessageCircle,
  RotateCcw,
  Send,
  Sparkles,
  UserRound,
  X,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { sendSupportMessage } from "@/features/chat/client";
import type { ChatMessage } from "@/features/chat/types";
import { cn } from "@/lib/utils";

const MAX_MESSAGE_LENGTH = 2000;
const SESSION_STORAGE_KEY = "bechedaw-support-chat-session";

const GREETING: ChatMessage = {
  id: "welcome",
  role: "assistant",
  content:
    "Hi! I'm Bechedaw's support assistant. Ask me anything about orders, payments, delivery or your account.",
};

const QUICK_PROMPTS = [
  "How do I track my order?",
  "What payment methods can I use?",
  "How do I become a seller?",
] as const;

function createId() {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `msg-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

/** Returns the tab's stable guest chat session id, creating one if needed. */
function getSessionId() {
  const fallback = createId();
  try {
    const saved = window.sessionStorage.getItem(SESSION_STORAGE_KEY);
    if (saved) return saved;
    window.sessionStorage.setItem(SESSION_STORAGE_KEY, fallback);
  } catch {
    // Storage can be blocked (private mode) - the in-memory id still works
    // for the current page view.
  }
  return fallback;
}

function formatMessageTime(timestamp?: number) {
  if (!timestamp) return null;
  return new Date(timestamp).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function ChatBubble({ message }: { message: ChatMessage }) {
  const isUser = message.role === "user";
  const time = formatMessageTime(message.createdAt);

  return (
    <li
      className={cn(
        "flex w-full items-end gap-2",
        isUser ? "flex-row-reverse" : "flex-row"
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "flex size-7 shrink-0 items-center justify-center rounded-full border",
          isUser
            ? "border-brand/20 bg-brand text-brand-foreground"
            : "border-slate-200 bg-brand-soft text-brand"
        )}
      >
        {isUser ? (
          <UserRound className="size-3.5" />
        ) : (
          <Bot className="size-3.5" />
        )}
      </span>

      <div
        className={cn(
          "flex max-w-[82%] flex-col gap-1",
          isUser ? "items-end" : "items-start"
        )}
      >
        <div
          className={cn(
            "rounded-2xl px-3 py-2 text-sm leading-relaxed whitespace-pre-wrap break-words shadow-sm",
            isUser
              ? "rounded-br-md bg-brand text-brand-foreground shadow-brand/15"
              : "rounded-bl-md border border-slate-200/80 bg-white text-ink shadow-slate-200/40"
          )}
        >
          {message.content}
        </div>
        <span className="flex items-center gap-1 px-1 text-[10px] font-medium text-subtle">
          {isUser ? "You" : "Support"}
          {time ? (
            <>
              <span aria-hidden="true">·</span>
              <time>{time}</time>
            </>
          ) : null}
        </span>
      </div>
    </li>
  );
}

function TypingIndicator() {
  return (
    <li className="flex w-full items-end gap-2">
      <span
        aria-hidden="true"
        className="flex size-7 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-brand-soft text-brand"
      >
        <Bot className="size-3.5" />
      </span>
      <div
        role="status"
        className="flex items-center gap-1.5 rounded-2xl rounded-bl-md border border-slate-200/80 bg-white px-3.5 py-2.5 shadow-sm shadow-slate-200/40"
      >
        <span className="sr-only">Support assistant is typing…</span>
        {[0, 150, 300].map((delay) => (
          <span
            key={delay}
            aria-hidden="true"
            className="size-1.5 animate-bounce rounded-full bg-brand/60 [animation-duration:0.9s]"
            style={{ animationDelay: `${delay}ms` }}
          />
        ))}
      </div>
    </li>
  );
}

/**
 * Floating customer-support chat launcher for the home page. The panel opens
 * when the launcher is clicked and is backed by `POST /api/chats`
 * (which proxies the backend `POST /api/v1/chats` endpoint).
 */
function SupportChatWidget() {
  const [isOpen, setIsOpen] = React.useState(false);
  const [messages, setMessages] = React.useState<ChatMessage[]>([GREETING]);
  const [input, setInput] = React.useState("");
  const [isSending, setIsSending] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [failedMessage, setFailedMessage] = React.useState<string | null>(null);
  const sendingRef = React.useRef(false);
  const viewportRef = React.useRef<HTMLDivElement>(null);
  const inputRef = React.useRef<HTMLTextAreaElement>(null);
  const launcherRef = React.useRef<HTMLButtonElement>(null);
  const panelId = React.useId();

  React.useEffect(() => {
    if (!isOpen) return;

    const viewport = viewportRef.current;
    if (viewport) {
      viewport.scrollTop = viewport.scrollHeight;
    }

    const focusTimer = window.setTimeout(() => inputRef.current?.focus(), 50);
    return () => window.clearTimeout(focusTimer);
  }, [isOpen]);

  React.useEffect(() => {
    if (!isOpen) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        closeChat();
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);

  React.useEffect(() => {
    if (!isOpen) return;
    const viewport = viewportRef.current;
    if (!viewport) return;
    viewport.scrollTo({ top: viewport.scrollHeight, behavior: "smooth" });
  }, [messages, isSending, isOpen]);

  function openChat() {
    setIsOpen(true);
  }

  function closeChat() {
    setIsOpen(false);
    window.setTimeout(() => launcherRef.current?.focus(), 0);
  }

  async function requestReply(text: string) {
    if (sendingRef.current) return;

    sendingRef.current = true;
    setIsSending(true);
    setError(null);

    try {
      const result = await sendSupportMessage({
        message: text,
        sessionId: getSessionId(),
      });

      if (result.reply) {
        setMessages((previous) => [
          ...previous,
          {
            id: createId(),
            role: "assistant",
            content: result.reply as string,
            createdAt: Date.now(),
          },
        ]);
        setFailedMessage(null);
      } else {
        setError(
          result.error ?? "Customer support could not answer right now."
        );
        setFailedMessage(text);
      }
    } finally {
      sendingRef.current = false;
      setIsSending(false);
    }
  }

  async function handleSend(text: string) {
    const message = text.trim();
    if (!message || sendingRef.current) return;

    if (message.length > MAX_MESSAGE_LENGTH) {
      setError(`Messages cannot exceed ${MAX_MESSAGE_LENGTH} characters.`);
      return;
    }

    setMessages((previous) => [
      ...previous,
      {
        id: createId(),
        role: "user",
        content: message,
        createdAt: Date.now(),
      },
    ]);
    setInput("");
    setFailedMessage(null);
    await requestReply(message);
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void handleSend(input);
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      void handleSend(input);
    }
  }

  const trimmedInput = input.trim();
  const canSend = trimmedInput.length > 0 && !isSending;
  const hasUserMessage = messages.some((message) => message.role === "user");

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-[60]">
      <div className="mx-auto flex w-full max-w-[1240px] justify-end px-4 pb-4 sm:px-6 sm:pb-6">
        {isOpen ? (
          <section
            id={panelId}
            role="dialog"
            aria-modal="false"
            aria-label="Customer support chat"
            className="pointer-events-auto flex h-[min(600px,calc(100dvh-2rem))] w-full flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_24px_70px_-20px_rgba(15,28,45,0.45)] animate-in fade-in-0 slide-in-from-bottom-3 duration-200 sm:w-[390px]"
          >
            <header className="flex items-center justify-between gap-3 bg-brand px-4 py-3.5 text-brand-foreground">
              <div className="flex min-w-0 items-center gap-3">
                <span className="relative flex size-10 shrink-0 items-center justify-center rounded-full bg-white/15">
                  <Headset className="size-5" aria-hidden="true" />
                  <span
                    aria-hidden="true"
                    className="absolute -right-0.5 -bottom-0.5 size-3 rounded-full border-2 border-brand bg-emerald-300"
                  />
                </span>
                <div className="min-w-0">
                  <h2 className="truncate text-sm font-bold tracking-[-0.01em]">
                    Customer Support
                  </h2>
                  <p className="truncate text-xs text-white/80">
                    AI assistant · Online now
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={closeChat}
                aria-label="Close support chat"
                className="inline-flex size-9 shrink-0 items-center justify-center rounded-full text-white/90 transition-colors outline-none hover:bg-white/15 hover:text-white focus-visible:ring-3 focus-visible:ring-white/40"
              >
                <X className="size-5" aria-hidden="true" />
              </button>
            </header>

            <div
              ref={viewportRef}
              role="log"
              aria-live="polite"
              aria-relevant="additions text"
              aria-label="Support chat messages"
              className="flex flex-1 flex-col overflow-y-auto bg-[#f7f9fa] px-4 py-4"
            >
              <ul className="flex flex-col gap-3.5">
                {messages.map((message) => (
                  <ChatBubble key={message.id} message={message} />
                ))}
                {isSending ? <TypingIndicator /> : null}
              </ul>

              {!hasUserMessage && !isSending ? (
                <div className="mt-5 flex flex-col gap-2">
                  <p className="flex items-center gap-1.5 px-1 text-xs font-bold text-subtle">
                    <Sparkles className="size-3.5 text-brand" aria-hidden="true" />
                    Try asking
                  </p>
                  {QUICK_PROMPTS.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => void handleSend(prompt)}
                      className="flex w-full items-center justify-between gap-2 rounded-xl border border-brand/10 bg-white px-3 py-2 text-left text-xs font-medium text-ink shadow-[0_1px_2px_rgba(15,28,45,0.04)] transition-colors outline-none hover:border-brand/30 hover:text-brand focus-visible:ring-3 focus-visible:ring-brand/25"
                    >
                      {prompt}
                      <MessageCircle
                        className="size-3.5 shrink-0 text-brand/70"
                        aria-hidden="true"
                      />
                    </button>
                  ))}
                </div>
              ) : null}
            </div>

            {error ? (
              <div
                role="alert"
                className="flex flex-wrap items-center justify-between gap-2 border-t border-destructive/15 bg-destructive/5 px-4 py-2 text-xs text-destructive"
              >
                <span className="flex min-w-0 flex-1 items-start gap-1.5">
                  <AlertCircle
                    className="mt-0.5 size-3.5 shrink-0"
                    aria-hidden="true"
                  />
                  <span className="break-words">{error}</span>
                </span>
                {failedMessage ? (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    disabled={isSending}
                    onClick={() => void requestReply(failedMessage)}
                    className="h-6 shrink-0 gap-1 px-1.5 text-[11px] font-semibold text-destructive hover:bg-destructive/10"
                  >
                    <RotateCcw className="size-3" aria-hidden="true" />
                    Retry
                  </Button>
                ) : null}
              </div>
            ) : null}

            <form
              onSubmit={handleSubmit}
              className="border-t border-slate-200/80 bg-white px-3 py-3"
            >
              <label htmlFor="support-chat-input" className="sr-only">
                Message customer support
              </label>
              <div className="flex items-end gap-2">
                <Textarea
                  ref={inputRef}
                  id="support-chat-input"
                  name="message"
                  value={input}
                  onChange={(event) => setInput(event.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Type your message…"
                  rows={1}
                  maxLength={MAX_MESSAGE_LENGTH}
                  disabled={isSending}
                  className="max-h-28 min-h-10 flex-1 resize-none rounded-xl border-slate-200 bg-[#f7f9fa] px-3 py-2.5 text-sm text-ink placeholder:text-slate-400 focus-visible:border-brand/50 focus-visible:ring-brand/15"
                />
                <Button
                  type="submit"
                  disabled={!canSend}
                  aria-label="Send message"
                  className="size-10 shrink-0 rounded-xl bg-brand text-brand-foreground shadow-sm shadow-brand/20 hover:bg-brand-dark"
                >
                  <Send className="size-4" aria-hidden="true" />
                </Button>
              </div>
              <p className="mt-1.5 flex items-center justify-between gap-2 px-1 text-[10px] text-subtle">
                <span>
                  Enter to send · Shift + Enter for a new line
                </span>
                {input.length > MAX_MESSAGE_LENGTH - 200 ? (
                  <span className="shrink-0 tabular-nums">
                    {input.length}/{MAX_MESSAGE_LENGTH}
                  </span>
                ) : null}
              </p>
            </form>
          </section>
        ) : (
          <button
            ref={launcherRef}
            type="button"
            onClick={openChat}
            aria-haspopup="dialog"
            aria-expanded={false}
            aria-controls={panelId}
            className="pointer-events-auto group inline-flex h-14 items-center gap-2.5 rounded-full bg-brand px-4 text-sm font-semibold text-brand-foreground shadow-[0_16px_40px_-12px_rgba(5,135,90,0.75)] transition-all outline-none hover:-translate-y-0.5 hover:bg-brand-dark focus-visible:ring-3 focus-visible:ring-brand/35 active:translate-y-0 sm:px-5"
          >
            <span className="relative flex size-9 items-center justify-center rounded-full bg-white/15">
              <MessageCircle className="size-5" aria-hidden="true" />
              <span
                aria-hidden="true"
                className="absolute -top-0.5 -right-0.5 size-2.5 rounded-full border-2 border-brand bg-emerald-300"
              />
            </span>
            <span className="hidden sm:inline">Chat with Support</span>
            <span className="sr-only sm:hidden">Chat with Support</span>
          </button>
        )}
      </div>
    </div>
  );
}

export { SupportChatWidget };
export default SupportChatWidget;
