import { HEXAGON_PATH } from "@/components/ui/character-shapes";
import { SectionTitle } from "@/components/ui/section-title";
import type { Dictionary } from "../dictionaries";
import { DISCORD_URL } from "../links";

const TITLE_ID = "ideas-title";

// The Oki in outline, asleep: an idea is not an app yet.
function SleepingOutline() {
  return (
    <svg
      aria-hidden="true"
      viewBox="16 12 88 96"
      className="w-12 flex-none fill-none stroke-brand-outline"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={HEXAGON_PATH} strokeWidth="3.5" strokeDasharray="8 8" />
      <path d="M43 62Q49 69 55 62M65 62Q71 69 77 62" strokeWidth="5" />
    </svg>
  );
}

export function Ideas({ texts }: Readonly<{ texts: Dictionary["ideas"] }>) {
  return (
    <section aria-labelledby={TITLE_ID} className="flex flex-col gap-4">
      <SectionTitle id={TITLE_ID}>{texts.title}</SectionTitle>
      <p className="max-w-165 text-lg text-pretty text-muted-foreground">
        {texts.lead}{" "}
        <a
          href={DISCORD_URL}
          className="rounded-lg text-foreground underline underline-offset-4 hover:no-underline"
        >
          {texts.discordLink}
        </a>
      </p>
      <ul className="mt-2 grid gap-3 scene:grid-cols-2 lg:grid-cols-3">
        {texts.items.map(({ title, text }) => (
          <li
            key={title}
            className="flex items-start gap-4 max-[19rem]:flex-col rounded-3xl border border-border bg-card p-5"
          >
            <SleepingOutline />
            <div className="flex min-w-0 flex-col gap-1">
              <h3 className="text-lg font-semibold">{title}</h3>
              <p className="text-pretty text-muted-foreground">{text}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
