import type { Metadata } from "next";
import {
  LANGUAGE_TAGS,
  LOCALES,
  LOCALE_PATHS,
  type Locale,
} from "@/lib/locales";
import "./globals.css";

export const metadata: Metadata = { title: "404 | Okin" };

// The address does not say the visitor's language, so the page speaks both.
const TEXTS: Record<Locale, { message: string; homeLink: string }> = {
  en: { message: "This page does not exist.", homeLink: "Go to the home page" },
  pt: {
    message: "Esta página não existe.",
    homeLink: "Ir para a página inicial",
  },
};

// Replaces Next.js's built-in 404, whose inline styles the site's policy blocks. It has no layout
// around it, so the brand fonts are not here.
export default function NotFound() {
  return (
    <main className="flex min-h-svh flex-col items-center justify-center gap-8 bg-background px-5 text-center font-[system-ui] text-foreground">
      <h1 className="text-display font-extrabold">404</h1>
      {LOCALES.map((locale) => (
        <div key={locale} lang={LANGUAGE_TAGS[locale]}>
          <p className="text-lg text-muted-foreground">
            {TEXTS[locale].message}
          </p>
          <a
            href={LOCALE_PATHS[locale]}
            className="inline-flex min-h-11 items-center font-semibold underline underline-offset-4"
          >
            {TEXTS[locale].homeLink}
          </a>
        </div>
      ))}
    </main>
  );
}
