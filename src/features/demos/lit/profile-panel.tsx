import { useState } from "react";
import { EFFECTS_MODES, type EffectsMode } from "@/lib/effects/effects-mode";
import { useEffectsMode } from "@/lib/effects/use-effects-mode";
import { DemoPanel } from "../demo-panel";
import type { EffectsTexts } from "../demo-registry";
import { ACHIEVEMENTS_TEXTS } from "./achievements-texts";
import { FreeDays, nameFreeDays } from "./free-days";
import {
  ACHIEVEMENTS_ICON,
  EFFECTS_ICON,
  MODE_ICON,
  WHEN_ICON,
} from "./lit-icons";
import { ACHIEVEMENTS, countAchievements } from "./lit-progress";
import { LIT_TEXTS } from "./lit-texts";
import { ModeChoice } from "./mode-choice";
import { OptionChoices } from "./option-choices";
import { OptionRow } from "./option-row";
import { ProfileSummary } from "./profile-summary";
import { PROFILE_TEXTS } from "./profile-texts";
import { TODAY_TEXTS } from "./today-texts";
import { useLitAct, type LitActOptions } from "./use-lit-act";

type ProfilePage = "freeDays" | "mode" | "effects";
type ProfileRow = ProfilePage | "achievements";
type EffectsState = Readonly<{
  effects: EffectsMode;
  onEffects: (mode: EffectsMode) => void;
}>;

type ProfileProps = LitActOptions & Readonly<{ effectsTexts: EffectsTexts }>;

function readRows(
  { locale, state, effectsTexts }: ProfileProps,
  effects: EffectsMode,
) {
  const { mode, modes } = LIT_TEXTS[locale];
  return [
    {
      row: "achievements",
      icon: ACHIEVEMENTS_ICON,
      name: ACHIEVEMENTS_TEXTS[locale].title,
      value: TODAY_TEXTS[locale].row.countOf(
        countAchievements(state),
        ACHIEVEMENTS.length,
      ),
    },
    {
      row: "freeDays",
      icon: WHEN_ICON,
      name: PROFILE_TEXTS[locale].freeDays,
      value: nameFreeDays(locale, state.pace),
    },
    {
      row: "mode",
      icon: MODE_ICON,
      name: mode,
      value: modes[state.pace.mode],
    },
    {
      row: "effects",
      icon: EFFECTS_ICON,
      name: effectsTexts.label,
      value: effectsTexts[effects],
    },
  ] as const;
}

type ProfilePagesProps = ProfileProps &
  EffectsState &
  Readonly<{
    // With none, the person and the rows.
    page: ProfilePage | null;
    lastRow: ProfileRow | null;
    onOpen: (row: ProfileRow) => void;
    onBack: () => void;
  }>;

// Inside the panel, so what an action did is drawn over it and said.
function ProfilePages({
  effects,
  onEffects,
  page,
  lastRow,
  onOpen,
  onBack,
  ...props
}: ProfilePagesProps) {
  const { locale, state, effectsTexts } = props;
  const parts = { locale, state, onAct: useLitAct(props) };
  switch (page) {
    case "freeDays":
      return <FreeDays {...parts} />;
    case "mode":
      return <ModeChoice {...parts} />;
    case "effects":
      return (
        <OptionChoices
          label={effectsTexts.label}
          choices={EFFECTS_MODES.map((value) => ({
            value,
            name: effectsTexts[value],
          }))}
          chosen={[effects]}
          onChoose={(chosen) => {
            onEffects(chosen);
            onBack();
          }}
        />
      );
    case null:
      return (
        <div className="-mx-2 flex flex-col gap-5 px-2">
          <ProfileSummary {...parts} />
          <div className="-mx-2 flex flex-col">
            {readRows(props, effects).map(({ row, icon, name, value }) => (
              <OptionRow
                key={row}
                icon={icon}
                name={name}
                value={value}
                isLast={row === lastRow}
                onOpen={() => {
                  onOpen(row);
                }}
              />
            ))}
          </div>
        </div>
      );
  }
}

// About the person, behind the level. What a row opens takes the place of the first page, never over it.
export function ProfilePanel({
  onClose,
  onAchievements,
  isFromAchievements,
  ...props
}: ProfileProps &
  Readonly<{
    onClose: () => void;
    // They have a screen of their own: the caller takes the panel away.
    onAchievements: () => void;
    // Opened again from that screen: the focus goes to its row.
    isFromAchievements: boolean;
  }>) {
  const { profile, close } = TODAY_TEXTS[props.locale];
  const [effects, setEffects] = useEffectsMode();
  const [page, setPage] = useState<ProfilePage | null>(null);
  const [lastRow, setLastRow] = useState<ProfileRow | null>(
    isFromAchievements ? "achievements" : null,
  );
  const title = readRows(props, effects).find(({ row }) => row === page)?.name;

  function goBack() {
    setPage(null);
  }

  return (
    <DemoPanel
      app="lit"
      locale={props.locale}
      title={title ?? profile}
      closeText={close}
      onClose={onClose}
      onBack={page ? goBack : undefined}
    >
      <ProfilePages
        {...props}
        effects={effects}
        onEffects={setEffects}
        page={page}
        lastRow={lastRow}
        onOpen={(row) => {
          if (row === "achievements") {
            onAchievements();
            return;
          }
          setPage(row);
          setLastRow(row);
        }}
        onBack={goBack}
      />
    </DemoPanel>
  );
}
