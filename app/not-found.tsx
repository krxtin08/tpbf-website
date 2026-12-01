import Link from "next/link";

export default function NotFound() {
  return (
    <section className="section">
      <div className="container stack" style={{ alignItems: "center", textAlign: "center", gap: 16 }}>
        <p className="eyebrow">404</p>
        <h1 className="h-section">Page not found</h1>
        <p className="muted">Lost? Let&apos;s bring you back home.</p>
        <Link className="btn btn-navy" href="/">Back to home</Link>
      </div>
    </section>
  );
}
