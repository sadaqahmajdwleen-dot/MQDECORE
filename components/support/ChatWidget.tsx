"use client";

import { AnimatePresence, motion } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { EASE_OUT } from "@/components/motion/Reveal";
import { ChatIcon, CloseIcon, SendIcon } from "@/components/ui/Icons";
import { quoteLink } from "@/lib/site-data";
import { getWhatsAppUrl } from "@/lib/support-config";
import monogram from "@/public/logo/mq-decor-emblem-gold.png";

/** `unavailable`: key/model/billing rejected by the API. `error`: status check itself failed. */
type Status = "idle" | "checking" | "online" | "unconfigured" | "unavailable" | "error";

type Message = {
  id: number;
  role: "user" | "assistant";
  text: string;
  time: string;
  /** Sent to the AI as conversation history (typed messages + AI replies only). */
  history: boolean;
  tone?: "error" | "notice";
};

type QuickReply = { label: string; href: string; reply: string };

const GREETING = "Welcome to MQ Modern Decor! How can I help you find the right materials for your space?";
const MAX_CHARS = 1000;
const HISTORY_LIMIT = 12;

const whatsappAvailable = getWhatsAppUrl() !== null;

const QUICK_REPLIES: QuickReply[] = [
  {
    label: "Explore Our Products",
    href: "/products",
    reply: "Here are our wall and ceiling panel collections: /products",
  },
  {
    label: "View Catalog",
    href: "/catalog",
    reply: "Opening our catalog — every category and collection in one place: /catalog",
  },
  {
    label: "Request a Quote",
    href: quoteLink.href,
    reply: `Share your project details in our contact form and our team will prepare a quote: ${quoteLink.href}`,
  },
  {
    label: "Contact Our Team",
    href: "/contact",
    reply: whatsappAvailable
      ? "You can reach our team through the contact page (/contact) or the WhatsApp button at the bottom-left of the screen."
      : "You can reach our team through our contact page: /contact",
  },
];

/** Only these internal paths become links in chat text — never external URLs. */
const INTERNAL_LINK =
  /(\/(?:catalog|products|solutions|projects|about|resources|contact)(?:\/[a-z0-9-]+)?(?:\?category=[a-z0-9-]+)?(?:#[a-z0-9-]+)?)(?=$|[\s.,;:!?)])/g;

const formatTime = () =>
  new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

const isSmallScreen = () => window.matchMedia("(max-width: 639px)").matches;

export default function ChatWidget() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState<Status>("idle");
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);

  const nextId = useRef(1);
  const wasOpen = useRef(false);
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const launcherRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const titleId = useId();
  const statusId = useId();

  const makeMessage = useCallback(
    (role: Message["role"], text: string, extra: Partial<Message> = {}): Message => ({
      id: nextId.current++,
      role,
      text,
      time: formatTime(),
      history: false,
      ...extra,
    }),
    [],
  );

  const checkStatus = useCallback(async () => {
    setStatus("checking");
    try {
      const res = await fetch("/api/chat", { cache: "no-store" });
      if (!res.ok) throw new Error(String(res.status));
      const data = (await res.json()) as { status?: string };
      // "Online" only when the server verified the key and model against the API.
      setStatus(
        data.status === "online" ? "online" : data.status === "unconfigured" ? "unconfigured" : "unavailable",
      );
    } catch {
      setStatus("error");
    }
  }, []);

  const openChat = () => {
    setOpen(true);
    // Greeting + status check happen on first open (client-only: no hydration risk).
    if (messages.length === 0) setMessages([makeMessage("assistant", GREETING)]);
    if (status === "idle" || status === "error" || status === "unavailable") void checkStatus();
  };

  const closeChat = useCallback(() => setOpen(false), []);

  // Focus management: into the panel on open, back to the launcher on close.
  useEffect(() => {
    if (open) {
      wasOpen.current = true;
      const id = window.setTimeout(() => {
        if (!isSmallScreen() && inputRef.current && !inputRef.current.disabled) inputRef.current.focus();
        else closeRef.current?.focus();
      }, 60);
      return () => window.clearTimeout(id);
    }
    if (wasOpen.current) {
      const id = window.setTimeout(() => launcherRef.current?.focus(), 60);
      return () => window.clearTimeout(id);
    }
  }, [open]);

  // The input is disabled while connecting; focus it once the assistant is online
  // (unless the visitor has already moved focus elsewhere).
  useEffect(() => {
    if (!open || status !== "online" || isSmallScreen()) return;
    const active = document.activeElement;
    if (active === closeRef.current || active === document.body) inputRef.current?.focus();
  }, [open, status]);

  // Keep the newest message in view.
  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    list.scrollTo({ top: list.scrollHeight, behavior: reduce ? "auto" : "smooth" });
  }, [messages, sending, open, status]);

  const navigate = (href: string) => {
    router.push(href);
    if (isSmallScreen()) closeChat();
  };

  const handleQuickReply = (item: QuickReply) => {
    setMessages((prev) => [...prev, makeMessage("user", item.label), makeMessage("assistant", item.reply)]);
    navigate(item.href);
  };

  const send = async (event?: FormEvent) => {
    event?.preventDefault();
    const text = input.trim();
    if (!text || sending || status !== "online") return;

    const userMessage = makeMessage("user", text, { history: true });
    const conversation = [...messages, userMessage];
    setMessages(conversation);
    setInput("");
    if (inputRef.current) inputRef.current.style.height = "";
    setSending(true);

    // History: typed messages and AI replies only, starting with the visitor.
    let history = conversation.filter((m) => m.history).slice(-HISTORY_LIMIT);
    while (history.length > 0 && history[0].role !== "user") history = history.slice(1);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: history.map(({ role, text: content }) => ({ role, content })) }),
      });
      const data = (await res.json().catch(() => ({}))) as { reply?: string; message?: string; error?: string };

      if (res.ok && data.reply) {
        setMessages((prev) => [...prev, makeMessage("assistant", data.reply!, { history: true })]);
      } else {
        if (data.error === "unconfigured") setStatus("unconfigured");
        if (data.error === "offline") setStatus("unavailable");
        // Leave the failed question out of future history so the thread stays valid.
        setMessages((prev) => [
          ...prev.map((m) => (m.id === userMessage.id ? { ...m, history: false } : m)),
          makeMessage(
            "assistant",
            data.message ?? "Sorry, something went wrong. Please try again or contact our team at /contact.",
            { tone: "error" },
          ),
        ]);
      }
    } catch {
      setMessages((prev) => [
        ...prev.map((m) => (m.id === userMessage.id ? { ...m, history: false } : m)),
        makeMessage(
          "assistant",
          "I couldn't reach the server. Please check your connection and try again.",
          { tone: "error" },
        ),
      ]);
    } finally {
      setSending(false);
    }
  };

  const onInputKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      void send();
    }
  };

  const onPanelKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Escape") {
      event.stopPropagation();
      closeChat();
    }
  };

  const autoGrow = (el: HTMLTextAreaElement) => {
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 104)}px`;
  };

  const online = status === "online";
  const showQuickReplies = !messages.some((m) => m.history);
  const statusLabel: Record<Status, string> = {
    idle: "",
    checking: "Connecting…",
    online: "Online",
    unconfigured: "AI assistant not connected",
    unavailable: "Offline",
    error: "Unavailable",
  };
  const placeholder = online
    ? "Type your message..."
    : status === "checking"
      ? "Connecting…"
      : "Typed chat is unavailable right now";

  return (
    <>
      <AnimatePresence>
        {!open && (
          <motion.button
            key="launcher"
            ref={launcherRef}
            type="button"
            onClick={openChat}
            aria-label="Open MQ Decor Assistant chat"
            aria-haspopup="dialog"
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.85 }}
            transition={{ duration: 0.22, ease: EASE_OUT }}
            className="fixed right-[max(12px,env(safe-area-inset-right))] bottom-[max(12px,env(safe-area-inset-bottom))] z-30 flex size-14 items-center justify-center rounded-full bg-walnut text-white shadow-[0_10px_26px_-8px_rgba(33,23,17,0.65)] ring-1 ring-gold/30 transition-[background-color,box-shadow,transform] duration-300 hover:scale-[1.06] hover:bg-espresso hover:shadow-[0_16px_32px_-10px_rgba(33,23,17,0.75)] focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-gold motion-reduce:hover:scale-100"
          >
            <ChatIcon className="size-7" />
          </motion.button>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {open && (
          <motion.div
            key="panel"
            role="dialog"
            aria-modal="false"
            aria-labelledby={titleId}
            aria-describedby={statusId}
            onKeyDown={onPanelKeyDown}
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 24 }}
            transition={{ duration: 0.32, ease: EASE_OUT }}
            className="fixed inset-x-0 bottom-0 z-[55] flex h-[min(640px,calc(100dvh-env(safe-area-inset-top)-12px))] flex-col rounded-t-2xl bg-cream shadow-[0_-12px_40px_-12px_rgba(33,23,17,0.45)] sm:inset-x-auto sm:right-7 sm:h-[min(510px,calc(100dvh-96px))] sm:w-[370px] sm:shadow-[0_18px_50px_-12px_rgba(33,23,17,0.5)]"
          >
            {/* Close — outside the upper-left corner on larger screens, inside the header on phones */}
            <button
              ref={closeRef}
              type="button"
              onClick={closeChat}
              aria-label="Close chat"
              className="absolute top-3.5 right-3 z-10 flex size-8 items-center justify-center rounded-full border border-white/25 bg-white/10 text-white transition-colors duration-200 hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold sm:top-1 sm:right-auto sm:-left-11 sm:border-neutral-300 sm:bg-white sm:text-espresso sm:shadow-[0_4px_12px_-4px_rgba(0,0,0,0.35)] sm:hover:bg-cream"
            >
              <CloseIcon className="size-4" strokeWidth={2} />
            </button>

            {/* Header */}
            <div className="flex shrink-0 items-center gap-3 rounded-t-2xl bg-linear-to-r from-espresso to-walnut py-3.5 pr-14 pl-4 sm:pr-4">
              <span className="relative flex size-11 shrink-0 items-center justify-center rounded-full bg-umber ring-1 ring-gold/40">
                <Image src={monogram} alt="" sizes="32px" className="h-auto w-8" />
                {online && (
                  <span
                    aria-hidden="true"
                    className="absolute right-0 bottom-0 size-2.5 rounded-full bg-[#3ecf6e] ring-2 ring-espresso"
                  />
                )}
              </span>
              <div className="min-w-0">
                <h2 id={titleId} className="truncate text-[15px] font-semibold text-white">
                  MQ Decor Assistant
                </h2>
                <p className="truncate text-xs text-[#d8c7b0]">AI Customer Support</p>
                {statusLabel[status] && (
                  <p id={statusId} className="mt-0.5 flex items-center gap-1.5 text-[11px] text-[#d8c7b0]/80">
                    <span
                      aria-hidden="true"
                      className={`size-1.5 shrink-0 rounded-full ${
                        online ? "bg-[#3ecf6e]" : status === "checking" ? "bg-gold" : "bg-neutral-400"
                      }`}
                    />
                    <span className="truncate">{statusLabel[status]}</span>
                  </p>
                )}
              </div>
            </div>

            {/* Messages */}
            <div
              ref={listRef}
              className="scroll-slim flex-1 overflow-x-hidden overflow-y-auto overscroll-contain px-4 py-4"
            >
              <ol aria-live="polite" aria-relevant="additions" className="flex flex-col gap-3">
                {messages.map((message) => (
                  <MessageBubble key={message.id} message={message} onLinkClick={navigate} />
                ))}

                {status === "unconfigured" && (
                  <Notice>
                    Our AI assistant isn&apos;t connected yet, so it can&apos;t answer typed questions.
                    The options below still work, or reach our team through the contact page.
                  </Notice>
                )}
                {status === "unavailable" && (
                  <Notice>
                    Our assistant is offline right now. The options below still work, or send our
                    team a message through the contact page.
                  </Notice>
                )}
                {status === "error" && (
                  <Notice>
                    We couldn&apos;t reach the assistant.{" "}
                    <button
                      type="button"
                      onClick={() => void checkStatus()}
                      className="font-semibold text-walnut underline underline-offset-2 hover:text-gold-dark"
                    >
                      Try again
                    </button>
                  </Notice>
                )}

                {sending && (
                  <li className="flex justify-start">
                    <span className="sr-only">MQ Decor Assistant is typing…</span>
                    <span
                      aria-hidden="true"
                      className="flex items-center gap-1 rounded-2xl rounded-bl-md bg-white px-4 py-3 ring-1 ring-black/[0.05]"
                    >
                      {[0, 150, 300].map((delay) => (
                        <span
                          key={delay}
                          className="size-1.5 animate-bounce rounded-full bg-walnut/55 [animation-duration:1s] motion-reduce:animate-none"
                          style={{ animationDelay: `${delay}ms` }}
                        />
                      ))}
                    </span>
                  </li>
                )}
              </ol>

              {showQuickReplies && (
                <ul aria-label="Suggested actions" className="mt-4 grid grid-cols-2 gap-2">
                  {QUICK_REPLIES.map((item) => (
                    <li key={item.label}>
                      <button
                        type="button"
                        onClick={() => handleQuickReply(item)}
                        className="flex h-full w-full items-center rounded-xl border border-[#8a6446]/30 bg-white px-3 py-2.5 text-left text-[12.5px] leading-snug font-medium text-[#6b4a31] transition-[background-color,border-color,color] duration-200 hover:border-walnut hover:bg-walnut hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
                      >
                        {item.label}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Input */}
            <form
              onSubmit={send}
              className="flex shrink-0 items-end gap-2 border-t border-black/[0.07] bg-white px-3 pt-3 pb-[max(12px,env(safe-area-inset-bottom))]"
            >
              <label htmlFor={`${titleId}-input`} className="sr-only">
                Message MQ Decor Assistant
              </label>
              <textarea
                id={`${titleId}-input`}
                ref={inputRef}
                rows={1}
                value={input}
                maxLength={MAX_CHARS}
                disabled={!online}
                placeholder={placeholder}
                onChange={(event) => {
                  setInput(event.target.value);
                  autoGrow(event.target);
                }}
                onKeyDown={onInputKeyDown}
                className="scroll-slim max-h-[104px] min-h-10 flex-1 resize-none rounded-xl border border-black/10 bg-cream px-3.5 py-2 text-base leading-6 text-espresso placeholder:text-neutral-400 focus:border-[#8a6446] focus:outline-none disabled:cursor-not-allowed disabled:opacity-70 sm:text-sm"
              />
              <button
                type="submit"
                disabled={!online || sending || !input.trim()}
                aria-label="Send message"
                className="flex size-10 shrink-0 items-center justify-center rounded-full bg-walnut text-white transition-[background-color,opacity] duration-200 hover:bg-espresso focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:bg-walnut"
              >
                <SendIcon className="size-[18px]" strokeWidth={1.8} />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

function MessageBubble({ message, onLinkClick }: { message: Message; onLinkClick: (href: string) => void }) {
  const mine = message.role === "user";
  return (
    <motion.li
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, ease: EASE_OUT }}
      className={`flex ${mine ? "justify-end" : "justify-start"}`}
    >
      <div
        className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-[13.5px] leading-[1.55] break-words whitespace-pre-wrap ${
          mine
            ? "rounded-br-md bg-walnut text-white"
            : message.tone === "error"
              ? "rounded-bl-md border border-red-200 bg-red-50 text-red-900"
              : "rounded-bl-md bg-white text-espresso shadow-[0_2px_8px_-4px_rgba(33,23,17,0.18)] ring-1 ring-black/[0.05]"
        }`}
      >
        <span className="sr-only">{mine ? "You said: " : "MQ Decor Assistant said: "}</span>
        {mine ? message.text : <LinkifiedText text={message.text} onLinkClick={onLinkClick} />}
        <span className={`mt-1 block text-right text-[10.5px] ${mine ? "text-white/65" : "text-neutral-500"}`}>
          {message.time}
        </span>
      </div>
    </motion.li>
  );
}

/** Turns whitelisted internal paths into links; everything else stays plain text. */
function LinkifiedText({ text, onLinkClick }: { text: string; onLinkClick: (href: string) => void }) {
  const parts: ReactNode[] = [];
  let last = 0;
  for (const match of text.matchAll(INTERNAL_LINK)) {
    const start = match.index ?? 0;
    const prev = text[start - 1];
    // Only standalone paths (not part of a word or an external URL).
    if (start > 0 && prev && !/[\s(]/.test(prev)) continue;
    if (start > last) parts.push(text.slice(last, start));
    const href = match[1];
    parts.push(
      <Link
        key={`${start}-${href}`}
        href={href}
        onClick={(event) => {
          event.preventDefault();
          onLinkClick(href);
        }}
        className="font-medium text-[#6b4a31] underline decoration-[#8a6446]/50 underline-offset-2 hover:text-gold-dark"
      >
        {href}
      </Link>,
    );
    last = start + href.length;
  }
  if (last < text.length) parts.push(text.slice(last));
  return <>{parts}</>;
}

function Notice({ children }: { children: ReactNode }) {
  return (
    <li className="rounded-xl border border-dashed border-[#8a6446]/45 bg-white/70 px-3.5 py-2.5 text-[12.5px] leading-5 text-neutral-600">
      {children}
    </li>
  );
}
