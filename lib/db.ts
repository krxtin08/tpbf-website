import postgres from "postgres";

const url = process.env.DATABASE_URL || process.env.POSTGRES_URL;

declare global {
  // eslint-disable-next-line no-var
  var __tpbfSql: postgres.Sql | undefined;
}

function create() {
  if (!url) {
    throw new Error("DATABASE_URL is not set. Add a Postgres database (see README).");
  }
  const isLocal = /localhost|127\.0\.0\.1/.test(url);
  return postgres(url, {
    ssl: isLocal ? false : "require",
    max: isLocal ? 1 : 3,
    idle_timeout: 20,
    prepare: false, // works with Neon's pooled (PgBouncer) connection
  });
}

/** Shared connection pool (reused across hot reloads and warm serverless invocations). */
export function db() {
  if (!globalThis.__tpbfSql) globalThis.__tpbfSql = create();
  return globalThis.__tpbfSql;
}

export type EventRow = {
  id: number;
  slug: string;
  title: string;
  summary: string | null;
  description: string | null;
  location: string;
  starts_at: Date;
  ends_at: Date;
  price_label: string;
  capacity: number | null;
  image_url: string | null;
  published: boolean;
  booked?: number;
};

export type NewsRow = {
  id: number;
  slug: string;
  title: string;
  excerpt: string | null;
  body: string | null;
  image_url: string | null;
  published_at: Date;
  published: boolean;
};

export type UserRow = {
  id: number;
  email: string;
  name: string;
  role: string;
};
