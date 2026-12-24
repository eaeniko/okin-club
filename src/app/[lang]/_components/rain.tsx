"use client";

import {
  useEffect,
  useRef,
  useState,
  type ComponentType,
  type ReactNode,
} from "react";
import { useEffectsMode } from "@/lib/effects/use-effects-mode";

// Far enough for the code to be here before the person is.
const LOAD_AT = "600px";

type RainProps = Readonly<{ againText: string; children: ReactNode }>;

// The end of the page. The children, a row of Okis that stand still, are there until the rain starts, and in the modes
// without it. Its code only loads near the end of the page.
export function Rain({ againText, children }: RainProps) {
  const placeRef = useRef<HTMLDivElement>(null);
  const [Scene, setScene] = useState<ComponentType>();
  const [pours, setPours] = useState(0);
  const [mode] = useEffectsMode();
  const isAnime = mode === "anime";

  function load() {
    import("./rain-scene").then(
      (file) => {
        setScene(() => file.RainScene);
      },
      () => {
        // Without a connection the row of Okis stays: the button tries again.
      },
    );
  }

  useEffect(() => {
    if (!isAnime || !placeRef.current) return;
    const watcher = new IntersectionObserver(
      (entries) => {
        if (!entries.at(-1)?.isIntersecting) return;
        watcher.disconnect();
        load();
      },
      { rootMargin: LOAD_AT },
    );
    watcher.observe(placeRef.current);
    return () => {
      watcher.disconnect();
    };
  }, [isAnime]);

  return (
    <div
      ref={placeRef}
      className="full-bleed relative -mb-14 h-[clamp(20rem,48svh,28rem)] scene:-mb-18"
    >
      {/* A new key, a new rain. */}
      {isAnime && Scene ? <Scene key={pours} /> : children}
      <div className="pointer-events-none page-width absolute inset-x-0 top-0">
        <button
          type="button"
          onClick={() => {
            setPours(pours + 1);
            if (!Scene) load();
          }}
          className="anime-only pointer-events-auto min-h-12 cursor-pointer rounded-full bg-secondary px-6 font-semibold transition-colors hover:bg-foreground hover:text-background"
        >
          {againText}
        </button>
      </div>
    </div>
  );
}
