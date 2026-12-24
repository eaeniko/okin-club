"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type { AppId } from "@/lib/app-ids";
import { loadThings } from "@/lib/effects/draw-things";
import {
  createReactionEngine,
  type ReactionEngine,
} from "@/lib/effects/reaction-engine";
import { SOUND_WORDS, type Reaction } from "@/lib/effects/reaction-kinds";
import { createReactionRate } from "@/lib/effects/reaction-rate";
import { useEffectsMode } from "@/lib/effects/use-effects-mode";
import type { Locale } from "@/lib/locales";
import { StillGain, type StillGainValue } from "./still-gain";

type ShowReaction = (target: Element, reaction: Reaction) => void;
const ReactionContext = createContext<ShowReaction | null>(null);

// Gives the function that answers to an action: the button it came from and what happened.
export function useReaction(): ShowReaction {
  const react = useContext(ReactionContext);
  if (react === null) throw new Error("useReaction needs a <ReactionLayer>");
  return react;
}

type ReactionLayerProps = Readonly<{
  app: AppId;
  locale: Locale;
  children: ReactNode;
}>;

export function ReactionLayer({ app, locale, children }: ReactionLayerProps) {
  const [mode] = useEffectsMode();
  const isDrawn = mode === "anime";
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<ReactionEngine>(null);
  const lastIdRef = useRef(0);
  const [allowsDrawing] = useState(createReactionRate);
  const [announcement, setAnnouncement] = useState({ id: 0, message: "" });
  const [gains, setGains] = useState<readonly StillGainValue[]>([]);

  useEffect(() => {
    if (!isDrawn || !canvasRef.current) return;
    const engine = createReactionEngine(canvasRef.current, loadThings(app));
    engineRef.current = engine;
    return () => {
      engine.stop();
      engineRef.current = null;
    };
  }, [app, isDrawn]);

  const react = useCallback<ShowReaction>(
    (target, { kind, gain, message }) => {
      lastIdRef.current += 1;
      const id = lastIdRef.current;
      // A drawing with nothing to say does not silence the last result.
      if (message !== "") setAnnouncement({ id, message });
      // The newest reaction of a button takes the place of the one before.
      setGains((shown) => shown.filter((other) => other.target !== target));
      const engine = engineRef.current;
      if (engine && allowsDrawing(performance.now())) {
        engine.play(target, { kind, gain, word: SOUND_WORDS[locale][kind] });
        return;
      }
      engine?.stop(target);
      if (gain !== undefined)
        setGains((shown) => [...shown, { id, target, kind, gain }]);
    },
    [allowsDrawing, locale],
  );

  const removeGain = useCallback((id: number) => {
    setGains((shown) => shown.filter((other) => other.id !== id));
  }, []);

  return (
    <ReactionContext value={react}>
      {children}
      <p role="status" className="sr-only">
        {/* A new element each time: the same result twice is read twice. */}
        <span key={announcement.id}>{announcement.message}</span>
      </p>
      {gains.map((value) => (
        <StillGain key={value.id} value={value} onEnd={removeGain} />
      ))}
      {isDrawn && (
        <canvas
          ref={canvasRef}
          width={0}
          height={0}
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-20 size-full"
        />
      )}
    </ReactionContext>
  );
}
