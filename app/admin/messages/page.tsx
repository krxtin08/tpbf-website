import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth";
import { allMessages } from "@/lib/data";
import { formatShortDate } from "@/lib/format";
import { toggleMessage } from "@/app/actions";
import { AdminShell } from "../AdminNav";

export const metadata: Metadata = { title: "Admin · Messages", robots: { index: false } };

export default async function AdminMessages() {
  await requireAdmin();
  const messages = await allMessages();
  return (
    <AdminShell active="/admin/messages" title="Messages">
      <p className="muted" style={{ margin: "16px 0" }}>From the Contact Us and Become a partner forms. Reply by email, then mark them done.</p>
      {messages.length ? (
        <div className="stack">
          {messages.map((m) => (
            <article key={m.id} className="panel stack" style={{ gap: 10, opacity: m.handled ? 0.6 : 1 }}>
              <div className="row between">
                <div className="row" style={{ gap: 10 }}>
                  <span className={`tag ${m.kind === "partner" ? "" : "grey"}`}>{m.kind === "partner" ? "Partner enquiry" : "Contact"}</span>
                  <strong>{m.name}</strong>
                  {m.organization && <span className="muted">· {m.organization}</span>}
                </div>
                <span className="muted">{formatShortDate(m.created_at)}</span>
              </div>
              <div className="row" style={{ gap: 18 }}>
                <a href={`mailto:${m.email}`}>{m.email}</a>
                {m.phone && <a href={`tel:${m.phone}`}>{m.phone}</a>}
              </div>
              <p className="prose" style={{ fontSize: 16 }}>{m.message}</p>
              <form action={toggleMessage}>
                <input type="hidden" name="id" value={m.id} />
                <button className="btn btn-outline btn-sm" type="submit">{m.handled ? "Mark as new" : "Mark as done"}</button>
              </form>
            </article>
          ))}
        </div>
      ) : (
        <div className="empty">No messages yet.</div>
      )}
    </AdminShell>
  );
}
