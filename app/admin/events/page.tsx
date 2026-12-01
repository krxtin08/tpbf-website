import type { Metadata } from "next";
import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { allEvents } from "@/lib/data";
import { formatShortDate } from "@/lib/format";
import { Flash } from "@/components/Chrome";
import { AdminShell } from "../AdminNav";

export const metadata: Metadata = { title: "Admin · Walks", robots: { index: false } };

export default async function AdminEvents({ searchParams }: { searchParams: Promise<{ error?: string; notice?: string }> }) {
  await requireAdmin();
  const sp = await searchParams;
  const events = await allEvents();
  const now = new Date();
  return (
    <AdminShell active="/admin/events" title="Walks & bookings">
      <Flash sp={sp} />
      <div className="row between" style={{ margin: "16px 0" }}>
        <p className="muted">Click a walk to edit it or see who booked.</p>
        <Link href="/admin/events/new" className="btn btn-navy">+ Add a walk</Link>
      </div>
      <div className="table-wrap">
        <table>
          <thead><tr><th>Walk</th><th>Date</th><th>Location</th><th>Booked</th><th>Status</th></tr></thead>
          <tbody>
            {events.map((e) => (
              <tr key={e.id}>
                <td><Link href={`/admin/events/${e.id}`} style={{ fontWeight: 700 }}>{e.title}</Link></td>
                <td>{formatShortDate(e.starts_at)}</td>
                <td>{e.location}</td>
                <td>{e.booked}{e.capacity != null ? ` / ${e.capacity}` : ""}</td>
                <td>{!e.published ? "Hidden" : new Date(e.ends_at) < now ? "Past" : "Live"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AdminShell>
  );
}
