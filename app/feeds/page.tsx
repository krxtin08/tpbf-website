import type { Metadata } from "next";
import { latestNews } from "@/lib/data";
import { NewsCard } from "@/components/Cards";

export const metadata: Metadata = { title: "News" };

export default async function NewsPage() {
  const news = await latestNews();
  return (
    <>
      <section className="page-hero">
        <div className="container">
          <p className="eyebrow">News</p>
          <h1 style={{ marginTop: 10 }}>News &amp; stories</h1>
          <p>Announcements and stories from the movement.</p>
        </div>
      </section>
      <section className="section">
        <div className="container">
          {news.length ? <div className="grid">{news.map((n) => <NewsCard key={n.id} n={n} />)}</div> : <div className="empty">News is on its way.</div>}
        </div>
      </section>
    </>
  );
}
