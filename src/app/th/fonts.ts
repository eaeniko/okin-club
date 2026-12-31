import { Anuphan, Prompt, Space_Grotesk, Unbounded } from "next/font/google";

// The fonts of the site have no Thai letters, so each one has a partner that has them (thai.css). The first two are the
// ones of [lang]/layout.tsx, and only the name of the variable differs: these classes come after thai.css, so with the names of
// the site they would win over its lists, and the Thai partner would be lost. No CSS reads the two new names. The reserve font
// of next/font stays on: without it the build writes a second copy of each Latin file, and this page would download both.
export const unbounded = Unbounded({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-unbounded-latin",
});
export const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-space-grotesk-latin",
});
export const prompt = Prompt({
  subsets: ["thai"],
  weight: "800",
  display: "swap",
  variable: "--font-prompt",
});
// Optional, not swap: coming late, this font made the page jump over the limit. Now a visit where it is late keeps the letters
// of the system to the end (specs/016-thai-landing/spec.md, "Decisions").
export const anuphan = Anuphan({
  subsets: ["thai"],
  display: "optional",
  variable: "--font-anuphan",
});
