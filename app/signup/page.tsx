import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { signUp } from "@/app/actions";
import { currentUser } from "@/lib/auth";
import { Flash } from "@/components/Chrome";
import { safeNext, } from "@/lib/format";
import { site } from "@/lib/site";

export const metadata: Metadata = { title: "Create an account" };

export default async function SignUpPage({ searchParams }: { searchParams: Promise<{ next?: string; error?: string; notice?: string }> }) {
  const sp = await searchParams;
  const next = safeNext(sp.next);
  if (await currentUser()) redirect(next);
  return (
    <section className="section">
      <div className="container" style={{ maxWidth: 560 }}>
        <div className="panel stack" style={{ gap: 20 }}>
          <h1 style={{ fontSize: 36, fontWeight: 800, color: "var(--navy)" }}>Join the movement</h1>
          <p className="muted">Create a free account to book walks across the Philippines.</p>
          <Flash sp={sp} />
          <form action={signUp} className="form">
            <input type="hidden" name="next" value={next} />
            <div className="field">
              <label htmlFor="name">Full name</label>
              <input id="name" name="name" required autoComplete="name" />
            </div>
            <div className="field">
              <label htmlFor="email">Email</label>
              <input id="email" name="email" type="email" required autoComplete="email" />
            </div>
            <div className="field">
              <label htmlFor="password">Password</label>
              <input id="password" name="password" type="password" required minLength={8} autoComplete="new-password" />
              <span className="hint">At least 8 characters.</span>
            </div>
            <button className="btn btn-navy" type="submit">Create account</button>
            <p className="hint muted" style={{ fontSize: 13 }}>
              By continuing, I agree to The Philippines by Foot&apos;s <a href={site.privacyUrl}>Privacy Policy</a> and <a href={site.termsUrl}>Terms of Use</a>.
            </p>
          </form>
          <p className="muted">Already have an account? <Link href={`/signin?next=${encodeURIComponent(next)}`}>Sign in</Link></p>
        </div>
      </div>
    </section>
  );
}
