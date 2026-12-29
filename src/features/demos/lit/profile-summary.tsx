import type { ReactNode } from "react";
import { Oki } from "@/components/ui/oki";
import { ActionButton } from "../action-button";
import { ProgressBar } from "../progress-bar";
import { RollingNumber } from "../rolling-number";
import { ATTRIBUTE_COLORS, AttributeTag } from "./attribute-tag";
import { ATTRIBUTES } from "./guess-attribute";
import { ProfileWeek } from "./profile-week";
import { EnergyBolt, RestMoon, StreakFlame } from "./lit-icons";
import { readStreak, takeRest } from "./lit-mode";
import { ENERGY_MAX, readEnergy, readToday } from "./lit-progress";
import { countTasksToLevel, readScore } from "./lit-state";
import type { LitStateProps, LitTabProps } from "./lit-tab-props";
import { LIT_TEXTS } from "./lit-texts";
import { PROFILE_TEXTS } from "./profile-texts";

const ICON = "size-5 flex-none";

// On the color of the app: what has that color in a drawing is dark here.
function LevelCard({ locale, state }: LitStateProps) {
  const { level: levelText, score: sayScore } = LIT_TEXTS[locale];
  const score = readScore(state.tasks);

  return (
    <section className="flex flex-col gap-4 rounded-3xl bg-product-button p-5 text-on-product [--color-product:var(--color-on-product)] forced-colors:[--color-product:CanvasText] @max-[19rem]/app:p-4">
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-1">
          <h4 className="font-brand text-[min(1.75rem,9cqi)] leading-tight font-extrabold">
            <span aria-hidden="true">
              {levelText} <RollingNumber value={score.level} />
            </span>
            <span className="sr-only">{sayScore(score)}</span>
          </h4>
          <p className="text-lg/6 font-semibold text-balance">
            {PROFILE_TEXTS[locale].toNextLevel(
              countTasksToLevel(score),
              score.level + 1,
            )}
          </p>
        </div>
        <Oki
          costume="lit"
          className="mt-1 mr-1 w-18 flex-none [--color-product:inherit] @max-[19rem]/app:hidden [--oki-blink:4.7s]! [--oki-breath:2.5s]!"
        />
      </div>
      <div className="[--color-secondary:color-mix(in_srgb,var(--color-on-product)_25%,transparent)]">
        <ProgressBar percent={score.xp} />
      </div>
    </section>
  );
}

type StatProps = Readonly<{
  name: string;
  icon: ReactNode;
  children: ReactNode;
}>;

function Stat({ name, icon, children }: StatProps) {
  return (
    <div className="flex flex-auto flex-col-reverse items-center text-center">
      {/* Small on a narrow phone: the plural of the last one would go to another line, and move what is under it. */}
      <dt className="text-sm text-muted-foreground @max-[24rem]/app:text-xs">
        {name}
      </dt>
      <dd className="flex items-center gap-1.5 text-xl font-semibold">
        {icon}
        <span>{children}</span>
      </dd>
    </div>
  );
}

function Stats({ locale, state }: LitStateProps) {
  const texts = PROFILE_TEXTS[locale];
  const { days, restsKept } = readStreak(readToday(state));

  return (
    <dl className="flex flex-wrap justify-center gap-x-2 gap-y-3">
      <Stat
        name={texts.streak}
        icon={<StreakFlame className={`${ICON} fill-streak`} />}
      >
        <RollingNumber value={days} />
      </Stat>
      <Stat
        name={texts.energy}
        icon={<EnergyBolt className={`${ICON} fill-product`} />}
      >
        <RollingNumber value={readEnergy(state.tasks)} />
        {`/${String(ENERGY_MAX)}`}
      </Stat>
      {state.pace.mode === "challenge" && (
        <Stat
          name={texts.restsKept(restsKept)}
          icon={<RestMoon className={`${ICON} fill-product`} />}
        >
          <RollingNumber value={restsKept} />
        </Stat>
      )}
    </dl>
  );
}

// For a day that did not work out. Where there is no rest to use, a line says why.
function RestDay({ locale, state, onAct }: LitTabProps) {
  const texts = PROFILE_TEXTS[locale];
  const { pace } = state;
  const today = readToday(state);
  const isUsed = today === "rest";

  function rest(button: HTMLButtonElement) {
    const next = { ...state, pace: takeRest(pace) };
    const { days, restsKept } = readStreak(readToday(next));
    onAct(button, next, {
      kind: "save",
      gain: `${String(days)} ${LIT_TEXTS[locale].days}`,
      message: texts.restResult(days, restsKept),
    });
  }

  if (pace.mode === "challenge" && (isUsed || today === "open"))
    return (
      // The room of two lines: on a narrow phone, only one of its two texts needs both.
      <div className="flex @max-[26rem]/app:*:min-h-12.5">
        <ActionButton
          label={
            isUsed ? texts.restUsed(readStreak(today).days) : texts.useRest
          }
          isOver={isUsed}
          quietIcon={<RestMoon className="size-5 flex-none fill-product" />}
          onAct={rest}
        />
      </div>
    );
  const { relaxedDay, doneDay, freeDay } = texts;
  const challengeDay = today === "done" ? doneDay : freeDay;
  return (
    <p className="text-center text-sm text-pretty text-muted-foreground">
      {pace.mode === "relaxed" ? relaxedDay : challengeDay}
    </p>
  );
}

function Attributes({ locale, state }: LitStateProps) {
  const texts = LIT_TEXTS[locale];
  const { attributes } = readScore(state.tasks);

  return (
    <section className="flex flex-col gap-2">
      <h4 className="text-sm font-semibold text-muted-foreground">
        {texts.attributesTitle}
      </h4>
      <dl className="grid grid-cols-2 gap-2 @max-[22rem]/app:grid-cols-1">
        {ATTRIBUTES.map((id) => {
          const { level, xp } = attributes[id];
          return (
            <div
              key={id}
              className="flex flex-wrap items-center justify-between gap-y-1.5 rounded-2xl bg-secondary p-3"
            >
              <dt className="flex">
                <AttributeTag attribute={id} name={texts.attributes[id]} />
              </dt>
              <dd className="text-sm">
                <span className="sr-only">{texts.level}</span> {level}{" "}
                <span className="sr-only">{`${String(xp)} XP`}</span>
              </dd>
              <dd
                aria-hidden="true"
                className={`w-full [--color-product:currentColor] [--color-secondary:var(--color-border)] *:h-1.5 ${ATTRIBUTE_COLORS[id]}`}
              >
                <ProgressBar percent={xp} />
              </dd>
            </div>
          );
        })}
      </dl>
    </section>
  );
}

// Who the person is in LIT: the first page of the profile, over its rows.
export function ProfileSummary(props: LitTabProps) {
  const { locale, state } = props;
  return (
    <>
      <LevelCard locale={locale} state={state} />
      <Stats locale={locale} state={state} />
      <ProfileWeek locale={locale} state={state} />
      <RestDay {...props} />
      <Attributes locale={locale} state={state} />
    </>
  );
}
