"use client";

import { useEffect, useId } from "react";
import { EFFECTS_MODES, type EffectsMode } from "@/lib/effects/effects-mode";
import { startEffects, useEffectsMode } from "@/lib/effects/use-effects-mode";

type EffectsControlProps = Readonly<{
  texts: Record<EffectsMode | "label", string>;
}>;

// motion.css reads the class of the chosen radio, so the control works with JavaScript off.
export function EffectsControl({ texts }: EffectsControlProps) {
  const groupName = useId();
  const [currentMode, changeMode] = useEffectsMode();
  useEffect(startEffects, []);

  return (
    <fieldset className="flex items-center gap-2 text-sm max-[19rem]:text-xs">
      <legend className="float-left text-muted-foreground max-[22rem]:sr-only">
        {texts.label}
      </legend>
      <div className="flex rounded-full bg-secondary px-1 max-[19rem]:px-0">
        {EFFECTS_MODES.map((mode) => (
          <label
            key={mode}
            className="group relative flex min-h-11 cursor-pointer items-center"
          >
            <input
              type="radio"
              name={groupName}
              value={mode}
              checked={mode === currentMode}
              onChange={() => {
                changeMode(mode);
              }}
              // Firefox would bring the old choice back on a reload.
              autoComplete="off"
              className={`effects-${mode} peer absolute inset-x-0 inset-y-1 cursor-pointer appearance-none rounded-full max-[19rem]:outline-offset-1`}
            />
            <span className="relative rounded-full px-3 py-2 font-medium text-muted-foreground group-hover:text-foreground peer-checked:bg-foreground peer-checked:text-background peer-checked:forced-selected max-[19rem]:px-1">
              {texts[mode]}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
