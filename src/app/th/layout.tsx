import type { Viewport } from "next";
import type { ReactNode } from "react";
import { THAI_LANDING } from "@/lib/locales";
import "../globals.css";
import "../motion.css";
import "../demo-frame.css";
import "../scroll-motion.css";
import "../opening.css";
import "../together.css";
import "./thai.css";
// The fonts come after every CSS file: before globals.css, the build puts them in a file that / downloads too.
import { anuphan, prompt, spaceGrotesk, unbounded } from "./fonts";

const FONT_VARIABLES = [unbounded, spaceGrotesk, prompt, anuphan]
  .map(({ variable }) => variable)
  .join(" ");

// The keyboard of a phone makes the page smaller: the field of a demo and Close stay in view.
export const viewport: Viewport = { interactiveWidget: "resizes-content" };

export default function ThaiRootLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  return (
    <html
      lang={THAI_LANDING.languageTag}
      className={`${FONT_VARIABLES} font-sans antialiased`}
    >
      <body className="relative">{children}</body>
    </html>
  );
}
