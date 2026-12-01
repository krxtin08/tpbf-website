import "server-only";
import { db, type EventRow, type NewsRow } from "./db";

const eventCols = (sql: ReturnType<typeof db>) => sql`
  e.id, e.slug, e.title, e.summary, e.description, e.location, e.starts_at, e.ends_at,
  e.price_label, e.capacity, e.image_url, e.published,
  COALESCE((SELECT SUM(b.guests) FROM bookings b WHERE b.event_id = e.id), 0)::int AS booked`;

export async function upcomingEvents(limit = 50): Promise<EventRow[]> {
  const sql = db();
  return sql<EventRow[]>`SELECT ${eventCols(sql)} FROM events e
    WHERE e.published AND e.ends_at >= now() ORDER BY e.starts_at ASC LIMIT ${limit}`;
}

export async function pastEvents(limit = 50): Promise<EventRow[]> {
  const sql = db();
  return sql<EventRow[]>`SELECT ${eventCols(sql)} FROM events e
    WHERE e.published AND e.ends_at < now() ORDER BY e.starts_at DESC LIMIT ${limit}`;
}

export async function allEvents(): Promise<EventRow[]> {
  const sql = db();
  return sql<EventRow[]>`SELECT ${eventCols(sql)} FROM events e ORDER BY e.starts_at DESC`;
}

export async function eventBySlug(slug: string, includeHidden = false): Promise<EventRow | null> {
  const sql = db();
  const rows = await sql<EventRow[]>`SELECT ${eventCols(sql)} FROM events e
    WHERE e.slug = ${slug} AND (e.published OR ${includeHidden})`;
  return rows[0] ?? null;
}

export async function eventById(id: number): Promise<EventRow | null> {
  const sql = db();
  const rows = await sql<EventRow[]>`SELECT ${eventCols(sql)} FROM events e WHERE e.id = ${id}`;
  return rows[0] ?? null;
}

export async function latestNews(limit = 50, includeHidden = false): Promise<NewsRow[]> {
  return db()<NewsRow[]>`SELECT * FROM news WHERE (published OR ${includeHidden})
    ORDER BY published_at DESC LIMIT ${limit}`;
}

export async function newsBySlug(slug: string): Promise<NewsRow | null> {
  const rows = await db()<NewsRow[]>`SELECT * FROM news WHERE slug = ${slug} AND published`;
  return rows[0] ?? null;
}

export async function newsById(id: number): Promise<NewsRow | null> {
  const rows = await db()<NewsRow[]>`SELECT * FROM news WHERE id = ${id}`;
  return rows[0] ?? null;
}

export type MyBooking = { id: number; guests: number; created_at: Date; event: EventRow };

export async function bookingsForUser(userId: number) {
  const rows = await db()<(EventRow & { booking_id: number; guests: number; booked_at: Date })[]>`
    SELECT e.*, b.id AS booking_id, b.guests, b.created_at AS booked_at
    FROM bookings b JOIN events e ON e.id = b.event_id
    WHERE b.user_id = ${userId} ORDER BY e.starts_at DESC`;
  return rows;
}

export async function userBooking(userId: number, eventId: number) {
  const rows = await db()<{ id: number; guests: number }[]>`
    SELECT id, guests FROM bookings WHERE user_id = ${userId} AND event_id = ${eventId}`;
  return rows[0] ?? null;
}

export async function bookingsForEvent(eventId: number) {
  return db()<{ id: number; guests: number; created_at: Date; name: string; email: string }[]>`
    SELECT b.id, b.guests, b.created_at, u.name, u.email
    FROM bookings b JOIN users u ON u.id = b.user_id
    WHERE b.event_id = ${eventId} ORDER BY b.created_at ASC`;
}

export type MessageRow = {
  id: number;
  kind: string;
  name: string;
  email: string;
  organization: string | null;
  phone: string | null;
  message: string;
  handled: boolean;
  created_at: Date;
};

export async function allMessages(): Promise<MessageRow[]> {
  return db()<MessageRow[]>`SELECT * FROM messages ORDER BY handled ASC, created_at DESC LIMIT 200`;
}

export async function stats() {
  const [row] = await db()<{ users: number; bookings: number; open_messages: number; upcoming: number }[]>`
    SELECT
      (SELECT count(*) FROM users)::int AS users,
      (SELECT count(*) FROM bookings)::int AS bookings,
      (SELECT count(*) FROM messages WHERE NOT handled)::int AS open_messages,
      (SELECT count(*) FROM events WHERE published AND ends_at >= now())::int AS upcoming`;
  return row;
}
