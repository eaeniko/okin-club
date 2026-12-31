import { Anuphan, Prompt, Space_Grotesk, Unbounded } from "next/font/google";

// The fonts of the site have no Thai letters, so each one has a partner that has them (thai.css). The two of the site
// bring no fallback font here: it would come before the partner, and some have Thai letters of their own.
export const unbounded = Unbounded({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-unbounded-latin",
  adjustFontFallback: false,
});
export const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-space-grotesk-latin",
  adjustFontFallback: false,
});
export const prompt = Prompt({
  subsets: ["thai"],
  weight: "800",
  display: "swap",
  variable: "--font-prompt",
});
export const anuphan = Anuphan({
  subsets: ["thai"],
  display: "swap",
  variable: "--font-anuphan",
});
