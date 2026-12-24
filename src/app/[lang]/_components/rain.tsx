"use client";

import {
  useEffect,
  useRef,
  useState,
  type ComponentType,
  type RefObject,
  type ReactNode,
} from "react";
import { useEffectsMode } from "@/lib/effects/use-effects-mode";

// Far enough for the code to be here before the person is.
const LOAD_AT = "600px";

type SceneProps = Readonly<{
  pitRef: RefObject<HTMLElement | null>;
  pours: number;
}>;
type RainProps = Readonly<{ againText: string; children: ReactNode }>;

// The end of the page. The children, five Okis, stand on its floor in every mode: the rain moves them and never takes them
// away. Its code only loads near the end of the page.
export function Rain({ againText, children }: RainProps) {
  const placeRef = useRef<HTMLDivElement>(null);
  const pitRef = useRef<HTMLDivElement>(null);
  const [Scene, setScene] = useState<ComponentType<SceneProps>>();
  const [pours, setPours] = useState(0);
  const [mode] = useEffectsMode();
  const isAnime = mode === "anime";

  function load() {
    import("./rain-scene").then(
      (file) => {
        setScene(() => file.RainScene);
      },
      () => {
        // Without a connection the Okis just stand: the button tries again.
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
      // Back in Anime, the rain waits for the floor again.
      setPours(0);
    };
  }, [isAnime]);

  return (
    <div
      ref={placeRef}
      className="full-bleed relative -mb-14 h-[clamp(20rem,48svh,28rem)] scene:-mb-18"
    >
      {/* Only for the eye and the mouse, so it is hidden from a screen reader and takes no focus. */}
      <div
        ref={pitRef}
        aria-hidden="true"
        className="absolute inset-0 overflow-clip data-raining:touch-manipulation data-raining:select-none"
      >
        {children}
        {isAnime && Scene ? <Scene pitRef={pitRef} pours={pours} /> : null}
      </div>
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
