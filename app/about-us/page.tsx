import type { Metadata } from "next";
import Link from "next/link";
import { site } from "@/lib/site";

export const metadata: Metadata = { title: "About Us" };

export default function AboutPage() {
  return (
    <>
      <section className="page-hero">
        <div className="container">
          <p className="eyebrow">About us</p>
          <h1 style={{ marginTop: 10 }}>Let&apos;s walk.</h1>
        </div>
      </section>
      <section className="section">
        <div className="container split">
          <div className="stack" style={{ gap: 20 }}>
            <p className="prose">
              Grounded on our love to move and explore, “The Philippines by Foot” celebrates the country’s most uniquely different destinations, cuisine, culture, and heritage in the most natural way we Filipinos move.
            </p>
            <p className="prose">
              The movement seeks to immerse our community in the plethora of walk-worthy (and walkable!) locations that our country has to offer, nurturing a more intentional way of moving and enriching our passion for local travel and discovery.
            </p>
            <p className="prose">
              Made in partnership with the Department of Tourism’s Love the Philippines campaign, the Tourism Promotions Board Philippines (TPB), Primer Group of Companies, and BIRKENSTOCK, we’re transforming the way we move.
            </p>
            <div className="row" style={{ marginTop: 8 }}>
              <Link href="/events" className="btn btn-navy">Let&apos;s walk</Link>
              <Link href="/partners" className="btn btn-outline">Meet our partners</Link>
            </div>
          </div>
          <img src={site.images.walking} alt="Illustration of Filipinos walking together" className="rounded-img" style={{ background: "var(--navy)", padding: 24 }} />
        </div>
      </section>
    </>
  );
}
