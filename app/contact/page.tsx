import type { Metadata } from "next";
import { Flash } from "@/components/Chrome";
import { MessageForm } from "@/components/MessageForm";
import { site } from "@/lib/site";

export const metadata: Metadata = { title: "Contact Us" };

export default async function ContactPage({ searchParams }: { searchParams: Promise<{ error?: string; notice?: string }> }) {
  const sp = await searchParams;
  return (
    <>
      <section className="page-hero">
        <div className="container">
          <p className="eyebrow">Contact us</p>
          <h1 style={{ marginTop: 10 }}>Say hello</h1>
          <p>Questions about a walk, your booking, or the movement? Send us a message and we&apos;ll reply by email.</p>
        </div>
      </section>
      <Flash sp={sp} />
      <section className="section">
        <div className="container split" style={{ alignItems: "flex-start" }}>
          <div className="panel"><MessageForm kind="contact" /></div>
          <div className="stack" style={{ gap: 14 }}>
            <h2 style={{ fontSize: 24, fontWeight: 800 }}>Other ways to reach us</h2>
            <p className="lead">Follow and message us on Instagram for the latest walks and community moments.</p>
            <a className="btn btn-outline" style={{ alignSelf: "flex-start" }} href={site.instagram} target="_blank" rel="noopener noreferrer">@thephilippinesbyfoot</a>
          </div>
        </div>
      </section>
    </>
  );
}
