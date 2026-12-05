import { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import ReactMarkdown from "react-markdown";

import {
  BrainCircuit,
  ArrowUp,
  Square,
  FileText,
  Copy,
  Check,
  LoaderCircle,
  Sparkles,
  RotateCcw,
  AlertCircle,
  ArrowUpRight,
} from "lucide-react";

import { streamMessage, getChatHistory, clearChatHistory } from "../services/api";
import type { Document, Message } from "../types";

interface Props {
  document: Document | null;
  onSourceClick: (page: number) => void;
}

const suggestedQuestions = [
  "Summarize this document",
  "What are the key points?",
  "Explain this document in simple terms",
];

// Decode only complete JSON string characters from an answer-first response.
// If the model emits another field first, wait for the final event.
function readAnswerPreview(raw: string): string {
  const start = /^\s*\{\s*"answer"\s*:\s*"/.exec(raw);
  if (!start) return "";

  const tail = raw.slice(start[0].length);
  const complete = /^(?:[^"\\\x00-\x1f]|\\(?:["\\/bfnrt]|u[0-9a-fA-F]{4}))*/.exec(tail);
  try {
    const text: string = JSON.parse('"' + (complete?.[0] ?? "") + '"');
    // Avoid displaying half of a Unicode surrogate pair.
    return text.replace(/[\uD800-\uDBFF]$/, "");
  } catch {
    return "";
  }
}

export default function IntelligencePanel({
  document,
  onSourceClick,
}: Props) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [question, setQuestion] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const [status, setStatus] = useState("");
  const [preview, setPreview] = useState("");
  const controllerRef = useRef<AbortController | null>(null);
  const [historyLoading, setHistoryLoading] = useState(true);
  const [clearing, setClearing] = useState(false);

  useEffect(() => {
    return () => {
      const controller = controllerRef.current;
      controllerRef.current = null;
      controller?.abort();
    };
  }, []);

  const documentId = document?.document_id;

  useEffect(() => {
    let cancelled = false;
    setHistoryLoading(true);
    setMessages([]);
    setError("");

    async function loadHistory() {
      try {
        if (!documentId || documentId === "sample_document") return;
        const response = await getChatHistory(documentId);
        if (!cancelled) setMessages(response.messages);
      } catch (err) {
        if (!cancelled) setError(err instanceof Error ? err.message : "Unable to load chat history.");
      } finally {
        if (!cancelled) setHistoryLoading(false);
      }
    }

    void loadHistory();
    return () => { cancelled = true; };
  }, [documentId]);

  const bottomRef = useRef<HTMLDivElement>(null);

  // Automatically scroll to the latest message

  useEffect(() => {
    bottomRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages, loading, error, status, preview]);

  // Send question to RAG backend

  async function handleSend(text: string) {
    const cleanQuestion = text.trim();
    if (!cleanQuestion || !document || controllerRef.current || historyLoading || clearing) return;

    const controller = new AbortController();
    controllerRef.current = controller;
    let raw = "";
    let finalized = false;

    setMessages(previous => [...previous, {
      id: crypto.randomUUID(), role: "user", content: cleanQuestion,
    }]);
    setQuestion("");
    setLoading(true);
    setError("");
    setPreview("");
    setStatus("Connecting to AI...");

    try {
      await streamMessage(document.document_id, cleanQuestion, event => {
        if (controllerRef.current !== controller || controller.signal.aborted || finalized) return;

        if (event.type === "status") {
          setStatus(event.message);
        } else if (event.type === "delta") {
          raw += event.content;
          setPreview(readAnswerPreview(raw));
        } else if (event.type === "final") {
          finalized = true;
          setMessages(previous => [...previous, {
            id: crypto.randomUUID(), role: "assistant",
            content: event.answer, sources: event.sources,
          }]);
          setPreview("");
          setStatus("Answer received.");
        }
      }, controller.signal);
    } catch (err) {
      if (controllerRef.current !== controller) return;
      if (!finalized) {
        setError(controller.signal.aborted
          ? "Generation stopped on this device."
          : err instanceof Error ? err.message : "Failed to generate answer.");
      }
    } finally {
      if (controllerRef.current === controller) {
        controllerRef.current = null;
        setLoading(false);
        setPreview("");
        setStatus("");
      }
    }
  }

  function stopGeneration() {
    controllerRef.current?.abort();
  }

  // Copy AI response

  async function handleCopy(message: Message) {
    try {
      await navigator.clipboard.writeText(
        message.content
      );

      setCopiedId(message.id);

      setTimeout(() => {
        setCopiedId(null);
      }, 2000);

    } catch {
      setError("Unable to copy response.");
    }
  }

  // Clear conversation

  async function clearChat() {
    if (!document || loading || controllerRef.current || historyLoading || clearing) return;
    if (!window.confirm("Are you sure you want to clear this conversation?")) return;
    setClearing(true);
    setError("");
    try {
      await clearChatHistory(document.document_id);
      setMessages([]);
      setQuestion("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to clear chat history.");
    } finally {
      setClearing(false);
    }
  }

  return (
    <section className="w-[380px] shrink-0 min-h-0
      border-l border-line bg-surface flex flex-col">

      {/* Panel header */}

      <div className="h-16 shrink-0 border-b
        border-line px-5 flex items-center
        justify-between">

        <div>
          <p className="text-[10px] tracking-[0.2em]
            font-mono text-muted">
            03 / INTELLIGENCE
          </p>

          <h2 className="text-sm mt-1 font-medium">
            AI Research Assistant
          </h2>
        </div>

        <button
          onClick={clearChat}
          disabled={!document || loading || historyLoading || clearing}
          title="Clear conversation"
          aria-label="Clear conversation"
          className="p-2 rounded-lg border border-line
          text-muted hover:text-accent transition-colors"
        >
          <RotateCcw size={16} />
        </button>

      </div>

      {/* Active document context */}

      {document && (
        <div className="px-4 py-3 border-b border-line
          flex items-center gap-2 shrink-0">

          <FileText size={15}
            className="text-accent shrink-0" />

          <span className="text-xs text-muted truncate">
            {document.filename}
          </span>

          <span className="ml-auto text-[9px]
            font-mono text-accent shrink-0">
            CONTEXT ACTIVE
          </span>

        </div>
      )}

      {/* Chat messages */}

      <div className="flex-1 min-h-0 overflow-y-auto
        px-4 py-5 space-y-6">

        {/* Empty state */}

        {historyLoading && (
          <div role="status" className="flex items-center gap-2 text-xs text-muted">
            <LoaderCircle size={16} className="animate-spin text-accent" />
            Loading saved conversation...
          </div>
        )}
        {clearing && <p role="status" className="text-xs text-muted">Clearing conversation...</p>}
        {!historyLoading && messages.length === 0 && (
          <div className="min-h-full flex flex-col
            items-center justify-center text-center py-8">

            <div className="relative w-24 h-24
              flex items-center justify-center">

              <motion.div
                animate={{ rotate: 360 }}
                transition={{
                  duration: 20,
                  repeat: Infinity,
                  ease: "linear",
                }}
                className="absolute inset-0 rounded-full
                border border-dashed border-accent/30"
              />

              <div className="w-18 h-18 rounded-full
                border border-accent/20 bg-accent/5
                flex items-center justify-center">

                <BrainCircuit
                  size={34}
                  className="text-accent"
                />

              </div>
            </div>

            <h2 className="font-display text-xl mt-6">
              Knowledge awaits.
            </h2>

            <p className="text-sm text-muted mt-3
              leading-relaxed max-w-[260px]">

              {document
                ? "Explore, understand and extract insights from your document."
                : "Select a document to start your research."}

            </p>

            {/* Suggested questions */}

            {document && (
              <div className="w-full mt-8 space-y-2">

                <p className="text-[10px] text-muted
                  font-mono tracking-widest mb-3">
                  SUGGESTED QUERIES
                </p>

                {suggestedQuestions.map((text) => (
                  <button
                    key={text}
                    onClick={() => handleSend(text)}
                    disabled={loading || historyLoading || clearing}
                    className="w-full flex items-center
                    gap-3 p-3 border border-line
                    rounded-lg text-left text-xs
                    text-muted hover:text-accent
                    hover:border-accent/30
                    hover:bg-accent/5 transition-all"
                  >
                    <Sparkles size={14}
                      className="shrink-0" />

                    {text}
                  </button>
                ))}

              </div>
            )}

          </div>
        )}

        {/* Render messages */}

        {messages.map((message) => (
          <motion.div
            key={message.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
          >

            {message.role === "user" ? (

              <div className="flex justify-end">
                <div className="max-w-[90%]
                  bg-accent/10 border border-accent/15
                  rounded-2xl rounded-br-sm px-4 py-3
                  text-sm leading-relaxed
                  break-words">

                  {message.content}

                </div>
              </div>

            ) : (

              <div className="flex items-start gap-3">

                <div className="w-8 h-8 shrink-0
                  rounded-lg bg-accent/10
                  flex items-center justify-center">

                  <BrainCircuit
                    size={18}
                    className="text-accent"
                  />

                </div>

                <div className="flex-1 min-w-0">

                  <p className="text-[10px] font-mono
                    text-accent tracking-wider mb-2">
                    DOCUMIND AI
                  </p>

                  {/* Markdown response */}

                  <div className="ai-response text-sm
                    leading-relaxed break-words">

                    <ReactMarkdown>
                      {message.content}
                    </ReactMarkdown>

                  </div>

                  {/* Source citations */}

                  {!!message.sources?.length && (
                    <div className="mt-4 space-y-2">

                      <p className="text-[9px]
                        font-mono text-muted
                        tracking-widest">
                        RETRIEVED SOURCES
                      </p>

                     {message.sources.map((source, i) => (
  <button
    key={i}
    type="button"
    disabled={
      !document ||
      document.document_id === "sample_document"
    }
    onClick={() => onSourceClick(source.page)}
    title={`Navigate to page ${source.page}`}
    className="group w-full flex items-center
    gap-2 p-2.5 rounded-lg border border-line
    bg-canvas hover:border-accent/50
    hover:bg-accent/5 transition-all text-left"
  >
    <FileText
      size={14}
      className="text-accent shrink-0"
    />

    <span className="text-xs text-muted truncate
      group-hover:text-foreground">
      {source.filename}
    </span>

    <span className="ml-auto text-[10px]
      text-accent shrink-0">
      P. {source.page}
    </span>

    <ArrowUpRight
      size={14}
      className="text-muted shrink-0
      group-hover:text-accent"
    />

  </button>
))}

                    </div>
                  )}

                  {/* Message actions */}

                  <button
                    onClick={() => handleCopy(message)}
                    title="Copy response"
                    className="mt-3 p-1.5 text-muted
                    hover:text-accent transition-colors"
                  >

                    {copiedId === message.id ? (
                      <Check size={15}
                        className="text-accent" />
                    ) : (
                      <Copy size={15} />
                    )}

                  </button>

                </div>
              </div>
            )}

          </motion.div>
        ))}

        {/* Live streaming preview */}
        {loading && (
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 shrink-0 rounded-lg bg-accent/10 flex items-center justify-center">
              <LoaderCircle size={18} className="text-accent animate-spin" />
            </div>
            <div className="flex-1 min-w-0">
              <p role="status" className="text-xs text-accent">{status}</p>
              {preview && (
                <>
                  <div className="mt-3 text-sm leading-relaxed whitespace-pre-wrap break-words">{preview} ▍</div>
                  <p className="text-[10px] text-muted mt-2">Provisional answer · citations pending</p>
                </>
              )}
            </div>
          </div>
        )}

        {/* Error message */}

        {error && (
          <div role="alert"
            className="flex items-center gap-2
            bg-red-500/10 text-red-400 p-3
            rounded-lg text-xs">

            <AlertCircle size={16}
              className="shrink-0" />

            {error}

          </div>
        )}

        <div ref={bottomRef} />

      </div>

      {/* Chat input */}

      <div className="p-4 border-t border-line
        shrink-0">

        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend(question);
          }}
          className="bg-canvas border border-line
          rounded-xl p-3 focus-within:border-accent/40
          transition-colors"
        >

          <textarea
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            disabled={!document || loading || historyLoading || clearing}
            maxLength={2000}
            placeholder={
              document
                ? "Ask your document anything..."
                : "Select a document first..."
            }
            rows={3}
            onKeyDown={(e) => {
              if (
                e.key === "Enter" &&
                !e.shiftKey &&
                !e.nativeEvent.isComposing
              ) {
                e.preventDefault();
                handleSend(question);
              }
            }}
            className="w-full resize-none bg-transparent
            outline-none text-sm text-foreground
            placeholder:text-muted"
          />

          <div className="flex items-center
            justify-between mt-2">

            <div className="flex items-center
              gap-2 text-[10px] text-muted">

              <BrainCircuit size={13} />

              Granite 3.3 2B

            </div>

            {loading ? (
              <button type="button" onClick={stopGeneration}
                aria-label="Stop generating" title="Stop generating"
                className="w-9 h-9 bg-accent text-canvas rounded-lg flex items-center justify-center">
                <Square size={16} />
              </button>
            ) : (
              <button type="submit" disabled={!question.trim() || !document || historyLoading || clearing}
                aria-label="Send question"
                className="w-9 h-9 bg-accent text-canvas rounded-lg flex items-center justify-center hover:brightness-110 disabled:opacity-50">
                <ArrowUp size={19} />
              </button>
            )}

          </div>

        </form>

        <p className="text-center text-[10px]
          text-muted mt-3">
          AI responses may contain inaccuracies.
        </p>

      </div>

    </section>
  );
}