import { SectionTitle } from "@/components/ui/section-title";
import type { Dictionary } from "../dictionaries";
import { DISCORD_URL } from "../links";

const TITLE_ID = "waitlist-title";

export function Waitlist({
  texts,
}: Readonly<{ texts: Dictionary["waitlist"] }>) {
  return (
    <section
      aria-labelledby={TITLE_ID}
      className="flex flex-1 flex-col items-start gap-4 rounded-3xl border border-border bg-card p-6"
    >
      <SectionTitle id={TITLE_ID}>{texts.title}</SectionTitle>
      <button
        type="button"
        disabled
        className="min-h-12 cursor-not-allowed rounded-full border border-dashed border-brand-outline px-6 font-semibold text-muted-foreground"
      >
        {texts.soon}
      </button>
      <a
        href={DISCORD_URL}
        className="inline-flex min-h-11 items-center rounded-lg underline underline-offset-4 hover:no-underline"
      >
        {texts.discordLink}
      </a>
    </section>
  );
}
