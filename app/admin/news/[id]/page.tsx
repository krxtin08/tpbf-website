import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { newsById } from "@/lib/data";
import { toManilaInput } from "@/lib/format";
import { Flash } from "@/components/Chrome";
import { deleteNews, saveNews } from "@/app/actions";
import { AdminShell } from "../../AdminNav";

export const metadata: Metadata = { title: "Admin · Edit post", robots: { index: false } };

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ error?: string; notice?: string }> };

export default async function EditNews({ params, searchParams }: Props) {
  await requireAdmin();
  const { id } = await params;
  const sp = await searchParams;
  const isNew = id === "new";
  const n = isNew ? null : await newsById(Number(id));
  if (!isNew && !n) notFound();

  return (
    <AdminShell active="/admin/news" title={isNew ? "Write a post" : "Edit post"}>
      <Flash sp={sp} />
      <form action={saveNews} className="panel form wide" style={{ marginTop: 16 }}>
        {n && <input type="hidden" name="id" value={n.id} />}
        <div className="field"><label htmlFor="title">Headline</label><input id="title" name="title" required defaultValue={n?.title ?? ""} /></div>
        <div className="field"><label htmlFor="excerpt">Short intro</label><input id="excerpt" name="excerpt" defaultValue={n?.excerpt ?? ""} maxLength={400} /><span className="hint">Shown on the news cards.</span></div>
        <div className="field"><label htmlFor="body">Story</label><textarea id="body" name="body" defaultValue={n?.body ?? ""} style={{ minHeight: 280 }} /><span className="hint">Blank lines start new paragraphs.</span></div>
        <div className="two-col">
          <div className="field"><label htmlFor="image_url">Photo link</label><input id="image_url" name="image_url" type="url" defaultValue={n?.image_url ?? ""} placeholder="https://…" /></div>
          <div className="field"><label htmlFor="published_at">Date (Manila time)</label><input id="published_at" name="published_at" type="datetime-local" defaultValue={toManilaInput(n?.published_at ?? new Date())} /></div>
        </div>
        <div className="field"><label htmlFor="slug">Page address (optional)</label><input id="slug" name="slug" defaultValue={n?.slug ?? ""} /></div>
        <label className="check"><input type="checkbox" name="published" defaultChecked={n?.published ?? true} /> Show on the website</label>
        <div className="row">
          <button className="btn btn-navy" type="submit">{isNew ? "Publish post" : "Save changes"}</button>
          {n && <Link className="btn btn-outline" href={`/feeds/${n.slug}`}>View page</Link>}
        </div>
      </form>
      {n && (
        <form action={deleteNews} style={{ marginTop: 24 }}>
          <input type="hidden" name="id" value={n.id} />
          <button className="btn btn-danger btn-sm" type="submit">Delete this post</button>
        </form>
      )}
    </AdminShell>
  );
}
