import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { signIn } from "@/app/actions";
import { currentUser } from "@/lib/auth";
import { Flash } from "@/components/Chrome";
import { safeNext } from "@/lib/format";

export const metadata: Metadata = { title: "Sign in" };

export default async function SignInPage({ searchParams }: { searchParams: Promise<{ next?: string; error?: string; notice?: string }> }) {
  const sp = await searchParams;
  const next = safeNext(sp.next);
  if (await currentUser()) redirect(next);
  return (
    <section className="section">
      <div className="container" style={{ maxWidth: 560 }}>
        <div className="panel stack" style={{ gap: 20 }}>
          <h1 style={{ fontSize: 36, fontWeight: 800, color: "var(--navy)" }}>Welcome back</h1>
          <p className="muted">Sign in to book walks and see your reservations.</p>
          <Flash sp={sp} />
          <form action={signIn} className="form">
            <input type="hidden" name="next" value={next} />
            <div className="field">
              <label htmlFor="email">Email</label>
              <input id="email" name="email" type="email" required autoComplete="email" />
            </div>
            <div className="field">
              <label htmlFor="password">Password</label>
              <input id="password" name="password" type="password" required autoComplete="current-password" />
            </div>
            <button className="btn btn-navy" type="submit">Sign in</button>
          </form>
          <p className="muted">New here? <Link href={`/signup?next=${encodeURIComponent(next)}`}>Create a free account</Link></p>
        </div>
      </div>
    </section>
  );
}
