import Link from "next/link";
import type { EventRow, NewsRow } from "@/lib/db";
import { formatDate, formatShortDate, formatTimeRange } from "@/lib/format";
import { Icon } from "./Chrome";

export function slotsLeft(e: EventRow) {
  if (e.capacity == null) return null;
  return Math.max(e.capacity - (e.booked ?? 0), 0);
}

export function EventMeta({ e }: { e: EventRow }) {
  return (
    <div className="meta">
      <span>{Icon.calendar} {formatDate(e.starts_at)}</span>
      <span>{Icon.clock} {formatTimeRange(e.starts_at, e.ends_at)}</span>
      <span>{Icon.pin} {e.location}</span>
    </div>
  );
}

export function EventCard({ e, past = false }: { e: EventRow; past?: boolean }) {
  const left = slotsLeft(e);
  return (
    <article className="card">
      <Link href={`/events/${e.slug}`} className="stretch">
        {e.image_url && <img className="cover" src={e.image_url} alt="" loading="lazy" />}
      </Link>
      <div className="card-body">
        <div className="row" style={{ gap: 8 }}>
          <span className={`tag ${past ? "grey" : ""}`}>{past ? "Previous walk" : e.price_label}</span>
          {!past && left !== null && <span className="tag grey">{left === 0 ? "Fully booked" : `${left} slots left`}</span>}
        </div>
        <h3 style={{ fontSize: 22, fontWeight: 800 }}>
          <Link href={`/events/${e.slug}`} style={{ color: "inherit", textDecoration: "none" }}>{e.title}</Link>
        </h3>
        <EventMeta e={e} />
        <div style={{ marginTop: "auto", paddingTop: 10 }}>
          <Link href={`/events/${e.slug}`} className={`btn btn-sm ${past ? "btn-outline" : "btn-navy"}`}>
            {past ? "View walk" : "Book now"}
          </Link>
        </div>
      </div>
    </article>
  );
}

export function NewsCard({ n }: { n: NewsRow }) {
  return (
    <article className="stack" style={{ gap: 12 }}>
      <Link href={`/feeds/${n.slug}`} className="stretch">
        {n.image_url ? (
          <img src={n.image_url} alt="" loading="lazy" style={{ width: "100%", aspectRatio: "16/10", objectFit: "cover", borderRadius: 20, background: "#e0e0e0" }} />
        ) : (
          <div style={{ aspectRatio: "16/10", borderRadius: 20, background: "#e0e0e0" }} />
        )}
      </Link>
      <span className="muted" style={{ fontSize: 14 }}>{formatShortDate(n.published_at)}</span>
      <h3 style={{ fontSize: 21, lineHeight: 1.3, fontWeight: 700 }}>
        <Link href={`/feeds/${n.slug}`} style={{ color: "inherit", textDecoration: "none" }}>{n.title}</Link>
      </h3>
      {n.excerpt && <p className="muted">{n.excerpt}</p>}
    </article>
  );
}
