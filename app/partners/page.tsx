import type { Metadata } from "next";
import { site } from "@/lib/site";
import { Flash } from "@/components/Chrome";
import { MessageForm } from "@/components/MessageForm";

export const metadata: Metadata = { title: "Our Partners" };

export default async function PartnersPage({ searchParams }: { searchParams: Promise<{ error?: string; notice?: string }> }) {
  const sp = await searchParams;
  return (
    <>
      <section className="page-hero">
        <div className="container">
          <p className="eyebrow">Our partners</p>
          <h1 style={{ marginTop: 10 }}>Walking alongside us</h1>
          <p>The Philippines by Foot is made possible with our partners who share in the same ambition of moving intentionally, choosing to walk alongside us every step of the way.</p>
        </div>
      </section>
      <section className="section">
        <div className="container stack" style={{ gap: 28 }}>
          <h2 className="h-section" style={{ color: "var(--navy)" }}>Co-presented by</h2>
          <div className="logo-grid">
            {site.partners.map((src) => (
              <div key={src}><img src={src} alt="" loading="lazy" /></div>
            ))}
          </div>
        </div>
      </section>
      <section id="become-a-partner" className="section bg-white" style={{ scrollMarginTop: 90 }}>
        <div className="container split" style={{ alignItems: "flex-start" }}>
          <div className="stack" style={{ gap: 16 }}>
            <p className="eyebrow">Become a partner</p>
            <h2 className="h-section">Walk with us</h2>
            <p className="lead">Brands, venues and communities who share our love for moving intentionally — tell us a little about you and how you&apos;d like to be part of the next leg.</p>
          </div>
          <div className="stack" style={{ gap: 0 }}>
            <Flash sp={sp} />
            <div style={{ height: 16 }} />
            <MessageForm kind="partner" />
          </div>
        </div>
      </section>
    </>
  );
}
