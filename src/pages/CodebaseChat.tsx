import { FormEvent, useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { LoaderCircle, Send } from "lucide-react";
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
    <div className="mx-auto flex h-screen max-w-5xl flex-col p-6">
      <div>
        <BackLink to={`/repositories/${id}`} label="Back to repository" />
        <h1 className="text-2xl font-semibold">Codebase chat</h1>
      </div>
      {error && <div className="mt-4"><ErrorState message={error} /></div>}
      <div aria-busy={isProcessing} className="mt-6 flex-1 space-y-4 overflow-y-auto rounded-xl border border-slate-800 bg-panel p-5">
        {messages.length === 0 && <p className="text-sm text-slate-500">Ask about implementation, execution flows, classes, or interactions.</p>}
        {messages.map((item, index) => (
          <div key={index} className={`max-w-3xl rounded-xl px-4 py-3 ${item.role === "user" ? "ml-auto bg-cyan-500/10 text-cyan-100" : "bg-slate-900 text-slate-200"}`}>
            <p className="whitespace-pre-wrap text-sm">{item.content}</p>
            {!!item.citations?.length && <div className="mt-3 border-t border-slate-800 pt-3 text-xs text-cyan-300">{item.citations.map((c, i) => <span key={i} className="mr-3">{c.file_path}:{c.start_line}-{c.end_line}</span>)}</div>}
          </div>
        ))}
        {isProcessing && (
          <div role="status" aria-live="polite" className="flex w-fit items-center gap-2 rounded-xl bg-slate-900 px-4 py-3 text-sm text-slate-400">
            <LoaderCircle className="h-4 w-4 animate-spin text-cyan-400" aria-hidden="true" />
            RepoMind is searching the code and generating a response...
          </div>
        )}
      </div>
      <form onSubmit={send} className="mt-4 flex gap-3">
        <input className="min-w-0 flex-1 rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 outline-none focus:border-cyan-500" placeholder="Ask about this repository..." value={message} onChange={(e) => setMessage(e.target.value)} />
        <button disabled={isProcessing || !message.trim()} aria-label={isProcessing ? "Waiting for response" : "Send message"} className="rounded-lg bg-cyan-500 px-4 text-cyan-950 disabled:cursor-not-allowed disabled:opacity-50">
          {isProcessing ? <LoaderCircle className="h-5 w-5 animate-spin" /> : <Send className="h-5 w-5" />}
        </button>
      </form>
    </div>
  );
}
