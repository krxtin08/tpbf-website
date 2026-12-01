import type { Metadata } from "next";
import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { latestNews } from "@/lib/data";
import { formatShortDate } from "@/lib/format";
import { Flash } from "@/components/Chrome";
import { AdminShell } from "../AdminNav";

export const metadata: Metadata = { title: "Admin · News", robots: { index: false } };

export default async function AdminNews({ searchParams }: { searchParams: Promise<{ error?: string; notice?: string }> }) {
  await requireAdmin();
  const sp = await searchParams;
  const news = await latestNews(500, true);
  return (
    <AdminShell active="/admin/news" title="News">
      <Flash sp={sp} />
      <div className="row between" style={{ margin: "16px 0" }}>
        <p className="muted">Posts appear on the homepage and the News page.</p>
        <Link href="/admin/news/new" className="btn btn-navy">+ Write a post</Link>
      </div>
      <div className="table-wrap">
        <table>
          <thead><tr><th>Headline</th><th>Date</th><th>Status</th></tr></thead>
          <tbody>
            {news.map((n) => (
              <tr key={n.id}>
                <td><Link href={`/admin/news/${n.id}`} style={{ fontWeight: 700 }}>{n.title}</Link></td>
                <td>{formatShortDate(n.published_at)}</td>
                <td>{n.published ? "Live" : "Hidden"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AdminShell>
  );
}
