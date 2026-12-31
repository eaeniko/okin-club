import type { ReactNode } from "react";

// How to draw a running text: a page in a language that browsers break in the wrong place marks its words.
export type RenderText = (text: string) => ReactNode;
