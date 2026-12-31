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
// Optional, not swap: with every font one second late, the page at 360 x 740 jumped 0.12 with swap, over the limit, and 0.047
// with optional. There the notice goes from three lines to two either way, when the Latin letters come; from 340 to 355 px only
// this font takes the line away. Measured in Chromium on a computer, whose Thai letters are the ones of Loma, wider than these;
// no phone was measured. Now a visit where the font does not come in time keeps the letters of the system to the end.
export const anuphan = Anuphan({
  subsets: ["thai"],
  display: "optional",
  variable: "--font-anuphan",
});
