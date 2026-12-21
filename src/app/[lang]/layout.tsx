import type { Metadata } from "next";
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

export async function generateMetadata({
  params,
}: Pick<LanguageLayoutProps, "params">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const { pageTitle, pageDescription } = await getDictionary(lang);

  return pageMetadata(lang, pageTitle, pageDescription);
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
      className={`${unbounded.variable} ${fredoka.variable} scheme-dark bg-background font-sans text-foreground antialiased`}
    >
      <body>{children}</body>
    </html>
  );
}
