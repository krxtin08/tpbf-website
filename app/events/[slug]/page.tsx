import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { eventBySlug, userBooking } from "@/lib/data";
import { currentUser } from "@/lib/auth";
import { EventMeta, slotsLeft } from "@/components/Cards";
import { Flash } from "@/components/Chrome";
import { bookEvent, cancelBooking } from "@/app/actions";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<{ error?: string; notice?: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const e = await eventBySlug(slug);
  return { title: e?.title ?? "Walk" };
}

export default async function EventPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const sp = await searchParams;
  const e = await eventBySlug(slug);
  if (!e) notFound();

  const user = await currentUser();
  const booking = user ? await userBooking(user.id, e.id) : null;
  const isPast = new Date(e.ends_at) < new Date();
  const left = slotsLeft(e);
  const full = left !== null && left === 0 && !booking;
  const maxGuests = Math.max(1, Math.min(4, left === null ? 4 : left + (booking?.guests ?? 0)));
  const here = `/events/${e.slug}`;

  return (
    <>
      <section className="page-hero" style={{ paddingBottom: 56 }}>
        <div className="container stack" style={{ gap: 12 }}>
          <Link href="/events" style={{ color: "var(--cork)", fontWeight: 600, textDecoration: "none" }}>← All events</Link>
          <h1>{e.title}</h1>
          {e.summary && <p>{e.summary}</p>}
        </div>
      </section>
      <Flash sp={sp} />
      <section className="section-sm" style={{ paddingBottom: 96 }}>
        <div className="container split" style={{ alignItems: "flex-start" }}>
          <div className="stack" style={{ gap: 24 }}>
            {e.image_url && <img src={e.image_url} alt="" className="rounded-img" style={{ aspectRatio: "4/3" }} />}
            {e.description ? <div className="prose">{e.description}</div> : null}
          </div>
          <aside className="panel stack" style={{ gap: 18, position: "sticky", top: 104 }}>
            <span className={`tag ${isPast ? "grey" : ""}`}>{isPast ? "Previous walk" : e.price_label}</span>
            <EventMeta e={e} />
            {!isPast && left !== null && (
              <p style={{ fontWeight: 700, color: "var(--navy)" }}>{left === 0 ? "Fully booked" : `${left} of ${e.capacity} slots left`}</p>
            )}

            {isPast ? (
              <p className="muted">This walk has already happened. See what&apos;s coming up next on the <Link href="/events">events page</Link>.</p>
            ) : !user ? (
              <div className="stack" style={{ gap: 10 }}>
                <p className="muted">Sign in or create a free account to reserve your slot.</p>
                <Link className="btn btn-navy" href={`/signup?next=${encodeURIComponent(here)}`}>Create an account to book</Link>
                <Link className="btn btn-outline" href={`/signin?next=${encodeURIComponent(here)}`}>I already have an account</Link>
              </div>
            ) : full ? (
              <p className="muted">Sorry, this walk is fully booked.</p>
            ) : (
              <form action={bookEvent} className="stack" style={{ gap: 12 }}>
                <input type="hidden" name="eventId" value={e.id} />
                <input type="hidden" name="slug" value={e.slug} />
                {booking && <p style={{ fontWeight: 600, color: "var(--ok)" }}>You&apos;re booked for {booking.guests} slot{booking.guests === 1 ? "" : "s"}.</p>}
                <div className="field">
                  <label htmlFor="guests">How many slots?</label>
                  <select id="guests" name="guests" defaultValue={booking?.guests ?? 1}>
                    {Array.from({ length: maxGuests }, (_, i) => i + 1).map((n) => (
                      <option key={n} value={n}>{n} {n === 1 ? "person (just me)" : "people"}</option>
                    ))}
                  </select>
                </div>
                <button className="btn btn-navy" type="submit">{booking ? "Update my booking" : "Book now"}</button>
              </form>
            )}
            {booking && !isPast && (
              <form action={cancelBooking}>
                <input type="hidden" name="eventId" value={e.id} />
                <input type="hidden" name="back" value={here} />
                <button className="btn btn-danger btn-sm" type="submit">Cancel my booking</button>
              </form>
            )}
          </aside>
        </div>
      </section>
    </>
  );
}
