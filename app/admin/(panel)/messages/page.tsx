import { Inbox, Mail, MailOpen, Reply, Trash2 } from "lucide-react";
import { query } from "@/lib/db";
import { requireAdmin } from "@/lib/session";
import ConfirmButton from "@/components/admin/ConfirmButton";
import PageHeader from "@/components/admin/PageHeader";
import { deleteMessage, setMessageRead } from "../../actions";

export const dynamic = "force-dynamic";

interface MessageRow {
  id: number;
  name: string;
  email: string;
  topic: string;
  message: string;
  is_read: number;
  created_at: Date;
}

export default async function MessagesPage() {
  await requireAdmin();
  let rows: MessageRow[] = [];
  let error = "";
  try {
    rows = await query<MessageRow>("SELECT * FROM messages ORDER BY created_at DESC LIMIT 200");
  } catch (e) {
    error = (e as Error).message;
  }
  const unread = rows.filter((r) => !r.is_read).length;

  return (
    <div>
      <PageHeader
        title="Messages"
        subtitle={rows.length ? `${rows.length} total · ${unread} unread` : "Sent from the contact form on your site."}
      />
      {error && <p className="adm-card p-4 text-sm text-red-600">Could not load messages: {error}</p>}
      {!error && rows.length === 0 && (
        <div className="adm-card p-12 text-center">
          <span className="mx-auto grid place-items-center w-14 h-14 rounded-2xl bg-blue-50 text-blue-600"><Inbox size={24} /></span>
          <p className="mt-4 font-semibold text-slate-900">No messages yet</p>
          <p className="mt-1 text-sm text-slate-500">When someone uses your contact form, their message appears here.</p>
        </div>
      )}
      <ul className="space-y-3">
        {rows.map((m) => (
          <li key={m.id} className={`adm-card relative overflow-hidden p-5 ${m.is_read ? "" : "ring-1 ring-blue-200"}`}>
            {!m.is_read && <span aria-hidden className="absolute left-0 top-0 bottom-0 w-1" style={{ background: "var(--adm-grad)" }} />}
            <div className="flex flex-wrap items-start gap-4">
              <span className={`grid place-items-center w-11 h-11 shrink-0 rounded-full text-sm font-bold ${m.is_read ? "bg-slate-100 text-slate-500" : "bg-blue-600 text-white"}`}>
                {m.name.charAt(0).toUpperCase()}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                  <p className="font-semibold text-slate-900">{m.name}</p>
                  <a href={`mailto:${m.email}`} className="text-sm text-blue-600 hover:underline">{m.email}</a>
                  {!m.is_read && <span className="adm-badge bg-blue-50 text-blue-700">New</span>}
                </div>
                <p className="mt-0.5 text-xs text-slate-500">
                  <span className="adm-badge bg-slate-100 text-slate-600 !py-0.5 mr-2">{m.topic}</span>
                  {new Date(m.created_at).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}
                </p>
                <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-slate-700">{m.message}</p>
              </div>
              <div className="flex gap-2">
                <a href={`mailto:${m.email}?subject=${encodeURIComponent(`Re: ${m.topic}`)}`} className="adm-btn !py-2 !px-3.5 !text-xs">
                  <Reply size={14} /> Reply
                </a>
                <form action={setMessageRead.bind(null, m.id, !m.is_read)}>
                  <button className="adm-btn-ghost adm-icon-btn" title={m.is_read ? "Mark unread" : "Mark read"} aria-label={m.is_read ? "Mark unread" : "Mark read"}>
                    {m.is_read ? <Mail size={15} /> : <MailOpen size={15} />}
                  </button>
                </form>
                <form action={deleteMessage.bind(null, m.id)}>
                  <ConfirmButton message="Delete this message?" className="adm-btn-ghost adm-btn-danger adm-icon-btn">
                    <Trash2 size={15} />
                    <span className="sr-only">Delete</span>
                  </ConfirmButton>
                </form>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
