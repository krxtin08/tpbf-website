import type { Metadata } from "next";
import Link from "next/link";
import { requireUser, isAdmin } from "@/lib/auth";
import { bookingsForUser } from "@/lib/data";
import { cancelBooking, signOut } from "@/app/actions";
import { Flash } from "@/components/Chrome";
import { formatDate, formatTimeRange } from "@/lib/format";

export const metadata: Metadata = { title: "My walks" };

export default async function AccountPage({ searchParams }: { searchParams: Promise<{ error?: string; notice?: string }> }) {
  const sp = await searchParams;
  const user = await requireUser("/account");
  const rows = await bookingsForUser(user.id);
  const now = new Date();
  const upcoming = rows.filter((r) => new Date(r.ends_at) >= now);
  const past = rows.filter((r) => new Date(r.ends_at) < now);

  return (
    <>
      <section className="page-hero" style={{ padding: "56px 0" }}>
        <div className="container row between">
          <div className="stack" style={{ gap: 8 }}>
            <p className="eyebrow">My walks</p>
            <h1>Hi, {user.name.split(" ")[0]}</h1>
            <p style={{ marginTop: 0 }}>{user.email}</p>
          </div>
          <div className="row">
            {isAdmin(user) && <Link className="btn btn-cork" href="/admin">Open admin</Link>}
            <form action={signOut}><button className="btn btn-outline-light" type="submit">Sign out</button></form>
          </div>
        </div>
      </section>
      <Flash sp={sp} />
      <section className="section-sm" style={{ paddingBottom: 96 }}>
        <div className="container stack" style={{ gap: 24 }}>
          <h2 className="h-section" style={{ color: "var(--navy)" }}>Upcoming bookings</h2>
          {upcoming.length ? (
            <div className="table-wrap">
              <table>
                <thead><tr><th>Walk</th><th>When</th><th>Where</th><th>Slots</th><th></th></tr></thead>
                <tbody>
                  {upcoming.map((r) => (
                    <tr key={r.booking_id}>
                      <td><Link href={`/events/${r.slug}`} style={{ fontWeight: 700 }}>{r.title}</Link></td>
                      <td>{formatDate(r.starts_at)}<br /><span className="muted">{formatTimeRange(r.starts_at, r.ends_at)}</span></td>
                      <td>{r.location}</td>
                      <td>{r.guests}</td>
                      <td>
                        <form action={cancelBooking}>
                          <input type="hidden" name="eventId" value={r.id} />
                          <input type="hidden" name="back" value="/account" />
                          <button className="btn btn-danger btn-sm" type="submit">Cancel</button>
                        </form>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="empty">No upcoming bookings yet. <Link href="/events">Find a walk →</Link></div>
          )}
          {past.length > 0 && (
            <>
              <h2 className="h-section" style={{ marginTop: 24 }}>Walks you joined</h2>
              <div className="table-wrap">
                <table>
                  <thead><tr><th>Walk</th><th>Date</th><th>Where</th></tr></thead>
                  <tbody>
                    {past.map((r) => (
                      <tr key={r.booking_id}><td>{r.title}</td><td>{formatDate(r.starts_at)}</td><td>{r.location}</td></tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>
      </section>
    </>
  );
}
