import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { newsBySlug } from "@/lib/data";
import { formatDate } from "@/lib/format";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const n = await newsBySlug(slug);
  return { title: n?.title ?? "News", description: n?.excerpt ?? undefined };
}

export default async function NewsArticle({ params }: Props) {
  const { slug } = await params;
  const n = await newsBySlug(slug);
  if (!n) notFound();
  return (
    <article>
      <section className="page-hero" style={{ paddingBottom: 48 }}>
        <div className="container stack" style={{ gap: 14, maxWidth: 900 }}>
          <Link href="/feeds" style={{ color: "var(--cork)", fontWeight: 600, textDecoration: "none" }}>← All news</Link>
          <span style={{ color: "rgba(255,255,255,.8)" }}>{formatDate(n.published_at)}</span>
          <h1>{n.title}</h1>
          {n.excerpt && <p>{n.excerpt}</p>}
        </div>
      </section>
      <section className="section-sm" style={{ paddingBottom: 96 }}>
        <div className="container stack" style={{ gap: 28, maxWidth: 900 }}>
          {n.image_url && <img src={n.image_url} alt="" className="rounded-img" />}
          {n.body ? <div className="prose">{n.body}</div> : null}
        </div>
      </section>
    </article>
  );
}
