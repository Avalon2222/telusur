import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import type { ReactNode } from "react";
import "./globals.css";

const sans = localFont({ src: "../fonts/hanken-grotesk.woff2", variable: "--font-sans", weight: "100 900", display: "swap" });
const serif = localFont({
  src: [
    { path: "../fonts/source-serif-4.woff2", weight: "200 900", style: "normal" },
    { path: "../fonts/source-serif-4-italic.woff2", weight: "200 900", style: "italic" },
  ],
  variable: "--font-serif",
  display: "swap",
});

const url = process.env.NEXT_PUBLIC_SITE_URL || (process.env.VERCEL ? "https://telusur.adfastones.com" : "http://localhost:3000");
const title = "Telusur · AI document assistant with sources";
const description =
  "Tanya SOP dan kebijakan kantor, dapat jawaban beserta pasal sumbernya. Demo asisten dokumen AI untuk klinik fiktif Klinik Arunika, bisa juga membaca PDF Anda sendiri. Ask your SOPs, get answers with the exact clause they came from.";

export const metadata: Metadata = {
  metadataBase: new URL(url),
  title,
  description,
  applicationName: "Telusur",
  alternates: { canonical: "/" },
  openGraph: { type: "website", siteName: "Telusur", title, description, url: "/", locale: "id_ID", alternateLocale: ["en_US"], images: [{ url: "/og.png", width: 1200, height: 630, alt: title }] },
  twitter: { card: "summary_large_image", title, description, images: ["/og.png"] },
  // Demo untuk bisnis fiktif, jadi tidak perlu muncul di mesin pencari.
  robots: { index: false, follow: false },
};

export const viewport: Viewport = { themeColor: "#f6f4ee", width: "device-width", initialScale: 1, viewportFit: "cover" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="id" className={`${sans.variable} ${serif.variable}`}>
      <body>{children}</body>
    </html>
  );
}
