import React, { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { MessageCircle, Send, UserRound } from "lucide-react";
import { useAuth } from "../../hooks/useAuth";
import Spinner from "../../components/ui/Spinner";
import { getMessages, sendMessage } from "../../services/messageService";
import { PortalMessage } from "../../types/message.types";
import { useNotifications } from "../../contexts/NotificationContext";

const conversationKey = (message: Pick<PortalMessage, "jobId" | "applicationId">) => message.applicationId ?? message.jobId;

export const Messages: React.FC = () => {
  const { user } = useAuth();
  const { showError } = useNotifications();
  const [searchParams] = useSearchParams();
  const requestedJobId = searchParams.get("jobId") ?? "";
  const requestedApplicationId = searchParams.get("applicationId") ?? undefined;
  const requestedSpocName = searchParams.get("spoc") ?? "Hiring SPOC";
  const requestedCompanyName = searchParams.get("company") ?? "Employer";
  const requestedKey = requestedApplicationId ?? requestedJobId;
  const [messages, setMessages] = useState<PortalMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeKey, setActiveKey] = useState(requestedKey);
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);

  const loadMessages = async () => {
    setLoading(true);
    try { setMessages(await getMessages()); }
    catch { showError("Unable to load messages"); }
    finally { setLoading(false); }
  };

  useEffect(() => { loadMessages(); }, []);
  useEffect(() => { if (requestedKey) setActiveKey(requestedKey); }, [requestedKey]);

  const conversations = useMemo(() => {
    const grouped = new Map<string, PortalMessage>();
    messages.forEach((message) => grouped.set(conversationKey(message), message));
    return Array.from(grouped.entries()).map(([key, latest]) => ({ key, latest })).reverse();
  }, [messages]);

  useEffect(() => {
    if (!activeKey && conversations[0]) setActiveKey(conversations[0].key);
  }, [activeKey, conversations]);

  const activeMessages = messages.filter((message) => conversationKey(message) === activeKey);
  const context = activeMessages[0] ?? (requestedJobId ? { jobId: requestedJobId, applicationId: requestedApplicationId, jobTitle: "Vacancy enquiry", spocName: requestedSpocName, employerName: requestedCompanyName } : null);
  const isEmployee = user?.role === "employee";

  const handleSend = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!context || !draft.trim()) return;
    setSending(true);
    try {
      const message = await sendMessage({ jobId: context.jobId, applicationId: context.applicationId, body: draft });
      setMessages((current) => [...current, message]);
      setActiveKey(conversationKey(message));
      setDraft("");
    } catch (error: any) {
      showError(error.response?.data?.message ?? "Unable to send message");
    } finally { setSending(false); }
  };

  if (loading) return <Spinner size="lg" className="h-[65vh]" />;

  return (
    <div className="mx-auto flex h-[calc(100vh-9rem)] max-w-6xl flex-col overflow-hidden rounded-2xl border border-border bg-surface lg:flex-row">
      <aside className="flex w-full shrink-0 flex-col border-b border-border lg:w-80 lg:border-b-0 lg:border-r">
        <div className="border-b border-border p-5"><p className="text-[10px] font-black uppercase tracking-[0.14em] text-primary">Conversations</p><h1 className="mt-1 text-lg font-black text-text-primary">Messages</h1></div>
        <div className="min-h-0 flex-1 overflow-y-auto p-2">
          {conversations.length ? conversations.map(({ key, latest }) => <button key={key} type="button" onClick={() => setActiveKey(key)} className={`w-full rounded-xl p-3 text-left transition ${activeKey === key ? "bg-primary/10" : "hover:bg-elevated"}`}><p className="truncate text-xs font-bold text-text-primary">{isEmployee ? latest.spocName : latest.employeeName}</p><p className="mt-0.5 truncate text-[11px] text-text-secondary">{isEmployee ? latest.employerName : latest.jobTitle}</p><p className="mt-1 truncate text-[11px] text-text-muted">{latest.body}</p></button>) : <p className="px-3 py-6 text-xs leading-5 text-text-muted">No messages yet.</p>}
        </div>
      </aside>

      <section className="flex min-h-0 flex-1 flex-col">
        {context ? <>
          <header className="flex items-center gap-3 border-b border-border p-4"><span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 text-primary"><UserRound className="h-4 w-4" /></span><div className="min-w-0"><p className="truncate text-sm font-bold text-text-primary">{isEmployee ? context.spocName : (activeMessages[0]?.employeeName ?? "Candidate")}</p><p className="truncate text-[11px] text-text-muted">{isEmployee ? `${context.employerName} · ${context.jobTitle}` : context.jobTitle}</p></div></header>
          <div className="min-h-0 flex-1 space-y-3 overflow-y-auto p-4">
            {activeMessages.length ? activeMessages.map((message) => { const isMine = message.senderId === user?.id; return <div key={message.id} className={`flex ${isMine ? "justify-end" : "justify-start"}`}><div className={`max-w-[80%] rounded-2xl px-3.5 py-2.5 text-xs leading-5 ${isMine ? "bg-primary text-white" : "bg-elevated text-text-secondary"}`}><p>{message.body}</p><time className={`mt-1 block text-[10px] ${isMine ? "text-white/60" : "text-text-muted"}`}>{new Intl.DateTimeFormat("en-IN", { hour: "numeric", minute: "2-digit" }).format(new Date(message.createdAt))}</time></div></div>; }) : <div className="flex h-full flex-col items-center justify-center text-center"><MessageCircle className="h-8 w-8 text-text-muted" /><p className="mt-3 text-sm font-bold text-text-secondary">Start the conversation</p><p className="mt-1 text-xs text-text-muted">Ask a clear question about this vacancy.</p></div>}
          </div>
          <form onSubmit={handleSend} className="flex gap-2 border-t border-border p-3"><label className="sr-only" htmlFor="message-body">Message</label><textarea id="message-body" value={draft} onChange={(event) => setDraft(event.target.value)} placeholder="Write a message…" rows={1} className="min-h-10 flex-1 resize-none rounded-xl border border-border bg-elevated px-3 py-2 text-sm text-text-primary outline-none focus:border-primary" /><button type="submit" disabled={sending || !draft.trim()} className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-white transition hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-50 focus-ring" aria-label="Send message"><Send className="h-4 w-4" /></button></form>
        </> : <div className="flex flex-1 flex-col items-center justify-center p-8 text-center"><MessageCircle className="h-9 w-9 text-text-muted" /><h2 className="mt-3 text-sm font-bold text-text-primary">Choose a conversation</h2><p className="mt-1 max-w-xs text-xs leading-5 text-text-muted">{isEmployee ? "Open a vacancy and use Ask employer to send your first question." : "Shortlist a candidate, then use Message from the applications inbox."}</p>{isEmployee && <Link to="/employee/browse-jobs" className="mt-4 text-xs font-black text-primary hover:underline">Find jobs</Link>}</div>}
      </section>
    </div>
  );
};

export default Messages;
