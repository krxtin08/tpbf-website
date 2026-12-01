// Creates the database tables (if missing) and adds starter content the first time.
// Runs automatically before every Vercel build (see "build" in package.json).
import postgres from "postgres";

const url = process.env.DATABASE_URL || process.env.POSTGRES_URL;
if (!url) {
  console.warn("[migrate] No DATABASE_URL set — skipping database setup.");
  process.exit(0);
}

const isLocal = /localhost|127\.0\.0\.1/.test(url);
const sql = postgres(url, { ssl: isLocal ? false : "require", max: 1, onnotice: () => {} });

const IMG = "https://res.eunoia.asia/images/";

const events = [
  ["peak-pursuits-mt-pulag-aug-4", "Peak Pursuits", null, "Mt. Pulag, Kabayan, Benguet", "2026-08-04T00:00:00+08:00", "2026-08-04T23:59:00+08:00", "₱6,990", IMG + "c5CLx865vmF8DiCO?width=1200"],
  ["peak-pursuits-mt-pulag-aug-6", "Peak Pursuits", null, "Mt. Pulag, Kabayan, Benguet", "2026-08-06T00:00:00+08:00", "2026-08-06T23:59:00+08:00", "₱6,990", IMG + "9b9ZdCYZRQouGaOo?width=1200"],
  ["alabang-by-foot", "Alabang by Foot", null, "Filinvest City, Alabang (Muntinlupa)", "2026-09-15T05:00:00+08:00", "2026-09-15T11:00:00+08:00", "FREE", IMG + "QJruOg7D0RiKuQy2?width=1200"],
  ["diliman-by-foot", "Diliman by Foot", null, "UP Diliman, Quezon City", "2026-08-19T05:00:00+08:00", "2026-08-19T11:00:00+08:00", "FREE", IMG + "65lx6CCufH7UoSEu?width=1200"],
  ["rockwell-by-foot", "Rockwell by Foot", null, "Rockwell Center, Makati", "2026-08-18T00:00:00+08:00", "2026-08-18T23:59:00+08:00", "FREE", IMG + "4u5N4filJOlQXfDi?width=1200"],
  ["zamboanga-by-foot", "Zamboanga by Foot", null, "SM City Zamboanga, Zamboanga", "2026-08-15T05:00:00+08:00", "2026-08-15T11:00:00+08:00", "FREE", IMG + "kkslvoZOlahgrhK8?width=1200"],
  ["davao-by-foot", "Davao by Foot", null, "Davao City", "2026-08-13T05:00:00+08:00", "2026-08-13T11:00:00+08:00", "FREE", IMG + "2uzrvTmPEQkyZ9j8?width=1200"],
  ["intramuros-by-foot", "Intramuros by Foot", null, "Intramuros, Manila", "2026-06-11T05:00:00+08:00", "2026-06-11T11:00:00+08:00", "FREE", IMG + "BHlhoLG2J2Ci4H9j?width=1200"],
  ["manila-by-foot", "Manila by Foot", null, "Luneta, Manila", "2026-06-10T05:00:00+08:00", "2026-06-10T11:00:00+08:00", "FREE", IMG + "ngUZqgNr2tTJhp2s?width=1200"],
];

const news = [
  ["birkenstock-bets-on-events-to-drive-foot-traffic", "Birkenstock bets on events to drive foot traffic", "German retailer is studying expansion beyond traditional malls.", IMG + "a4E7d6vcqSdgiZl7?width=1200", "2026-11-13T09:00:00+08:00"],
  ["why-walking-is-the-best-way-to-rediscover-manila", "Why walking is the best way to rediscover Manila", "Birkenstock, the Tourism Promotions Board and the Department of Tourism invite Filipinos to rediscover the country one step at a time.", IMG + "4tG4S9tpTSXDpBcW?width=1200", "2026-09-11T10:00:00+08:00"],
  ["birkenstock-launches-the-philippines-by-foot", "BIRKENSTOCK launches 'The Philippines by Foot'", "Inviting Filipinos to walk naturally across cities, heritage, and culture.", IMG + "pFFHR48y3HoQiU1d?width=1200", "2026-09-11T09:30:00+08:00"],
  ["walk-through-philippines-history-with-birkenstock", "Walk Through Philippines History with BIRKENSTOCK's Latest Movement", null, IMG + "nNsx0PJJ8YahRbch?width=1200", "2026-09-11T09:00:00+08:00"],
];

try {
  await sql`
    CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY,
      email TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'member',
      created_at TIMESTAMPTZ NOT NULL DEFAULT now()
    )`;
  await sql`
    CREATE TABLE IF NOT EXISTS sessions (
      token TEXT PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      expires_at TIMESTAMPTZ NOT NULL
    )`;
  await sql`
    CREATE TABLE IF NOT EXISTS events (
      id SERIAL PRIMARY KEY,
      slug TEXT NOT NULL UNIQUE,
      title TEXT NOT NULL,
      summary TEXT,
      description TEXT,
      location TEXT NOT NULL,
      starts_at TIMESTAMPTZ NOT NULL,
      ends_at TIMESTAMPTZ NOT NULL,
      price_label TEXT NOT NULL DEFAULT 'FREE',
      capacity INTEGER,
      image_url TEXT,
      published BOOLEAN NOT NULL DEFAULT true,
      created_at TIMESTAMPTZ NOT NULL DEFAULT now()
    )`;
  await sql`
    CREATE TABLE IF NOT EXISTS bookings (
      id SERIAL PRIMARY KEY,
      event_id INTEGER NOT NULL REFERENCES events(id) ON DELETE CASCADE,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      guests INTEGER NOT NULL DEFAULT 1,
      created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
      UNIQUE (event_id, user_id)
    )`;
  await sql`
    CREATE TABLE IF NOT EXISTS news (
      id SERIAL PRIMARY KEY,
      slug TEXT NOT NULL UNIQUE,
      title TEXT NOT NULL,
      excerpt TEXT,
      body TEXT,
      image_url TEXT,
      published_at TIMESTAMPTZ NOT NULL DEFAULT now(),
      published BOOLEAN NOT NULL DEFAULT true
    )`;
  await sql`
    CREATE TABLE IF NOT EXISTS messages (
      id SERIAL PRIMARY KEY,
      kind TEXT NOT NULL,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      organization TEXT,
      phone TEXT,
      message TEXT NOT NULL,
      handled BOOLEAN NOT NULL DEFAULT false,
      created_at TIMESTAMPTZ NOT NULL DEFAULT now()
    )`;
  await sql`CREATE INDEX IF NOT EXISTS sessions_user_idx ON sessions(user_id)`;
  await sql`CREATE INDEX IF NOT EXISTS bookings_event_idx ON bookings(event_id)`;

  const [{ count: eventCount }] = await sql`SELECT count(*)::int AS count FROM events`;
  if (eventCount === 0) {
    for (const [slug, title, summary, location, starts, ends, price, image] of events) {
      await sql`INSERT INTO events (slug, title, summary, location, starts_at, ends_at, price_label, image_url)
                VALUES (${slug}, ${title}, ${summary}, ${location}, ${starts}, ${ends}, ${price}, ${image})`;
    }
    console.log(`[migrate] Added ${events.length} starter events.`);
  }
  const [{ count: newsCount }] = await sql`SELECT count(*)::int AS count FROM news`;
  if (newsCount === 0) {
    for (const [slug, title, excerpt, image, publishedAt] of news) {
      await sql`INSERT INTO news (slug, title, excerpt, image_url, published_at)
                VALUES (${slug}, ${title}, ${excerpt}, ${image}, ${publishedAt})`;
    }
    console.log(`[migrate] Added ${news.length} starter news posts.`);
  }
  await sql`DELETE FROM sessions WHERE expires_at < now()`;
  console.log("[migrate] Database is ready.");
} catch (err) {
  console.error("[migrate] Failed:", err);
  process.exit(1);
} finally {
  await sql.end();
}
