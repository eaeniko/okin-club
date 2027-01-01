import type { Viewport } from "next";
import { Space_Grotesk, Unbounded } from "next/font/google";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { LANGUAGE_TAGS, LOCALES } from "@/lib/locales";
import "../globals.css";
import "../motion.css";
import "../demo-frame.css";
import "../scroll-motion.css";
import "../opening.css";
import "../together.css";
import { hasLocale } from "./dictionaries";

// Written out instead of Next's global LayoutProps: that one is generated, and lint runs before it
// exists on a clean machine (CI).
type LanguageLayoutProps = Readonly<{
  children: ReactNode;
  params: Promise<{ lang: string }>;
}>;

const unbounded = Unbounded({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-unbounded",
});
const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-space-grotesk",
});

// Only the languages below exist: any other first segment is a 404, with no page rendered on demand.
// eslint-disable-next-line @typescript-eslint/naming-convention -- Next.js reads this exact name
export const dynamicParams = false;

export function generateStaticParams() {
  return LOCALES.map((lang) => ({ lang }));
}

// The keyboard of a phone makes the page smaller: the field of a demo and Close stay in view.
export const viewport: Viewport = { interactiveWidget: "resizes-content" };

export default async function RootLayout({
  children,
  params,
}: LanguageLayoutProps) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();

  return (
    <html
      lang={LANGUAGE_TAGS[lang]}
      className={`${unbounded.variable} ${spaceGrotesk.variable} font-sans antialiased`}
    >
      <body className="relative">{children}</body>
    </html>
  );
}
