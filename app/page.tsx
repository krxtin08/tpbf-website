import Link from "next/link";
import { site } from "@/lib/site";
import { latestNews, pastEvents, upcomingEvents } from "@/lib/data";
import { EventMeta, NewsCard, slotsLeft } from "@/components/Cards";
import { Flash, Icon } from "@/components/Chrome";
import { formatShortDate } from "@/lib/format";

type SP = Promise<{ error?: string; notice?: string }>;

export default async function Home({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const [upcoming, past, news] = await Promise.all([upcomingEvents(3), pastEvents(2), latestNews(3)]);
  const next = upcoming[0];
  const featured = next ?? past[0];
  const side = (next ? upcoming.slice(1, 3) : past.slice(1, 3));

  return (
    <>
      <Flash sp={sp} />
      {/* HERO */}
      <section className="hero">
        <div className="container hero-grid">
          <div className="hero-copy">
            <p className="eyebrow">Birkenstock Walk Naturally</p>
            <h1 className="h-display">The best way to experience the Philippines is to walk it.</h1>
            <p className="lead">Stay active, connect with communities, and discover destinations across the country — one step at a time.</p>
            <div className="row" style={{ gap: 14 }}>
              <Link href="/events" className="btn btn-cork">Book your next walk {Icon.arrow}</Link>
              <a href="https://thephilippinesbyfoot.com/media/BIRKENSTOCK_TPBF_AVP_FINAL_DESKTOP.f9b23be7.mp4" target="_blank" rel="noopener noreferrer" className="btn btn-outline-light">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4.5v15l13-7.5z" /></svg> Watch the film
              </a>
            </div>
          </div>
          <div className="hero-media">
            <img src={site.images.hero} alt="Walkers on a city street in Manila" />
            <div className="next-card">
              <span className="eyebrow" style={{ fontSize: 12 }}>{next ? "Next leg" : "Latest walk"}</span>
              {featured ? (
                <>
                  <strong style={{ fontSize: 22 }}>{featured.title}</strong>
                  <span className="muted" style={{ fontSize: 15 }}>{featured.location} · {formatShortDate(featured.starts_at)}</span>
                  <Link href={next ? `/events/${next.slug}` : "/events"} style={{ fontWeight: 700, marginTop: 4 }}>
                    {next ? "Reserve a slot →" : "See upcoming walks →"}
                  </Link>
                </>
              ) : (
                <strong style={{ fontSize: 20 }}>New walks are coming soon</strong>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* HOW TO JOIN */}
      <section className="section">
        <div className="container stack" style={{ gap: 48 }}>
          <h2 className="h-section" style={{ color: "var(--navy)" }}>Up for a walk? Here&apos;s how to join.</h2>
          <div className="grid">
            <div className="step"><span className="num">01</span><h3 style={{ fontSize: 22 }}>Pick a destination</h3><p className="muted">Browse upcoming walks across the Philippines and find the leg that fits your schedule.</p></div>
            <div className="step"><span className="num">02</span><h3 style={{ fontSize: 22 }}>Create an account &amp; book</h3><p className="muted">Sign up in a minute and reserve your slot. Your booking shows up under My walks.</p></div>
            <div className="step"><span className="num">03</span><h3 style={{ fontSize: 22 }}>Walk with the community</h3><p className="muted">Explore at an easy pace, meet fellow walkers, and share your steps with #ThePhilippinesbyFoot.</p></div>
          </div>
        </div>
      </section>

      {/* ABOUT */}
      <section style={{ paddingBottom: 96 }}>
        <div className="container split">
          <img src={site.images.walking} alt="Illustration of Filipinos walking together" className="rounded-img" style={{ background: "var(--navy)", padding: 24 }} />
          <div className="stack" style={{ gap: 20 }}>
            <p className="eyebrow">About the movement</p>
            <h2 className="h-section">Comfort, culture and community — on foot.</h2>
            <p className="lead">Grounded in our love for the most natural way we Filipinos move, this movement is a celebration of comfort, culture, and our diverse community.</p>
            <Link href="/about-us" className="link-underline" style={{ alignSelf: "flex-start" }}>Learn more about us</Link>
          </div>
        </div>
      </section>

      {/* EVENTS */}
      <section className="section bg-white">
        <div className="container stack" style={{ gap: 40 }}>
          <div className="row between" style={{ alignItems: "flex-end", gap: 20 }}>
            <div className="stack" style={{ gap: 12, maxWidth: 640 }}>
              <h2 className="h-big">Where to next?</h2>
              <p className="lead" style={{ color: "var(--muted)" }}>Discover the country&apos;s most walk-worthy spots and immerse yourself in a celebration of culture.</p>
            </div>
            <Link href="/events" className="btn btn-outline">See all events</Link>
          </div>
          {featured ? (
            <div className="featured">
              <article className="card main">
                {featured.image_url && <img className="cover" src={featured.image_url} alt="" style={{ aspectRatio: "16/9" }} />}
                <div className="card-body" style={{ padding: "28px 32px 32px", gap: 12 }}>
                  <span className="tag">{next ? "Featured walk" : "Previous walk"}</span>
                  <h3 style={{ fontSize: 32, fontWeight: 800 }}>{featured.title}</h3>
                  <EventMeta e={featured} />
                  {next && slotsLeft(next) !== null && <span style={{ fontWeight: 600 }}>{slotsLeft(next)} slots left</span>}
                  <Link href={`/events/${featured.slug}`} className="btn btn-white" style={{ alignSelf: "flex-start", marginTop: 8 }}>
                    {next ? "Book now" : "View walk"}
                  </Link>
                </div>
              </article>
              <div className="side">
                {side.map((e) => (
                  <article key={e.id} className="card">
                    {e.image_url && <img className="cover" src={e.image_url} alt="" style={{ aspectRatio: "16/7" }} />}
                    <div className="card-body">
                      <span className="eyebrow" style={{ fontSize: 12 }}>{next ? "Coming up" : "Previous walk"}</span>
                      <h3 style={{ fontSize: 22, fontWeight: 800 }}><Link href={`/events/${e.slug}`} style={{ color: "inherit", textDecoration: "none" }}>{e.title}</Link></h3>
                      <span className="muted">{e.location} · {formatShortDate(e.starts_at)}</span>
                    </div>
                  </article>
                ))}
                {side.length < 2 && (
                  <div className="card" style={{ padding: 24 }}>
                    <strong style={{ fontSize: 20, color: "var(--navy)" }}>New walks are coming soon</strong>
                    <p className="muted">Follow us on Instagram to hear about the next leg first.</p>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="empty">New walks are coming soon.</div>
          )}
        </div>
      </section>

      {/* COMMUNITY */}
      <section className="section">
        <div className="container stack" style={{ gap: 40 }}>
          <div className="row between" style={{ alignItems: "flex-end", gap: 20 }}>
            <div className="stack" style={{ gap: 10 }}>
              <p className="eyebrow">Our community</p>
              <h2 className="h-section">#ThePhilippinesbyFoot</h2>
            </div>
            <a href={site.instagram} target="_blank" rel="noopener noreferrer" className="btn btn-navy">{Icon.insta} Join the movement</a>
          </div>
          <div className="gallery">
            {site.images.community.map((src, i) => (
              <img key={src} src={src} alt={`Walkers from the community, photo ${i + 1}`} loading="lazy" />
            ))}
          </div>
        </div>
      </section>

      {/* PARTNERS */}
      <section className="partners-strip">
        <div className="container row between" style={{ padding: "40px 32px", gap: 28 }}>
          <span style={{ fontWeight: 700, color: "var(--navy)" }}>In partnership with</span>
          <div className="logo-row">
            {site.footerPartners.map((src) => <img key={src} src={src} alt="" />)}
          </div>
          <Link href="/partners#become-a-partner" style={{ fontWeight: 700 }}>Become a partner →</Link>
        </div>
      </section>

      {/* NEWS */}
      <section className="section">
        <div className="container stack" style={{ gap: 40 }}>
          <div className="row between" style={{ alignItems: "flex-end" }}>
            <h2 className="h-section">News &amp; stories</h2>
            <Link href="/feeds" style={{ fontWeight: 700 }}>See all news →</Link>
          </div>
          {news.length ? (
            <div className="grid">{news.map((n) => <NewsCard key={n.id} n={n} />)}</div>
          ) : (
            <div className="empty">News is on its way.</div>
          )}
        </div>
      </section>

      {/* CTA */}
      <section style={{ paddingBottom: 96 }}>
        <div className="container">
          <div className="cta-band">
            <div className="stack" style={{ gap: 12, maxWidth: 620 }}>
              <h2 style={{ fontSize: "clamp(36px, 4.5vw, 52px)", fontWeight: 800, letterSpacing: "-0.02em" }}>Up for a walk? Join the next leg.</h2>
              <p style={{ fontSize: 18 }}>Create a free account to book walks and explore more walkable places the country has to offer.</p>
            </div>
            <div className="row" style={{ gap: 14 }}>
              <Link href="/events" className="btn btn-navy">Book now</Link>
              <Link href="/signup" className="btn btn-outline">Create an account</Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
