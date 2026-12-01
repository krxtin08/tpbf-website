"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { adminEmails, createSession, destroySession, requireAdmin, requireUser } from "@/lib/auth";
import { fromManilaInput, msg, safeNext, slugify } from "@/lib/format";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const str = (f: FormData, k: string, max = 5000) => String(f.get(k) ?? "").trim().slice(0, max);

/* ---------- Accounts ---------- */

export async function signUp(form: FormData) {
  const name = str(form, "name", 120);
  const email = str(form, "email", 200).toLowerCase();
  const password = String(form.get("password") ?? "");
  const next = safeNext(form.get("next"));
  const back = `/signup?next=${encodeURIComponent(next)}`;

  if (!name) redirect(msg(back, "error", "Please enter your name."));
  if (!EMAIL_RE.test(email)) redirect(msg(back, "error", "Please enter a valid email address."));
  if (password.length < 8) redirect(msg(back, "error", "Your password needs at least 8 characters."));

  const hash = await bcrypt.hash(password, 10);
  const role = adminEmails().includes(email) ? "admin" : "member";
  const rows = await db()<{ id: number }[]>`
    INSERT INTO users (email, name, password_hash, role) VALUES (${email}, ${name}, ${hash}, ${role})
    ON CONFLICT (email) DO NOTHING RETURNING id`;
  if (!rows[0]) redirect(msg(`/signin?next=${encodeURIComponent(next)}`, "error", "That email already has an account. Please sign in."));

  await createSession(rows[0].id);
  redirect(msg(next, "notice", `Welcome, ${name.split(" ")[0]}! Your account is ready.`));
}

export async function signIn(form: FormData) {
  const email = str(form, "email", 200).toLowerCase();
  const password = String(form.get("password") ?? "");
  const next = safeNext(form.get("next"));
  const back = `/signin?next=${encodeURIComponent(next)}`;

  const rows = await db()<{ id: number; password_hash: string }[]>`
    SELECT id, password_hash FROM users WHERE email = ${email}`;
  const ok = rows[0] ? await bcrypt.compare(password, rows[0].password_hash) : false;
  if (!ok) redirect(msg(back, "error", "That email and password don't match an account."));

  await createSession(rows[0].id);
  redirect(next);
}

export async function signOut() {
  await destroySession();
  redirect(msg("/", "notice", "You're signed out."));
}

/* ---------- Bookings ---------- */

export async function bookEvent(form: FormData) {
  const eventId = Number(form.get("eventId"));
  const slug = str(form, "slug", 120);
  const back = `/events/${slug}`;
  const user = await requireUser(back);
  const guests = Math.min(Math.max(Math.floor(Number(form.get("guests")) || 1), 1), 4);

  const result = await db().begin(async (sql) => {
    const [ev] = await sql<{ id: number; capacity: number | null; ends_at: Date; published: boolean }[]>`
      SELECT id, capacity, ends_at, published FROM events WHERE id = ${eventId} FOR UPDATE`;
    if (!ev || !ev.published) return "This walk could not be found.";
    if (new Date(ev.ends_at) < new Date()) return "This walk has already happened.";
    const [{ taken }] = await sql<{ taken: number }[]>`
      SELECT COALESCE(SUM(guests), 0)::int AS taken FROM bookings WHERE event_id = ${eventId} AND user_id <> ${user.id}`;
    if (ev.capacity != null && taken + guests > ev.capacity) {
      const left = Math.max(ev.capacity - taken, 0);
      return left === 0 ? "Sorry, this walk is fully booked." : `Only ${left} slot${left === 1 ? "" : "s"} left. Please book fewer slots.`;
    }
    await sql`INSERT INTO bookings (event_id, user_id, guests) VALUES (${eventId}, ${user.id}, ${guests})
              ON CONFLICT (event_id, user_id) DO UPDATE SET guests = EXCLUDED.guests`;
    return null;
  });

  if (result) redirect(msg(back, "error", result));
  revalidatePath(back);
  redirect(msg(back, "notice", `You're booked! ${guests === 1 ? "1 slot is" : `${guests} slots are`} reserved for you.`));
}

export async function cancelBooking(form: FormData) {
  const user = await requireUser("/account");
  const eventId = Number(form.get("eventId"));
  const back = safeNext(form.get("back"), "/account");
  await db()`DELETE FROM bookings WHERE event_id = ${eventId} AND user_id = ${user.id}`;
  revalidatePath(back);
  redirect(msg(back, "notice", "Your booking was cancelled."));
}

/* ---------- Contact & partner forms ---------- */

export async function submitMessage(form: FormData) {
  const kind = form.get("kind") === "partner" ? "partner" : "contact";
  const back = kind === "partner" ? "/partners#become-a-partner" : "/contact";
  const backBase = back.split("#")[0];
  if (str(form, "website", 200)) redirect(msg(backBase, "notice", "Thanks! Your message was sent.")); // spam trap

  const name = str(form, "name", 120);
  const email = str(form, "email", 200).toLowerCase();
  const organization = str(form, "organization", 200) || null;
  const phone = str(form, "phone", 40) || null;
  const message = str(form, "message", 4000);

  if (!name || !EMAIL_RE.test(email) || !message) {
    redirect(msg(backBase, "error", "Please fill in your name, a valid email and a message.") + (kind === "partner" ? "#become-a-partner" : ""));
  }
  if (kind === "partner" && !organization) {
    redirect(msg(backBase, "error", "Please tell us your company or organization.") + "#become-a-partner");
  }

  await db()`INSERT INTO messages (kind, name, email, organization, phone, message)
             VALUES (${kind}, ${name}, ${email}, ${organization}, ${phone}, ${message})`;
  redirect(
    msg(backBase, "notice", kind === "partner" ? "Thank you! Our partnerships team will get in touch." : "Thanks! Your message was sent — we'll reply by email.") +
      (kind === "partner" ? "#become-a-partner" : ""),
  );
}

/* ---------- Admin: events ---------- */

export async function saveEvent(form: FormData) {
  await requireAdmin();
  const id = Number(form.get("id")) || null;
  const back = id ? `/admin/events/${id}` : "/admin/events/new";

  const title = str(form, "title", 160);
  const location = str(form, "location", 200);
  const starts = fromManilaInput(str(form, "starts_at", 20));
  const ends = fromManilaInput(str(form, "ends_at", 20));
  const capacityRaw = str(form, "capacity", 10);
  const capacity = capacityRaw ? Math.max(0, Math.floor(Number(capacityRaw))) : null;
  const price = str(form, "price_label", 40) || "FREE";
  const summary = str(form, "summary", 300) || null;
  const description = str(form, "description", 8000) || null;
  const image = str(form, "image_url", 600) || null;
  const published = form.get("published") === "on";
  let slug = slugify(str(form, "slug", 100) || title);

  if (!title || !location) redirect(msg(back, "error", "Title and location are required."));
  if (!starts || !ends) redirect(msg(back, "error", "Please set a start and end date and time."));
  if (ends! <= starts!) redirect(msg(back, "error", "The end time must be after the start time."));
  if (capacityRaw && Number.isNaN(Number(capacityRaw))) redirect(msg(back, "error", "Slots must be a number."));
  if (image && !/^https:\/\//.test(image)) redirect(msg(back, "error", "The image link must start with https://"));
  if (!slug) slug = `walk-${Date.now()}`;

  const sql = db();
  const clash = await sql`SELECT id FROM events WHERE slug = ${slug} AND id <> ${id ?? 0}`;
  if (clash.length) slug = `${slug}-${Date.now().toString(36)}`;

  let savedId = id;
  if (id) {
    await sql`UPDATE events SET title=${title}, slug=${slug}, location=${location}, starts_at=${starts}, ends_at=${ends},
      capacity=${capacity}, price_label=${price}, summary=${summary}, description=${description}, image_url=${image},
      published=${published} WHERE id=${id}`;
  } else {
    const [row] = await sql<{ id: number }[]>`INSERT INTO events
      (title, slug, location, starts_at, ends_at, capacity, price_label, summary, description, image_url, published)
      VALUES (${title}, ${slug}, ${location}, ${starts}, ${ends}, ${capacity}, ${price}, ${summary}, ${description}, ${image}, ${published})
      RETURNING id`;
    savedId = row.id;
  }
  revalidatePath("/", "layout");
  redirect(msg(`/admin/events/${savedId}`, "notice", "Walk saved."));
}

export async function deleteEvent(form: FormData) {
  await requireAdmin();
  const id = Number(form.get("id"));
  await db()`DELETE FROM events WHERE id = ${id}`;
  revalidatePath("/", "layout");
  redirect(msg("/admin/events", "notice", "Walk deleted."));
}

/* ---------- Admin: news ---------- */

export async function saveNews(form: FormData) {
  await requireAdmin();
  const id = Number(form.get("id")) || null;
  const back = id ? `/admin/news/${id}` : "/admin/news/new";
  const title = str(form, "title", 200);
  const excerpt = str(form, "excerpt", 400) || null;
  const body = str(form, "body", 20000) || null;
  const image = str(form, "image_url", 600) || null;
  const date = fromManilaInput(str(form, "published_at", 20)) ?? new Date();
  const published = form.get("published") === "on";
  let slug = slugify(str(form, "slug", 100) || title);

  if (!title) redirect(msg(back, "error", "A headline is required."));
  if (image && !/^https:\/\//.test(image)) redirect(msg(back, "error", "The image link must start with https://"));
  if (!slug) slug = `post-${Date.now()}`;

  const sql = db();
  const clash = await sql`SELECT id FROM news WHERE slug = ${slug} AND id <> ${id ?? 0}`;
  if (clash.length) slug = `${slug}-${Date.now().toString(36)}`;

  let savedId = id;
  if (id) {
    await sql`UPDATE news SET title=${title}, slug=${slug}, excerpt=${excerpt}, body=${body}, image_url=${image},
      published_at=${date}, published=${published} WHERE id=${id}`;
  } else {
    const [row] = await sql<{ id: number }[]>`INSERT INTO news (title, slug, excerpt, body, image_url, published_at, published)
      VALUES (${title}, ${slug}, ${excerpt}, ${body}, ${image}, ${date}, ${published}) RETURNING id`;
    savedId = row.id;
  }
  revalidatePath("/", "layout");
  redirect(msg(`/admin/news/${savedId}`, "notice", "Post saved."));
}

export async function deleteNews(form: FormData) {
  await requireAdmin();
  await db()`DELETE FROM news WHERE id = ${Number(form.get("id"))}`;
  revalidatePath("/", "layout");
  redirect(msg("/admin/news", "notice", "Post deleted."));
}

/* ---------- Admin: messages ---------- */

export async function toggleMessage(form: FormData) {
  await requireAdmin();
  const id = Number(form.get("id"));
  await db()`UPDATE messages SET handled = NOT handled WHERE id = ${id}`;
  revalidatePath("/admin/messages");
  redirect("/admin/messages");
}
