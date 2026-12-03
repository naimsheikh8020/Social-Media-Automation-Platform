import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  ArrowUp,
  Check,
  Clock3,
  Copy,
  Image as ImageIcon,
  Loader2,
  PanelLeftClose,
  Plus,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";

import {
  useInfiniteChats,
  useChatMessages,
  useCreateChat,
  useDeleteChat,
  useDeleteGeneration,
  useGeneratePost,
} from "../features/posts/hooks";

import type { Chat } from "../features/posts/types";

const TONES = [
  "professional",
  "creative",
  "funny",
  "excited",
  "casual",
  "friendly",
  "formal",
  "humorous",
  "inspirational",
  "persuasive",
  "empathetic",
  "optimistic",
  "confident",
];

const STARTERS = [
  "Announce our new product launch with a friendly, short post",
  "Write a weekend sale promotion with a clear call to action",
  "Share a behind-the-scenes moment from our team",
  "Turn this idea into a LinkedIn post: how we cut delivery time in half",
];

type Message = {
  _id: string;
  prompt: string;
  content: string;
  mediaUrl: string | null;
  tone: string;
  createdAt: string;
};

const formatTime = (d: string) =>
  new Date(d).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

const formatDay = (d: string) =>
  new Date(d).toLocaleDateString(undefined, { month: "short", day: "numeric" });

const AIComposer = () => {
  const [prompt, setPrompt] = useState("");
  const [pendingPrompt, setPendingPrompt] = useState("");
  const [tone, setTone] = useState("professional");
  const [generateImage, setGenerateImage] = useState(false);
  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [historyOpen, setHistoryOpen] = useState(false);

  const scrollRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const {
    data: chatsData,
    isLoading: chatsLoading,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useInfiniteChats();

  const chats = useMemo(
    () => chatsData?.pages.flatMap((page) => page.chats) ?? [],
    [chatsData]
  );

  const loadMoreChats = useCallback(() => {
    void fetchNextPage();
  }, [fetchNextPage]);
  const { data: messages = [], isLoading: messagesLoading } =
    useChatMessages(activeChatId);

  const createChatMutation = useCreateChat();
  const generateMutation = useGeneratePost();
  const deleteMutation = useDeleteGeneration();
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [confirmTarget, setConfirmTarget] = useState<{
    kind: "post" | "chat";
    id: string;
  } | null>(null);

  const loading = createChatMutation.isPending || generateMutation.isPending;

  const getErrorMessage = (err: unknown) =>
    err instanceof Error
      ? err.message
      : "Something went wrong. Please try again.";

  useEffect(() => {
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [messages.length, loading]);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 160)}px`;
  }, [prompt]);

  const handleGenerate = async () => {
    const text = prompt.trim();
    if (!text || loading) return;

    setError("");
    setPendingPrompt(text);

    try {
      let chatId = activeChatId;

      if (!chatId) {
        const chat = await createChatMutation.mutateAsync(text);
        chatId = chat._id;
        setActiveChatId(chatId);
      }

      await generateMutation.mutateAsync({
        chatId,
        prompt: text,
        tone,
        generateImg: generateImage,
      });

      setPrompt("");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setPendingPrompt("");
    }
  };

  const handleNewChat = () => {
    setActiveChatId(null);
    setPrompt("");
    setError("");
    setHistoryOpen(false);
    textareaRef.current?.focus();
  };

  const handleSelectChat = (chat: Chat) => {
    setActiveChatId(chat._id);
    setError("");
    setHistoryOpen(false);
  };

  const handleDelete = async (generationId: string) => {
    setError("");
    setDeletingId(generationId);
    try {
      await deleteMutation.mutateAsync(generationId);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setDeletingId(null);
    }
  };

  const handleStarter = (text: string) => {
    setPrompt(text);
    textareaRef.current?.focus();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      void handleGenerate();
    }
  };

  const activeChat = chats.find((c) => c._id === activeChatId);

  const deleteChatMutation = useDeleteChat();
  const [deletingChatId, setDeletingChatId] = useState<string | null>(null);

  const handleDeleteChat = async (chatId: string) => {
    setError("");
    setDeletingChatId(chatId);
    try {
      await deleteChatMutation.mutateAsync(chatId);

      // If the deleted chat is open, go back to a fresh one
      if (activeChatId === chatId) {
        setActiveChatId(null);
        setPrompt("");
      }
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setDeletingChatId(null);
    }
  };

  const deleteBusy = deleteMutation.isPending || deleteChatMutation.isPending;

  const confirmDelete = async () => {
    if (!confirmTarget) return;
    if (confirmTarget.kind === "post") {
      await handleDelete(confirmTarget.id);
    } else {
      await handleDeleteChat(confirmTarget.id);
    }
    setConfirmTarget(null);
  };

  const sidebarProps = {
    chats,
    loading: chatsLoading,
    activeChatId,
    deletingChatId,
    hasMore: !!hasNextPage,
    loadingMore: isFetchingNextPage,
    onLoadMore: loadMoreChats,
    onSelect: handleSelectChat,
    onNew: handleNewChat,
    onDelete: (id: string) => setConfirmTarget({ kind: "chat", id }),
  };

  return (
    <div className="mx-auto flex h-[calc(100dvh-8rem)] min-h-[480px] max-w-[1500px] gap-4 md:h-[calc(100dvh-10.5rem)]">
      {/* Desktop sidebar */}
      <aside className="hidden w-[280px] shrink-0 overflow-hidden rounded-2xl border border-slate-200 bg-white md:flex md:flex-col">
        <Sidebar {...sidebarProps} />
      </aside>

      {/* Mobile drawer */}
      {historyOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          <button
            aria-label="Close history"
            onClick={() => setHistoryOpen(false)}
            className="absolute inset-0 bg-slate-900/40"
          />
          <aside className="relative flex h-full w-[300px] max-w-[85%] flex-col bg-white shadow-xl">
            <Sidebar
              {...sidebarProps}
              onClose={() => setHistoryOpen(false)}
            />
          </aside>
        </div>
      )}

      {/* Main */}
      <main className="flex min-w-0 flex-1 flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <header className="flex min-h-[60px] items-center justify-between gap-3 border-b border-slate-100 px-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <button
              onClick={() => setHistoryOpen(true)}
              aria-label="Open conversation history"
              className="flex size-9 shrink-0 items-center justify-center rounded-lg text-slate-500 transition hover:bg-slate-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-red-500 md:hidden"
            >
              <Clock3 size={18} />
            </button>
            <h1 className="truncate text-sm font-semibold text-slate-900 sm:text-base">
              {activeChat?.title || "New post"}
            </h1>
          </div>

          <button
            onClick={handleNewChat}
            className="flex shrink-0 items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-600 transition hover:bg-slate-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-red-500 md:hidden"
          >
            <Plus size={14} />
            New
          </button>
        </header>

        {/* Messages */}
        <div ref={scrollRef} className="flex-1 overflow-y-auto bg-slate-50/60">
          <div className="mx-auto flex min-h-full max-w-3xl flex-col gap-8 px-4 py-6 sm:px-6 sm:py-8">
            {messagesLoading ? (
              <MessageSkeleton />
            ) : messages.length === 0 && !loading ? (
              <EmptyState
                hasChat={!!activeChatId}
                onPick={handleStarter}
              />
            ) : (
              messages.map((m) => (
                <MessageBubble
                  key={m._id}
                  message={m}
                  deleting={deletingId === m._id}
                  onDelete={(id) => setConfirmTarget({ kind: "post", id })}
                />
              ))
            )}

            {loading && (
              <PendingReply prompt={pendingPrompt} withImage={generateImage} />
            )}
          </div>
        </div>

        {/* Error */}
        {error && (
          <div
            role="alert"
            className="mx-auto mt-3 flex w-[calc(100%-2rem)] max-w-3xl items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          >
            <span className="flex-1">{error}</span>
            <button
              onClick={() => setError("")}
              aria-label="Dismiss error"
              className="mt-0.5 shrink-0 rounded p-0.5 text-red-500 transition hover:bg-red-100"
            >
              <X size={16} />
            </button>
          </div>
        )}

        {/* Composer */}
        <div className="border-t border-slate-100 bg-white px-3 pb-3 pt-3 sm:px-6">
          <div className="mx-auto max-w-3xl">
            <div className="rounded-2xl border border-slate-300 bg-white transition focus-within:border-red-400 focus-within:ring-4 focus-within:ring-red-100">
              <textarea
                ref={textareaRef}
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                onKeyDown={handleKeyDown}
                rows={1}
                aria-label="Post prompt"
                data-gramm="false"
                data-gramm_editor="false"
                data-enable-grammarly="false"
                placeholder={
                  activeChatId
                    ? "Ask for changes: shorter, bolder, add a hashtag..."
                    : "Describe the post you want to create..."
                }
                className="block max-h-40 min-h-[60px] w-full resize-none bg-transparent px-4 pt-4 text-sm leading-6 text-slate-900 outline-none placeholder:text-slate-400"
              />

              <div className="flex flex-wrap items-center justify-between gap-2 px-3 pb-3 pt-1">
                <div className="flex flex-wrap items-center gap-2">
                  <ToneSelect value={tone} onChange={setTone} />

                  <button
                    type="button"
                    onClick={() => setGenerateImage((v) => !v)}
                    aria-pressed={generateImage}
                    className={`flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-red-500 ${
                      generateImage
                        ? "border-red-200 bg-red-50 text-red-700"
                        : "border-slate-200 text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    {generateImage ? <Check size={14} /> : <ImageIcon size={14} />}
                    Add image
                  </button>
                </div>

                <button
                  onClick={() => void handleGenerate()}
                  disabled={!prompt.trim() || loading}
                  className="flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-700 active:scale-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400 disabled:active:scale-100"
                >
                  {loading ? (
                    <>
                      <Loader2 size={15} className="animate-spin" />
                      Generating
                    </>
                  ) : (
                    <>
                      {activeChatId ? "Refine" : "Generate"}
                      <ArrowUp size={16} />
                    </>
                  )}
                </button>
              </div>
            </div>

            <div className="mt-2 flex items-center justify-between px-1 text-xs text-slate-400">
              <span>AI can make mistakes. Check before publishing.</span>
              <span className="hidden lg:block">
                Enter to send, Shift + Enter for a new line
              </span>
            </div>
          </div>
        </div>
      </main>

      {confirmTarget && (
        <ConfirmDialog
          title={
            confirmTarget.kind === "chat" ? "Delete this chat?" : "Delete this post?"
          }
          description={
            confirmTarget.kind === "chat"
              ? "The chat and all its posts will be permanently deleted. This can't be undone."
              : "This generated post will be permanently deleted. This can't be undone."
          }
          busy={deleteBusy}
          onConfirm={() => void confirmDelete()}
          onCancel={() => setConfirmTarget(null)}
        />
      )}
    </div>
  );
};

/* Confirm dialog (replaces window.confirm) */

const ConfirmDialog = ({
  title,
  description,
  busy,
  onConfirm,
  onCancel,
}: {
  title: string;
  description: string;
  busy: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) => {
  const cancelRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    cancelRef.current?.focus();
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !busy) onCancel();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [busy, onCancel]);

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-title"
    >
      <button
        aria-label="Close dialog"
        tabIndex={-1}
        onClick={() => !busy && onCancel()}
        className="absolute inset-0 bg-slate-900/40"
      />

      <div className="relative w-full max-w-sm rounded-2xl bg-white p-5 shadow-xl">
        <div className="flex size-10 items-center justify-center rounded-full bg-red-50 text-red-600">
          <Trash2 size={18} />
        </div>
        <h2 id="confirm-title" className="mt-4 text-base font-semibold text-slate-900">
          {title}
        </h2>
        <p className="mt-1.5 text-sm leading-6 text-slate-500">{description}</p>

        <div className="mt-5 flex justify-end gap-2">
          <button
            ref={cancelRef}
            onClick={onCancel}
            disabled={busy}
            className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-slate-400 disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            disabled={busy}
            className="flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600 disabled:opacity-60"
          >
            {busy && <Loader2 size={15} className="animate-spin" />}
            {busy ? "Deleting" : "Delete"}
          </button>
        </div>
      </div>
    </div>
  );
};

/* Sidebar (shared by desktop + mobile drawer) */

const Sidebar = ({
  chats,
  loading,
  activeChatId,
  onSelect,
  onNew,
  onDelete,
  deletingChatId,
  hasMore,
  loadingMore,
  onLoadMore,
  onClose,
}: {
  chats: Chat[];
  loading: boolean;
  activeChatId: string | null;
  onSelect: (chat: Chat) => void;
  onNew: () => void;
  onDelete: (chatId: string) => void;
  deletingChatId: string | null;
  hasMore: boolean;
  loadingMore: boolean;
  onLoadMore: () => void;
  onClose?: () => void;
}) => {
  const navRef = useRef<HTMLElement>(null);
  const sentinelRef = useRef<HTMLDivElement>(null);

  // Load the next page when the bottom of the list scrolls into view
  useEffect(() => {
    const node = sentinelRef.current;
    if (!node || !hasMore || loadingMore) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) onLoadMore();
      },
      { root: navRef.current, rootMargin: "120px" }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [hasMore, loadingMore, onLoadMore, chats.length]);

  return (
  <>
    <div className="flex items-center justify-between gap-2 p-4 pb-3">
      <div className="flex items-center gap-2.5">
        <div className="flex size-9 items-center justify-center rounded-xl bg-red-600 text-white">
          <Sparkles size={18} />
        </div>
        <span className="text-sm font-semibold text-slate-900">AI Studio</span>
      </div>
      {onClose && (
        <button
          onClick={onClose}
          aria-label="Close history"
          className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100"
        >
          <PanelLeftClose size={18} />
        </button>
      )}
    </div>

    <div className="px-4 pb-3">
      <button
        onClick={onNew}
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-red-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
      >
        <Plus size={16} />
        New post
      </button>
    </div>

    <div className="px-5 pb-2 pt-2 text-xs font-medium text-slate-500">
      History
    </div>

    <nav ref={navRef} className="flex-1 space-y-0.5 overflow-y-auto px-2 pb-3">
      {loading ? (
        <div className="space-y-2 px-2 pt-1">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="h-11 animate-pulse rounded-lg bg-slate-100" />
          ))}
        </div>
      ) : chats.length === 0 ? (
        <p className="px-3 py-8 text-center text-xs leading-5 text-slate-400">
          Your posts will show up here after you generate your first one.
        </p>
      ) : (
        chats.map((chat) => {
          const isActive = activeChatId === chat._id;
          const isDeleting = deletingChatId === chat._id;
          return (
            <div key={chat._id} className="group relative">
            <button
              onClick={() => onSelect(chat)}
              aria-current={isActive ? "true" : undefined}
              className={`relative flex w-full flex-col rounded-lg py-2.5 pl-3 pr-10 text-left outline-none transition focus-visible:ring-2 focus-visible:ring-red-400 ${
                isActive ? "bg-red-50" : "hover:bg-slate-50"
              }`}
            >
              {isActive && (
                <span className="absolute left-0 top-2.5 h-[calc(100%-1.25rem)] w-0.5 rounded-full bg-red-600" />
              )}
              <span
                className={`truncate text-sm ${
                  isActive
                    ? "font-semibold text-red-700"
                    : "font-medium text-slate-700"
                }`}
              >
                {chat.title}
              </span>
              <span className="mt-0.5 text-xs text-slate-400">
                {formatDay(chat.updatedAt)}
              </span>
            </button>

            <button
              onClick={() => onDelete(chat._id)}
              disabled={isDeleting}
              aria-label={`Delete chat: ${chat.title}`}
              className={`absolute right-1.5 top-1/2 -translate-y-1/2 rounded-md p-1.5 text-slate-400 transition hover:bg-red-100 hover:text-red-600 focus-visible:opacity-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-red-500 ${
                isDeleting
                  ? "opacity-100"
                  : "md:opacity-0 md:group-hover:opacity-100"
              }`}
            >
              {isDeleting ? (
                <Loader2 size={15} className="animate-spin" />
              ) : (
                <Trash2 size={15} />
              )}
            </button>
            </div>
          );
        })
      )}

      {hasMore && (
        <div ref={sentinelRef} className="flex h-10 items-center justify-center">
          {loadingMore && (
            <Loader2 size={16} className="animate-spin text-slate-400" />
          )}
        </div>
      )}
    </nav>
  </>
  );
};

/* Empty state */

const EmptyState = ({
  hasChat,
  onPick,
}: {
  hasChat: boolean;
  onPick: (text: string) => void;
}) => (
  <div className="my-auto py-6">
    <h2 className="text-2xl font-semibold tracking-tight text-slate-900">
      {hasChat ? "What should we change?" : "What are we posting today?"}
    </h2>
    <p className="mt-2 max-w-md text-sm leading-6 text-slate-500">
      {hasChat
        ? "Ask for a rewrite, a different tone, or a new angle on this post."
        : "Describe your idea in a sentence. Pick a tone and we'll write the post, with an image if you want one."}
    </p>

    {!hasChat && (
      <ul className="mt-6 grid gap-2 sm:grid-cols-2">
        {STARTERS.map((s) => (
          <li key={s}>
            <button
              onClick={() => onPick(s)}
              className="h-full w-full rounded-xl border border-slate-200 bg-white p-4 text-left text-sm leading-5 text-slate-700 transition hover:border-red-300 hover:bg-red-50/40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-red-500"
            >
              {s}
            </button>
          </li>
        ))}
      </ul>
    )}
  </div>
);

/* Messages */

const MessageBubble = ({
  message,
  deleting,
  onDelete,
}: {
  message: Message;
  deleting: boolean;
  onDelete: (id: string) => void;
}) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(
        message.content
          .replace(/\*\*(.+?)\*\*/g, "$1")
          .replace(/^#{1,6}\s+/gm, "")
          .replace(/^\s*\*\s+/gm, "- ")
      );
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      /* clipboard unavailable */
    }
  };

  return (
    <div className="space-y-4">
      <UserPrompt text={message.prompt} time={formatTime(message.createdAt)} />

      <div className="flex items-start gap-3">
        <AIAvatar />

        <div className="min-w-0 flex-1">
          <div className="mb-1.5 flex items-center gap-2 text-xs text-slate-500">
            <span className="font-semibold text-slate-800">AI Assistant</span>
            <span className="rounded-full bg-slate-200/70 px-2 py-0.5 capitalize">
              {message.tone}
            </span>
            <span>{formatTime(message.createdAt)}</span>
          </div>

          <div className="rounded-2xl rounded-tl-md border border-slate-200 bg-white p-4">
            <RichText text={message.content} />

            {message.mediaUrl && (
              <a
                href={message.mediaUrl}
                target="_blank"
                rel="noreferrer"
                title="Open full size"
                className="mt-4 block w-fit max-w-full overflow-hidden rounded-xl border border-slate-200"
              >
                <img
                  src={message.mediaUrl}
                  alt="AI generated content"
                  className="max-h-[260px] w-auto max-w-full object-contain"
                  loading="lazy"
                />
              </a>
            )}

            <div className="mt-4 flex items-center gap-2 border-t border-slate-100 pt-3">
              <button
                onClick={() => void handleCopy()}
                className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-600 transition hover:bg-slate-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-red-500"
              >
                {copied ? (
                  <>
                    <Check size={14} className="text-emerald-600" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy size={14} />
                    Copy text
                  </>
                )}
              </button>

              <button
                onClick={() => void onDelete(message._id)}
                disabled={deleting}
                aria-label="Delete post"
                className="ml-auto flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-500 transition hover:bg-red-50 hover:text-red-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-red-500 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {deleting ? (
                  <Loader2 size={14} className="animate-spin" />
                ) : (
                  <Trash2 size={14} />
                )}
                {deleting ? "Deleting" : "Delete"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const UserPrompt = ({ text, time }: { text: string; time?: string }) => (
  <div className="flex justify-end">
    <div className="max-w-[90%] sm:max-w-[80%]">
      {time && (
        <div className="mb-1 text-right text-xs text-slate-400">{time}</div>
      )}
      <div className="rounded-2xl rounded-br-md bg-slate-100 px-4 py-2.5 text-sm leading-6 text-slate-900">
        {text}
      </div>
    </div>
  </div>
);

const AIAvatar = () => (
  <div className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-red-600 text-white">
    <Sparkles size={16} />
  </div>
);

const PendingReply = ({
  prompt,
  withImage,
}: {
  prompt: string;
  withImage: boolean;
}) => (
  <div className="space-y-4" role="status" aria-live="polite">
    {prompt && <UserPrompt text={prompt} />}
    <div className="flex items-start gap-3">
      <AIAvatar />
      <div className="flex-1 rounded-2xl rounded-tl-md border border-slate-200 bg-white p-4 sm:p-5">
        <p className="text-sm font-medium text-slate-700">
          {withImage ? "Writing your post and making an image" : "Writing your post"}
        </p>
        <div className="mt-3 space-y-2">
          <div className="h-3 w-full animate-pulse rounded bg-slate-100" />
          <div className="h-3 w-11/12 animate-pulse rounded bg-slate-100" />
          <div className="h-3 w-2/3 animate-pulse rounded bg-slate-100" />
        </div>
      </div>
    </div>
  </div>
);

const MessageSkeleton = () => (
  <div className="space-y-6" role="status" aria-label="Loading conversation">
    <div className="ml-auto h-11 w-2/5 animate-pulse rounded-2xl bg-slate-200/70" />
    <div className="flex gap-3">
      <div className="size-8 shrink-0 animate-pulse rounded-xl bg-slate-200/70" />
      <div className="h-32 flex-1 animate-pulse rounded-2xl bg-slate-200/70" />
    </div>
  </div>
);

/* Lightweight markdown: **bold**, *italic*, headings, bullet/numbered lists */

const inline = (text: string): ReactNode[] =>
  text.split(/(\*\*[^*]+\*\*|\*[^*\s][^*]*\*)/g).map((part, i) => {
    if (part.length > 4 && part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong key={i} className="font-semibold text-slate-900">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.length > 2 && part.startsWith("*") && part.endsWith("*")) {
      return <em key={i}>{part.slice(1, -1)}</em>;
    }
    return part;
  });

const RichText = ({ text }: { text: string }) => {
  const blocks = text.split(/\n{2,}/).filter((b) => b.trim());

  return (
    <div className="space-y-4 text-sm leading-6 text-slate-800">
      {blocks.map((block, bi) => {
        const nodes: ReactNode[] = [];
        const list = { ordered: false, items: [] as string[] };

        const flushList = (key: string) => {
          if (!list.items.length) return;
          const Tag = list.ordered ? "ol" : "ul";
          nodes.push(
            <Tag
              key={key}
              className={`space-y-1 pl-5 marker:text-slate-400 ${
                list.ordered ? "list-decimal" : "list-disc"
              }`}
            >
              {list.items.map((it, i) => (
                <li key={i}>{inline(it)}</li>
              ))}
            </Tag>
          );
          list.items = [];
        };

        block.split("\n").forEach((raw, li) => {
          const line = raw.trim();
          if (!line) return;
          const key = `${bi}-${li}`;

          const item = line.match(/^([-*\u2022]|\d+[.)])\s+(.*)$/);
          if (item) {
            const ordered = /\d/.test(item[1]);
            if (list.items.length && list.ordered !== ordered) flushList(`l${key}`);
            list.ordered = ordered;
            list.items.push(item[2]);
            return;
          }

          flushList(`l${key}`);

          const heading = line.match(/^(?:#{1,6}\s+(.+)|\*\*([^*]+)\*\*:?)$/);
          if (heading) {
            nodes.push(
              <p key={key} className="font-semibold text-slate-900">
                {inline(heading[1] ?? heading[2])}
              </p>
            );
            return;
          }

          nodes.push(
            <p key={key} className="whitespace-pre-wrap">
              {inline(line)}
            </p>
          );
        });

        flushList(`end${bi}`);
        return (
          <div key={bi} className="space-y-1.5">
            {nodes}
          </div>
        );
      })}
    </div>
  );
};

/* Tone selector */

const ToneSelect = ({
  value,
  onChange,
}: {
  value: string;
  onChange: (v: string) => void;
}) => (
  <label className="relative flex items-center">
    <span className="sr-only">Tone</span>
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="cursor-pointer appearance-none rounded-lg border border-slate-200 bg-white py-1.5 pl-3 pr-8 text-xs font-medium capitalize text-slate-700 outline-none transition hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-red-500"
    >
      {TONES.map((t) => (
        <option key={t} value={t}>
          {t}
        </option>
      ))}
    </select>

    <svg
      className="pointer-events-none absolute right-2.5 size-3 text-slate-400"
      viewBox="0 0 20 20"
      fill="currentColor"
      aria-hidden="true"
    >
      <path
        fillRule="evenodd"
        d="M5.23 7.21a.75.75 0 011.06.02L10 11.06l3.71-3.83a.75.75 0 111.08 1.04l-4.25 4.39a.75.75 0 01-1.08 0L5.21 8.27a.75.75 0 01.02-1.06z"
        clipRule="evenodd"
      />
    </svg>
  </label>
);

export default AIComposer;