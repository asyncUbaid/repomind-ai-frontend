import { FormEvent, useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { BrainCircuit, LoaderCircle, Send, Sparkles } from "lucide-react";
import ReactMarkdown from "react-markdown";
import { ErrorState } from "../components/States";
import { BackLink } from "../components/BackLink";
import { sendChat } from "../services/chat";
import type { Citation } from "../types";

interface ChatMessage { role: "user" | "assistant"; content: string; citations?: Citation[] }

export function CodebaseChat() {
  const { id } = useParams();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [message, setMessage] = useState("");
  const [conversationId, setConversationId] = useState<number>();
  const [error, setError] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => { setError(""); }, [id]);

  async function send(event: FormEvent) {
    event.preventDefault();
    if (!id || !message.trim() || isProcessing) return;
    const question = message.trim();
    setMessage("");
    setError("");
    setIsProcessing(true);
    setMessages(current => [...current, { role: "user", content: question }]);
    try {
      const response = await sendChat(Number(id), question, conversationId);
      setConversationId(response.conversation_id);
      setMessages(current => [...current, { role: "assistant", content: response.answer, citations: response.citations }]);
    } catch (err: any) {
      setError(err.response?.data?.detail || "The codebase chat request failed");
    } finally {
      setIsProcessing(false);
    }
  }

  return (
    <div className="chat-page mx-auto flex h-[calc(100dvh-58px)] max-w-5xl flex-col px-4 py-5 sm:px-6 sm:py-7 md:h-screen md:px-8">
      <div className="mb-1">
        <BackLink to={`/repositories/${id}`} label="Back to repository" />
        <div className="mt-4 flex items-center gap-3">
          <span className="brand-mark"><BrainCircuit className="h-5 w-5" /></span>
          <div>
            <h1 className="text-lg font-semibold tracking-tight">Codebase chat</h1>
            <p className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-500"><span className="status-dot" /> Grounded in your repository</p>
          </div>
        </div>
      </div>
      {error && <div className="mt-4"><ErrorState message={error} /></div>}
      <div aria-busy={isProcessing} className="chat-transcript mt-5 flex-1 space-y-5 overflow-y-auto rounded-2xl p-4 sm:p-6">
        {messages.length === 0 && (
          <div className="flex h-full min-h-72 flex-col items-center justify-center px-2 py-8 text-center">
            <span className="chat-welcome-icon mb-5"><Sparkles className="h-6 w-6" /></span>
            <p className="text-xs font-medium uppercase tracking-[0.16em] text-teal-200/80">Your codebase, in context</p>
            <h2 className="mt-3 text-xl font-semibold tracking-tight text-slate-100 sm:text-2xl">What would you like to understand?</h2>
            <p className="mt-2 max-w-md text-sm leading-6 text-slate-400">Ask a question about how things work. I’ll look through the code and point you to the relevant files.</p>
            <div className="mt-7 grid w-full max-w-2xl gap-2 sm:grid-cols-3">
              {[
                "How is the app structured?",
                "Where is authentication handled?",
                "Trace the main request flow",
              ].map((suggestion) => (
                <button key={suggestion} type="button" onClick={() => setMessage(suggestion)} className="chat-suggestion text-left">
                  <span className="mb-2 block text-teal-200"><Sparkles className="h-3.5 w-3.5" /></span>
                  {suggestion}
                </button>
              ))}
            </div>
          </div>
        )}
        {messages.map((item, index) => (
          <div key={index} className={`chat-message max-w-3xl rounded-2xl px-4 py-3.5 ${item.role === "user" ? "chat-message-user ml-auto text-slate-100" : "chat-message-assistant text-slate-200"}`}>
            {item.role === "assistant" ? (
              <div className="markdown-content text-sm">
                <ReactMarkdown>{item.content}</ReactMarkdown>
              </div>
            ) : (
              <p className="whitespace-pre-wrap text-sm leading-6">{item.content}</p>
            )}
            {!!item.citations?.length && (
              <div className="mt-4 border-t border-white/[0.07] pt-3">
                <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.13em] text-slate-500">Sources</p>
                <div className="flex flex-wrap gap-2">{item.citations.map((citation, index) => <span key={index} className="citation-chip">{citation.file_path}:{citation.start_line}-{citation.end_line}</span>)}</div>
              </div>
            )}
          </div>
        ))}
        {isProcessing && (
          <div role="status" aria-live="polite" className="chat-message-assistant flex w-fit items-center gap-2 rounded-2xl px-4 py-3 text-sm text-slate-400">
            <LoaderCircle className="h-4 w-4 animate-spin text-teal-300" aria-hidden="true" />
            RepoMind is searching the code and generating a response...
          </div>
        )}
      </div>
      <div className="chat-composer-wrap mt-4">
        <form onSubmit={send} className="chat-composer flex items-center gap-2 p-2">
          <input className="min-w-0 flex-1 bg-transparent px-3 py-2.5 text-sm text-slate-100 outline-none placeholder:text-slate-600" aria-label="Ask about this repository" placeholder="Ask anything about this codebase..." value={message} onChange={(e) => setMessage(e.target.value)} />
          <button type="submit" disabled={isProcessing || !message.trim()} aria-label={isProcessing ? "Waiting for response" : "Send message"} className="send-button">
            {isProcessing ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
          </button>
        </form>
        <p className="mt-2 text-center text-[10px] text-slate-600">AI can make mistakes. Check the cited files for context.</p>
      </div>
    </div>
  );
}
