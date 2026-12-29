import { EffectsControl } from "@/components/ui/effects-control";
import { DemoPanel } from "../demo-panel";
import type { EffectsTexts } from "../demo-registry";
import { AchievementsTab } from "./achievements-tab";
import { ACHIEVEMENTS_TEXTS } from "./achievements-texts";
import { HeroTab } from "./hero-tab";
import { ModeTab } from "./mode-tab";
import { ProgressCard } from "./progress-card";
import { TODAY_TEXTS } from "./today-texts";
import { useLitAct, type LitActOptions } from "./use-lit-act";

type ProfileProps = LitActOptions & Readonly<{ effectsTexts: EffectsTexts }>;

function Profile({ effectsTexts, ...options }: ProfileProps) {
  const act = useLitAct(options);
  const { locale, state } = options;

  return (
    // At 195 px the three words of the effects are 4 px wider than the room of the panel.
    <div className="flex flex-col gap-8 @max-[22rem]/app:-mx-1">
      <ProgressCard locale={locale} state={state} />
      <HeroTab locale={locale} state={state} onAct={act} />
      <ModeTab locale={locale} state={state} onAct={act} />
      <div className="flex flex-col gap-4">
        <h3 className="text-xl font-semibold">
          {ACHIEVEMENTS_TEXTS[locale].title}
        </h3>
        <AchievementsTab locale={locale} state={state} />
      </div>
      <EffectsControl texts={effectsTexts} />
    </div>
  );
}

// What the screens Hero, Mode and Achievements had, and the effects, one under the other, until the profile of spec 015 (task 9 of its plan).
export function ProfilePanel({
  onClose,
  ...props
}: ProfileProps & Readonly<{ onClose: () => void }>) {
  const { profile, close } = TODAY_TEXTS[props.locale];
  return (
    <DemoPanel
      app="lit"
      locale={props.locale}
      title={profile}
      closeText={close}
      onClose={onClose}
    >
      <Profile {...props} />
    </DemoPanel>
  );
}
