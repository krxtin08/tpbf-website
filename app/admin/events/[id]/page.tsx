import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { bookingsForEvent, eventById } from "@/lib/data";
import { formatShortDate, toManilaInput } from "@/lib/format";
import { Flash } from "@/components/Chrome";
import { deleteEvent, saveEvent } from "@/app/actions";
import { AdminShell } from "../../AdminNav";

export const metadata: Metadata = { title: "Admin · Edit walk", robots: { index: false } };

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ error?: string; notice?: string }> };

export default async function EditEvent({ params, searchParams }: Props) {
  await requireAdmin();
  const { id } = await params;
  const sp = await searchParams;
  const isNew = id === "new";
  const e = isNew ? null : await eventById(Number(id));
  if (!isNew && !e) notFound();
  const bookings = e ? await bookingsForEvent(e.id) : [];
  const defaultStart = new Date(Date.now() + 14 * 864e5);
  defaultStart.setUTCHours(21, 0, 0, 0); // 05:00 Manila

  return (
    <AdminShell active="/admin/events" title={isNew ? "Add a walk" : `Edit: ${e!.title}`}>
      <Flash sp={sp} />
      <div className="split" style={{ alignItems: "flex-start", marginTop: 16 }}>
        <form action={saveEvent} className="panel form wide">
          {e && <input type="hidden" name="id" value={e.id} />}
          <div className="field"><label htmlFor="title">Walk name</label><input id="title" name="title" required defaultValue={e?.title ?? ""} placeholder="e.g. Cebu by Foot" /></div>
          <div className="field"><label htmlFor="location">Location</label><input id="location" name="location" required defaultValue={e?.location ?? ""} placeholder="e.g. Fort San Pedro, Cebu City" /></div>
          <div className="two-col">
            <div className="field"><label htmlFor="starts_at">Starts (Manila time)</label><input id="starts_at" name="starts_at" type="datetime-local" required defaultValue={toManilaInput(e?.starts_at ?? defaultStart)} /></div>
            <div className="field"><label htmlFor="ends_at">Ends (Manila time)</label><input id="ends_at" name="ends_at" type="datetime-local" required defaultValue={toManilaInput(e?.ends_at ?? new Date(defaultStart.getTime() + 6 * 36e5))} /></div>
          </div>
          <div className="two-col">
            <div className="field"><label htmlFor="price_label">Price</label><input id="price_label" name="price_label" defaultValue={e?.price_label ?? "FREE"} /><span className="hint">Shown as text, e.g. FREE or ₱6,990</span></div>
            <div className="field"><label htmlFor="capacity">Slots available</label><input id="capacity" name="capacity" type="number" min={0} defaultValue={e?.capacity ?? ""} /><span className="hint">Leave empty for no limit</span></div>
          </div>
          <div className="field"><label htmlFor="summary">Short summary</label><input id="summary" name="summary" defaultValue={e?.summary ?? ""} maxLength={300} /></div>
          <div className="field"><label htmlFor="description">Full description</label><textarea id="description" name="description" defaultValue={e?.description ?? ""} placeholder="Meeting point, route, what to bring…" /></div>
          <div className="field"><label htmlFor="image_url">Photo link</label><input id="image_url" name="image_url" type="url" defaultValue={e?.image_url ?? ""} placeholder="https://…" /><span className="hint">Paste a link to an image that&apos;s already online.</span></div>
          <div className="field"><label htmlFor="slug">Page address (optional)</label><input id="slug" name="slug" defaultValue={e?.slug ?? ""} placeholder="cebu-by-foot" /><span className="hint">Made from the name if left empty.</span></div>
          <label className="check"><input type="checkbox" name="published" defaultChecked={e?.published ?? true} /> Show on the website</label>
          <div className="row">
            <button className="btn btn-navy" type="submit">{isNew ? "Create walk" : "Save changes"}</button>
            {e && <Link className="btn btn-outline" href={`/events/${e.slug}`}>View page</Link>}
          </div>
        </form>
        {e && (
          <div className="stack" style={{ gap: 16 }}>
            <h2 style={{ fontSize: 24, fontWeight: 800 }}>Bookings ({e.booked}{e.capacity != null ? ` of ${e.capacity}` : ""} slots)</h2>
            {bookings.length ? (
              <div className="table-wrap">
                <table>
                  <thead><tr><th>Name</th><th>Email</th><th>Slots</th><th>Booked</th></tr></thead>
                  <tbody>
                    {bookings.map((b) => (
                      <tr key={b.id}><td>{b.name}</td><td><a href={`mailto:${b.email}`}>{b.email}</a></td><td>{b.guests}</td><td>{formatShortDate(b.created_at)}</td></tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : <div className="empty">No bookings yet.</div>}
            <form action={deleteEvent} style={{ marginTop: 24 }}>
              <input type="hidden" name="id" value={e.id} />
              <button className="btn btn-danger btn-sm" type="submit">Delete this walk and its bookings</button>
            </form>
          </div>
        )}
      </div>
    </AdminShell>
  );
}
