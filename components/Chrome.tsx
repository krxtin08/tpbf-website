import Link from "next/link";
import { site } from "@/lib/site";
import { currentUser, isAdmin } from "@/lib/auth";
import { signOut } from "@/app/actions";

const links = [
  { href: "/events", label: "Events" },
  { href: "/about-us", label: "About" },
  { href: "/partners", label: "Our Partners" },
  { href: "/feeds", label: "News" },
];

export async function Header() {
  const user = await currentUser();
  const admin = isAdmin(user);
  return (
    <header className="site-header">
      <div className="container bar">
        <Link href="/" className="brand" aria-label="The Philippines by Foot — home">
          <img src={site.images.logoWhite} alt="The Philippines by Foot" width={114} height={64} />
        </Link>
        <nav className="nav" aria-label="Main">
          {links.map((l) => (
            <Link key={l.href} href={l.href}>{l.label}</Link>
          ))}
        </nav>
        <div className="header-actions">
          {user ? (
            <>
              {admin && <Link className="plain hide-sm" href="/admin">Admin</Link>}
              <Link className="plain hide-sm" href="/account">My walks</Link>
            </>
          ) : (
            <Link className="plain hide-sm" href="/signin">Sign in</Link>
          )}
          <Link href="/events" className="btn btn-cork btn-sm">Join a walk</Link>
          <details className="mobile-nav">
            <summary className="menu-toggle" aria-label="Open menu">Menu</summary>
            <div className="mobile-panel">
              {links.map((l) => (
                <Link key={l.href} href={l.href}>{l.label}</Link>
              ))}
              <Link href="/contact">Contact Us</Link>
              {user ? (
                <>
                  <Link href="/account">My walks</Link>
                  {admin && <Link href="/admin">Admin</Link>}
                </>
              ) : (
                <>
                  <Link href="/signin">Sign in</Link>
                  <Link href="/signup">Create an account</Link>
                </>
              )}
            </div>
          </details>
        </div>
      </div>
    </header>
  );
}

export async function Footer() {
  const user = await currentUser();
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-top">
          <div className="stack" style={{ maxWidth: 380 }}>
            <img src={site.images.seal} alt="The Philippines by Foot seal" width={120} height={120} style={{ width: 120, height: 120, objectFit: "contain" }} />
            <p style={{ color: "rgba(255,255,255,.8)", fontSize: 15 }}>
              A BIRKENSTOCK Walk Naturally movement — discovering the Philippines one step at a time.
            </p>
          </div>
          <div className="footer-cols">
            <div className="footer-col">
              <b>Explore</b>
              {links.map((l) => (
                <Link key={l.href} href={l.href}>{l.label}</Link>
              ))}
            </div>
            <div className="footer-col">
              <b>Connect</b>
              <Link href="/contact">Contact Us</Link>
              <a href={site.instagram} target="_blank" rel="noopener noreferrer">Instagram</a>
              <Link href="/partners#become-a-partner">Become a partner</Link>
            </div>
            <div className="footer-col">
              <b>Account</b>
              {user ? (
                <>
                  <Link href="/account">My walks</Link>
                  <form action={signOut}>
                    <button type="submit" style={{ background: "none", border: 0, padding: 0, color: "#fff", font: "inherit", cursor: "pointer" }}>Sign out</button>
                  </form>
                </>
              ) : (
                <>
                  <Link href="/signin">Sign in</Link>
                  <Link href="/signup">Create an account</Link>
                </>
              )}
            </div>
          </div>
        </div>
        <div className="footer-logos" aria-label="Co-presenters">
          {site.footerPartners.map((src) => (
            <img key={src} src={src} alt="" />
          ))}
        </div>
        <div className="footer-bottom">
          <span>© Copyright {new Date().getFullYear()}, The Philippines By Foot. All rights reserved.</span>
          <span className="row" style={{ gap: 24 }}>
            <a href={site.privacyUrl}>Privacy Policy</a>
            <a href={site.termsUrl}>Terms of Use</a>
          </span>
        </div>
      </div>
    </footer>
  );
}

export function Flash({ sp }: { sp: { error?: string | string[]; notice?: string | string[] } }) {
  const error = Array.isArray(sp.error) ? sp.error[0] : sp.error;
  const notice = Array.isArray(sp.notice) ? sp.notice[0] : sp.notice;
  if (!error && !notice) return null;
  return (
    <div className="container" role="status">
      <div className={`flash ${error ? "error" : "notice"}`}>{error || notice}</div>
    </div>
  );
}

export const Icon = {
  calendar: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M16 3v4M8 3v4M3 10h18" /></svg>,
  clock: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>,
  pin: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z" /><circle cx="12" cy="9.5" r="2.5" /></svg>,
  arrow: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>,
  insta: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r="1" fill="currentColor" /></svg>,
};
