import type { Metadata, Viewport } from "next";
import { Fredoka, Unbounded } from "next/font/google";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { LANGUAGE_TAGS, LOCALES } from "@/lib/locales";
import "../globals.css";
import "../motion.css";
import { getDictionary, hasLocale } from "./dictionaries";
import { pageMetadata } from "./page-metadata";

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
const fredoka = Fredoka({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-fredoka",
});

// Only the languages below exist: any other first segment is a 404, with no page rendered on demand.
// eslint-disable-next-line @typescript-eslint/naming-convention -- Next.js reads this exact name
export const dynamicParams = false;

export function generateStaticParams() {
  return LOCALES.map((lang) => ({ lang }));
}

// The keyboard of a phone makes the page smaller: the field of a demo and Close stay in view.
export const viewport: Viewport = { interactiveWidget: "resizes-content" };

export async function generateMetadata({
  params,
}: Pick<LanguageLayoutProps, "params">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();

  return pageMetadata(lang, await getDictionary(lang));
}

export default async function RootLayout({
  children,
  params,
}: LanguageLayoutProps) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();

  return (
    <html
      lang={LANGUAGE_TAGS[lang]}
      className={`${unbounded.variable} ${fredoka.variable} font-sans antialiased`}
    >
      <body>{children}</body>
    </html>
  );
}
