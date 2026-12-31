import { Anuphan, Prompt, Space_Grotesk, Unbounded } from "next/font/google";

// The fonts of the site have no Thai letters, so each one has a partner that has them (thai.css). The first two are the
// ones of [lang]/layout.tsx, and only the name of the variable differs: without its fallback font, the build writes a second
// copy of the same file, and this page would download both. No CSS reads their variables, which only tie them to the layout.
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
export const anuphan = Anuphan({
  subsets: ["thai"],
  display: "swap",
  variable: "--font-anuphan",
});
