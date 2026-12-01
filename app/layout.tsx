import type { Metadata, Viewport } from "next";
import "./globals.css";
import { Footer, Header } from "@/components/Chrome";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: { default: "The Philippines by Foot | Birkenstock Walk Naturally", template: "%s | The Philippines by Foot" },
  description:
    "Join the Birkenstock Walk Naturally events. Stay active, connect with communities, and discover destinations across the Philippines one step at a time.",
  icons: { icon: "https://thephilippinesbyfoot.com/favicon.ico" },
};

export const viewport: Viewport = { themeColor: "#0B2486" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link href="https://fonts.googleapis.com/css2?family=Figtree:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
      </head>
      <body>
        <Header />
        <main id="main">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
