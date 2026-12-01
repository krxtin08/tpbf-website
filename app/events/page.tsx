import type { Metadata } from "next";
import { pastEvents, upcomingEvents } from "@/lib/data";
import { EventCard } from "@/components/Cards";
import { Flash } from "@/components/Chrome";
import { site } from "@/lib/site";

export const metadata: Metadata = { title: "Events" };

export default async function EventsPage({ searchParams }: { searchParams: Promise<{ error?: string; notice?: string }> }) {
  const sp = await searchParams;
  const [upcoming, past] = await Promise.all([upcomingEvents(), pastEvents()]);
  return (
    <>
      <section className="page-hero">
        <div className="container">
          <p className="eyebrow">Events</p>
          <h1 style={{ marginTop: 10 }}>Where to next?</h1>
          <p>#ThePhilippinesbyFoot to discover the country&apos;s most walk-worthy spots and immerse yourself in a celebration of culture.</p>
        </div>
      </section>
      <img src={site.images.eventsBanner} alt="Intramuros street at sunset" className="banner-img" />
      <Flash sp={sp} />
      <section className="section-sm">
        <div className="container stack" style={{ gap: 28 }}>
          <h2 className="h-section" style={{ color: "var(--navy)" }}>Upcoming walks</h2>
          {upcoming.length ? (
            <div className="grid">{upcoming.map((e) => <EventCard key={e.id} e={e} />)}</div>
          ) : (
            <div className="empty">
              <strong style={{ color: "var(--navy)", fontSize: 20 }}>New walks are coming soon.</strong>
              <p style={{ marginTop: 6 }}>
                Follow <a href={site.instagram} target="_blank" rel="noopener noreferrer">@thephilippinesbyfoot</a> to hear about the next leg first.
              </p>
            </div>
          )}
        </div>
      </section>
      {past.length > 0 && (
        <section className="section-sm" style={{ paddingBottom: 96 }}>
          <div className="container stack" style={{ gap: 28 }}>
            <h2 className="h-section">Previous walks</h2>
            <div className="grid">{past.map((e) => <EventCard key={e.id} e={e} past />)}</div>
          </div>
        </section>
      )}
    </>
  );
}
