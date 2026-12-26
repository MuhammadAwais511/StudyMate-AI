"use client";

import {
  Calculator,
  Copy,
  Lightbulb,
  Menu,
  MessageSquarePlus,
  PanelLeftClose,
  PanelLeftOpen,
  RotateCw,
  Send,
  Sparkles,
  Square,
  Trash2,
} from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import ReactMarkdown from "react-markdown";
import rehypeHighlight from "rehype-highlight";
import rehypeKatex from "rehype-katex";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";

import { cn } from "@/utils/cn";

type MessageRole = "user" | "assistant";

interface ChatMessage {
  id: string;
  role: MessageRole;
  content: string;
  createdAt: string;
}

interface Conversation {
  id: string;
  title: string;
  messages: ChatMessage[];
  createdAt: string;
  updatedAt: string;
}

const suggestions = [
  { title: "Quick definition", prompt: "Define Physics.", icon: Lightbulb },
  { title: "Solve a problem", prompt: "Help me solve a mathematics problem.", icon: Calculator },
  { title: "Explain simply", prompt: "Explain photosynthesis in simple words.", icon: Sparkles },
  { title: "Plan my studies", prompt: "Create a study plan for my exams.", icon: PanelLeftOpen },
] as const;

function createId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function nodeText(node: ReactNode): string {
  if (typeof node === "string" || typeof node === "number") {
    return String(node);
  }
  if (Array.isArray(node)) return node.map(nodeText).join("");
  if (node && typeof node === "object" && "props" in node) {
    return nodeText((node as React.ReactElement<{ children?: ReactNode }>).props.children);
  }
  return "";
}

async function copyText(text: string) {
  await navigator.clipboard.writeText(text);
}

export function AiAssistant({ userId }: { userId: string }) {
  const storageKey = `studymate-ai-conversations:${userId}`;
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [input, setInput] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [desktopCollapsed, setDesktopCollapsed] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const [requestError, setRequestError] = useState<string | null>(null);
  const [retryPrompt, setRetryPrompt] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    queueMicrotask(() => {
      try {
        const saved = window.localStorage.getItem(storageKey);
        if (saved) {
          const parsed = JSON.parse(saved) as Conversation[];
          setConversations(
            parsed.filter(
              (conversation) =>
                Array.isArray(conversation.messages) &&
                typeof conversation.id === "string",
            ),
          );
        }
        setActiveId(null);
      } catch {
        window.localStorage.removeItem(storageKey);
        setConversations([]);
        setActiveId(null);
      }
      setHydrated(true);
    });
  }, [storageKey]);

  useEffect(() => {
    if (hydrated) {
      window.localStorage.setItem(storageKey, JSON.stringify(conversations));
    }
  }, [conversations, hydrated, storageKey]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [conversations, activeId, isProcessing]);

  const activeConversation =
    conversations.find((conversation) => conversation.id === activeId) ?? null;

  function resizeTextarea() {
    const textarea = textareaRef.current;
    if (!textarea) return;
    textarea.style.height = "0px";
    textarea.style.height = `${Math.min(textarea.scrollHeight, 180)}px`;
  }

  function updateConversation(id: string, updater: (conversation: Conversation) => Conversation) {
    setConversations((current) =>
      current.map((conversation) =>
        conversation.id === id ? updater(conversation) : conversation,
      ),
    );
  }

  function newChat() {
    abortRef.current?.abort();
    setIsProcessing(false);
    setActiveId(null);
    setInput("");
    setRequestError(null);
    setRetryPrompt(null);
    setHistoryOpen(false);
  }

  function openConversation(id: string) {
    setActiveId(id);
    setRequestError(null);
    setRetryPrompt(null);
    setHistoryOpen(false);
  }

  function deleteConversation(id: string) {
    setConversations((current) => {
      const remaining = current.filter((conversation) => conversation.id !== id);
      if (activeId === id) setActiveId(null);
      return remaining;
    });
  }

  async function requestResponse(
    conversationId: string,
    apiMessages: Pick<ChatMessage, "role" | "content">[],
  ) {
    const controller = new AbortController();
    abortRef.current = controller;
    setIsProcessing(true);
    setRequestError(null);

    try {
      const response = await fetch("/api/ai-assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: apiMessages }),
        signal: controller.signal,
      });
      const data = (await response.json()) as { text?: string; error?: string };

      if (!response.ok) {
        throw new Error(data.error || "StudyMate AI could not complete your request.");
      }
      if (!data.text?.trim()) {
        throw new Error("The AI returned an empty response. Please try again.");
      }

      const assistantMessage: ChatMessage = {
        id: createId(),
        role: "assistant",
        content: data.text.trim(),
        createdAt: new Date().toISOString(),
      };
      updateConversation(conversationId, (conversation) => ({
        ...conversation,
        messages: [...conversation.messages, assistantMessage],
        updatedAt: new Date().toISOString(),
      }));
      setRetryPrompt(null);
    } catch (error) {
      if (controller.signal.aborted) return;
      setRequestError(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again.",
      );
    } finally {
      if (abortRef.current === controller) abortRef.current = null;
      setIsProcessing(false);
    }
  }

  async function sendPrompt(prompt: string, appendUser = true) {
    const text = prompt.trim();
    if (!text || isProcessing) return;

    let conversationId = activeId;
    let baseMessages: ChatMessage[] = [];
    const userMessage: ChatMessage = {
      id: createId(),
      role: "user",
      content: text,
      createdAt: new Date().toISOString(),
    };

    if (conversationId) {
      const existing = conversations.find(
        (conversation) => conversation.id === conversationId,
      );
      baseMessages = existing?.messages ?? [];
      if (appendUser) {
        updateConversation(conversationId, (conversation) => ({
          ...conversation,
          title:
            conversation.messages.length === 0
              ? text.slice(0, 48)
              : conversation.title,
          messages: [...conversation.messages, userMessage],
          updatedAt: new Date().toISOString(),
        }));
      }
    } else if (appendUser) {
      conversationId = createId();
      const now = new Date().toISOString();
      setConversations((current) => [
        {
          id: conversationId!,
          title: text.slice(0, 48),
          messages: [userMessage],
          createdAt: now,
          updatedAt: now,
        },
        ...current,
      ]);
      setActiveId(conversationId);
    } else {
      return;
    }

    if (!conversationId) return;

    const apiMessages = appendUser
      ? [...baseMessages, userMessage].map(({ role, content }) => ({ role, content }))
      : baseMessages.map(({ role, content }) => ({ role, content }));
    setRetryPrompt(text);
    setInput("");
    if (textareaRef.current) textareaRef.current.style.height = "0px";
    await requestResponse(conversationId, apiMessages);
  }

  async function regenerate() {
    if (!activeConversation || isProcessing) return;
    let messages = activeConversation.messages;
    if (messages.at(-1)?.role === "assistant") messages = messages.slice(0, -1);
    const lastUser = [...messages].reverse().find((message) => message.role === "user");
    if (!lastUser) return;

    updateConversation(activeConversation.id, (conversation) => ({
      ...conversation,
      messages,
      updatedAt: new Date().toISOString(),
    }));
    setRetryPrompt(lastUser.content);
    await requestResponse(
      activeConversation.id,
      messages.map(({ role, content }) => ({ role, content })),
    );
  }

  function stopGeneration() {
    abortRef.current?.abort();
  }

  return (
    <section className="relative min-h-0 overflow-hidden rounded-none border-0 bg-[#0b1020]/95 shadow-none md:rounded-[1.75rem] md:border md:border-white/8 md:shadow-[0_24px_80px_rgba(0,0,0,.35)]">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(139,92,246,.12),transparent_38%),radial-gradient(circle_at_bottom_left,rgba(59,130,246,.08),transparent_35%)]" />
      <div className="relative flex h-[calc(100dvh-4rem)] min-h-112">
        {historyOpen ? (
          <button
            aria-label="Close chat history"
            className="fixed inset-0 z-30 bg-black/60 backdrop-blur-sm md:hidden"
            onClick={() => setHistoryOpen(false)}
            type="button"
          />
        ) : null}
        <aside
          className={cn(
            "absolute inset-y-0 left-0 z-40 flex w-[min(18rem,calc(100vw-3.5rem))] flex-col border-r border-white/8 bg-[#090d19]/98 p-3 pb-[max(.75rem,env(safe-area-inset-bottom))] pt-[max(.75rem,env(safe-area-inset-top))] shadow-floating transition-[width,transform] duration-300 md:relative md:z-10 md:translate-x-0 md:shadow-none",
            desktopCollapsed ? "md:w-19" : "md:w-70",
            historyOpen ? "translate-x-0" : "-translate-x-full",
          )}
        >
          <div
            className={cn(
              "flex items-center justify-between px-2 pb-3",
              desktopCollapsed && "md:flex-col md:gap-2",
            )}
          >
            <div className="flex items-center gap-2">
              <div className="grid size-8 place-items-center rounded-xl bg-linear-to-br from-violet-500 to-blue-500">
                <Sparkles className="size-4" />
              </div>
              <div className={cn(desktopCollapsed && "md:hidden")}>
                <p className="text-sm font-semibold">StudyMate AI</p>
                <p className="text-[10px] uppercase tracking-[0.18em] text-secondary">Assistant</p>
              </div>
            </div>
            <button
              aria-label="Close chat history"
              className="grid size-9 place-items-center rounded-lg text-secondary hover:bg-white/6 hover:text-white md:hidden"
              onClick={() => setHistoryOpen(false)}
              type="button"
            >
              <PanelLeftClose className="size-5" />
            </button>
            <button
              aria-label={desktopCollapsed ? "Expand chat history" : "Collapse chat history"}
              className="hidden size-9 place-items-center rounded-lg text-secondary hover:bg-white/6 hover:text-white md:grid"
              onClick={() => setDesktopCollapsed((collapsed) => !collapsed)}
              type="button"
            >
              {desktopCollapsed ? (
                <PanelLeftOpen className="size-5" />
              ) : (
                <PanelLeftClose className="size-5" />
              )}
            </button>
          </div>
          <button
            className="flex min-h-11 items-center justify-center gap-2 rounded-xl border border-violet-400/25 bg-violet-500/12 px-3 text-sm font-medium text-violet-100 transition hover:bg-violet-500/20"
            onClick={newChat}
            type="button"
          >
            <MessageSquarePlus className="size-4" />
            {desktopCollapsed ? <span className="hidden">New chat</span> : "New chat"}
          </button>
          {!desktopCollapsed ? (
            <p className="mt-5 flex items-center justify-between px-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-secondary/70">
              <span>Recent</span>
              <span>{conversations.length}</span>
            </p>
          ) : null}
          <div className="mt-2 flex-1 space-y-1 overflow-y-auto">
            {conversations.map((conversation) => (
              <div
                className={cn(
                  "group flex items-center rounded-xl",
                  activeId === conversation.id ? "bg-white/8" : "hover:bg-white/4",
                )}
                key={conversation.id}
              >
                <button
                  className={cn(
                    "min-w-0 flex-1 px-3 py-2.5 text-left text-sm text-secondary",
                    desktopCollapsed && "md:px-1",
                  )}
                  onClick={() => openConversation(conversation.id)}
                  title={conversation.title}
                  type="button"
                >
                  {desktopCollapsed ? (
                    <MessageSquarePlus className="mx-auto size-4" />
                  ) : (
                    <span className="block truncate">
                      {conversation.title || "New conversation"}
                    </span>
                  )}
                </button>
                {!desktopCollapsed ? (
                  <button
                    aria-label={`Delete ${conversation.title}`}
                    className="mr-2 grid size-8 shrink-0 place-items-center rounded-lg text-secondary opacity-0 transition hover:bg-red-400/10 hover:text-red-300 group-hover:opacity-100 focus:opacity-100"
                    onClick={() => deleteConversation(conversation.id)}
                    type="button"
                  >
                    <Trash2 className="size-4" />
                  </button>
                ) : null}
              </div>
            ))}
            {conversations.length === 0 && !desktopCollapsed ? (
              <p className="px-3 py-4 text-xs leading-5 text-secondary/70">
                Your saved chats will appear here.
              </p>
            ) : null}
          </div>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="flex h-16 shrink-0 items-center justify-between border-b border-white/[0.07] bg-[#0b1020]/70 px-3 backdrop-blur-xl sm:px-5">
            <div className="flex items-center gap-3">
              <button
                aria-label="Open chat history"
                className="grid size-9 place-items-center rounded-lg text-secondary hover:bg-white/6 hover:text-white md:hidden"
                onClick={() => setHistoryOpen(true)}
                type="button"
              >
                <Menu className="size-5" />
              </button>
              <div className="grid size-9 place-items-center rounded-xl bg-violet-500/15 text-violet-300 md:hidden">
                <Sparkles className="size-4" />
              </div>
              <div>
                <p className="text-sm font-semibold">StudyMate AI</p>
                <p className="flex items-center gap-1.5 text-xs text-secondary">
                  <span className="size-1.5 rounded-full bg-emerald-400" />
                  {isProcessing ? "Thinking…" : "Ready to help"}
                </p>
              </div>
            </div>
            {activeConversation?.messages.length ? (
              <button
                aria-label="Start a new chat"
                className="grid size-9 place-items-center rounded-lg text-secondary hover:bg-white/6 hover:text-white"
                onClick={newChat}
                type="button"
              >
                <MessageSquarePlus className="size-5" />
              </button>
            ) : null}
          </header>

          {!activeConversation?.messages.length ? (
            <div className="flex flex-1 flex-col items-center justify-center overflow-y-auto px-3 pb-4 pt-5 sm:px-4 sm:pb-5 sm:pt-8">
              <div className="grid size-14 place-items-center rounded-2xl bg-linear-to-br from-violet-500 to-blue-500 shadow-[0_16px_50px_rgba(139,92,246,.28)]">
                <Sparkles className="size-7" />
              </div>
              <h1 className="mt-4 text-center text-xl font-semibold tracking-tight sm:mt-5 sm:text-3xl">
                Your AI Study Companion
              </h1>
              <p className="mt-2 max-w-md text-center text-sm leading-6 text-secondary sm:text-base">
                Ask a quick question or share a tricky problem. Answers adapt to the detail you need.
              </p>
              <div className="mt-5 grid w-full max-w-3xl gap-2 sm:mt-8 sm:grid-cols-2 sm:gap-3">
                {suggestions.map(({ icon: Icon, prompt, title }) => (
                  <button
                    className="group flex min-h-16 items-center gap-3 rounded-2xl border border-white/9 bg-white/[0.035] px-3 py-3 text-left transition hover:-translate-y-0.5 hover:border-violet-400/30 hover:bg-violet-500/8 sm:px-4 sm:py-4"
                    key={title}
                    onClick={() => void sendPrompt(prompt)}
                    type="button"
                  >
                    <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-violet-500/12 text-violet-300 transition group-hover:bg-violet-500/20">
                      <Icon className="size-5" />
                    </span>
                    <span>
                      <span className="block text-sm font-medium text-white">{title}</span>
                      <span className="mt-1 block text-xs leading-5 text-secondary">{prompt}</span>
                    </span>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-2 py-4 sm:px-6 sm:py-6">
              <div className="mx-auto max-w-3xl space-y-7">
                {activeConversation.messages.map((message) => (
                  <div
                    className={cn(
                      "flex gap-3",
                      message.role === "user" ? "justify-end" : "justify-start",
                    )}
                    key={message.id}
                  >
                    {message.role === "assistant" ? (
                      <div className="mt-1 grid size-8 shrink-0 place-items-center rounded-xl bg-violet-500/15 text-violet-300">
                        <Sparkles className="size-4" />
                      </div>
                    ) : null}
                    <div
                      className={cn(
                        "group min-w-0",
                        message.role === "user"
                          ?                           "max-w-[88%] rounded-[1.25rem] rounded-br-md bg-violet-500 px-3 py-2.5 text-white sm:max-w-[82%] sm:px-4 sm:py-3"
                          : "max-w-[calc(100%-44px)] flex-1",
                      )}
                    >
                      {message.role === "assistant" ? (
                        <article className="markdown-body text-sm leading-7 text-slate-200 sm:text-[15px]">
                          <ReactMarkdown
                            remarkPlugins={[remarkGfm, remarkMath]}
                            rehypePlugins={[rehypeHighlight, rehypeKatex]}
                            components={{
                              pre: ({ children }) => (
                                <CodeBlock>{children}</CodeBlock>
                              ),
                            }}
                          >
                            {message.content}
                          </ReactMarkdown>
                          <div className="mt-3 flex gap-1">
                            <IconAction
                              label="Copy response"
                              onClick={() => void copyText(message.content)}
                            >
                              <Copy className="size-4" />
                            </IconAction>
                            {activeConversation.messages.at(-1)?.id === message.id ? (
                              <IconAction label="Regenerate response" onClick={() => void regenerate()}>
                                <RotateCw className="size-4" />
                              </IconAction>
                            ) : null}
                          </div>
                        </article>
                      ) : (
                        <p className="whitespace-pre-wrap wrap-break-word text-sm leading-6">
                          {message.content}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
                {isProcessing ? <TypingIndicator /> : null}
                <div ref={messagesEndRef} />
              </div>
            </div>
          )}

          {requestError ? (
            <div className="mx-auto mb-2 flex w-full max-w-3xl items-center justify-between gap-3 rounded-xl border border-red-400/20 bg-red-400/8 px-3 py-2 text-sm text-red-200">
              <span>{requestError}</span>
              <button
                className="shrink-0 rounded-lg px-2 py-1 font-medium hover:bg-white/6"
                onClick={() => retryPrompt && void sendPrompt(retryPrompt, false)}
                type="button"
              >
                Retry
              </button>
            </div>
          ) : null}

          <div className="shrink-0 px-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-2 sm:px-6 sm:pb-5">
            <div className="mx-auto max-w-3xl">
              <div className="flex items-end gap-2 rounded-[1.35rem] border border-white/12 bg-[#151a2b]/95 p-2 shadow-[0_12px_35px_rgba(0,0,0,.28)] focus-within:border-violet-400/50 focus-within:ring-2 focus-within:ring-violet-500/10">
                <textarea
                  aria-label="Message StudyMate AI"
                  className="max-h-45 min-h-11 flex-1 resize-none bg-transparent px-3 py-3 text-sm leading-6 outline-none placeholder:text-secondary/70"
                  onChange={(event) => {
                    setInput(event.target.value);
                    resizeTextarea();
                  }}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" && !event.shiftKey) {
                      event.preventDefault();
                      void sendPrompt(input);
                    }
                  }}
                  placeholder="Ask a quick question or explain a tricky topic..."
                  ref={textareaRef}
                  rows={1}
                  value={input}
                />
                {isProcessing ? (
                  <button
                    aria-label="Stop generating"
                    className="grid size-11 shrink-0 place-items-center rounded-xl bg-white/8 text-white hover:bg-white/[0.14]"
                    onClick={stopGeneration}
                    type="button"
                  >
                    <Square className="size-4 fill-current" />
                  </button>
                ) : (
                  <button
                    aria-label="Send message"
                    className="grid size-11 shrink-0 place-items-center rounded-xl bg-violet-500 text-white shadow-lg shadow-violet-500/20 transition hover:bg-violet-400 disabled:cursor-not-allowed disabled:bg-white/8 disabled:text-secondary"
                    disabled={!input.trim()}
                    onClick={() => void sendPrompt(input)}
                    type="button"
                  >
                    <Send className="size-5" />
                  </button>
                )}
              </div>
              <p className="mt-2 text-center text-[11px] leading-4 text-secondary/70">
                StudyMate AI can make mistakes. Verify important information.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function TypingIndicator() {
  return (
    <div className="flex items-center gap-3">
      <div className="grid size-8 place-items-center rounded-xl bg-violet-500/15 text-violet-300">
        <Sparkles className="size-4" />
      </div>
      <div aria-label="StudyMate AI is responding" className="flex gap-1 rounded-2xl bg-white/5 px-4 py-3">
        {[0, 1, 2].map((dot) => (
          <span
            className="size-1.5 animate-pulse rounded-full bg-secondary"
            key={dot}
            style={{ animationDelay: `${dot * 150}ms` }}
          />
        ))}
      </div>
    </div>
  );
}

function IconAction({
  children,
  label,
  onClick,
}: {
  children: ReactNode;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      aria-label={label}
      className="grid size-8 place-items-center rounded-lg text-secondary/70 transition hover:bg-white/6 hover:text-white"
      onClick={onClick}
      type="button"
    >
      {children}
    </button>
  );
}

function CodeBlock({ children }: { children: ReactNode }) {
  const [copied, setCopied] = useState(false);
  const text = nodeText(children);

  async function handleCopy() {
    await copyText(text);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1400);
  }

  return (
    <div className="relative my-4 overflow-hidden rounded-xl border border-white/10 bg-[#090b12]">
      <button
        className="absolute right-2 top-2 z-10 rounded-lg border border-white/8 bg-black/40 px-2 py-1 text-xs text-secondary hover:text-white"
        onClick={() => void handleCopy()}
        type="button"
      >
        {copied ? "Copied" : "Copy"}
      </button>
      <pre className="overflow-x-auto p-4 pr-16 text-sm">{children}</pre>
    </div>
  );
}
