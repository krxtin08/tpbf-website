import type { Metadata } from "next";
import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { stats } from "@/lib/data";
import { AdminShell } from "./AdminNav";

export const metadata: Metadata = { title: "Admin", robots: { index: false } };

export default async function AdminHome() {
  const user = await requireAdmin();
  const s = await stats();
  return (
    <AdminShell active="/admin" title={`Hi, ${user.name.split(" ")[0]}`}>
      <div className="grid" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))" }}>
        <div className="stat"><b>{s.upcoming}</b>Upcoming walks</div>
        <div className="stat"><b>{s.bookings}</b>Bookings (all time)</div>
        <div className="stat"><b>{s.users}</b>Accounts</div>
        <div className="stat"><b>{s.open_messages}</b>New messages</div>
      </div>
      <div className="row" style={{ marginTop: 32 }}>
        <Link href="/admin/events/new" className="btn btn-navy">+ Add a walk</Link>
        <Link href="/admin/news/new" className="btn btn-outline">+ Write a news post</Link>
        <Link href="/admin/messages" className="btn btn-outline">Read messages</Link>
      </div>
    </AdminShell>
  );
}
