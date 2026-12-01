import Link from "next/link";

const items = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/events", label: "Walks & bookings" },
  { href: "/admin/news", label: "News" },
  { href: "/admin/messages", label: "Messages" },
];

export function AdminShell({ active, title, children }: { active: string; title: string; children: React.ReactNode }) {
  return (
    <section className="section-sm" style={{ paddingBottom: 96 }}>
      <div className="container">
        <p className="eyebrow">Admin</p>
        <h1 style={{ fontSize: 40, fontWeight: 800, marginTop: 8 }}>{title}</h1>
        <nav className="admin-nav" aria-label="Admin">
          {items.map((i) => (
            <Link key={i.href} href={i.href} aria-current={active === i.href ? "page" : undefined}>{i.label}</Link>
          ))}
        </nav>
        {children}
      </div>
    </section>
  );
}
