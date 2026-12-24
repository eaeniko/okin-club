"use client";

import { useSyncExternalStore } from "react";

const readYear = () => new Date().getFullYear();
// Nobody keeps the page open waiting for the new year: reading it once is enough.
const subscribe = () => () => undefined;

// The page is made at build time, so the year in it can be an old one: the visitor's own clock corrects it.
export function CurrentYear({ builtIn }: Readonly<{ builtIn: number }>) {
  return useSyncExternalStore(subscribe, readYear, () => builtIn);
}
