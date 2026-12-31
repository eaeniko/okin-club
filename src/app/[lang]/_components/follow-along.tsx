import { Oki } from "@/components/ui/oki";
import { SectionTitle } from "@/components/ui/section-title";
import type { Dictionary } from "../dictionaries";
import { DISCORD_URL, OKIN_ON_X_URL } from "../links";

const TITLE_ID = "follow-along-title";
const BUTTON =
  "press inline-flex min-h-12 items-center rounded-full px-6 font-semibold";

export function FollowAlong({
  texts,
  discordUrl = DISCORD_URL,
}: Readonly<{ texts: Dictionary["followAlong"]; discordUrl?: string }>) {
  return (
    <section
      aria-labelledby={TITLE_ID}
      className="flex flex-col items-start gap-6 scene:flex-row scene:items-center scene:gap-12"
    >
      <Oki costume="base" className="scroll-oki w-28 flex-none scene:w-44" />
      <div className="flex flex-col items-start gap-4">
        <SectionTitle id={TITLE_ID}>{texts.title}</SectionTitle>
        <p className="max-w-140 text-lg text-pretty text-muted-foreground">
          {texts.text}
        </p>
        <div className="mt-1 flex flex-wrap gap-3">
          <a
            href={OKIN_ON_X_URL}
            className={`${BUTTON} bg-foreground text-background hover:bg-muted-foreground`}
          >
            {texts.xLink}
          </a>
          <a
            href={discordUrl}
            className={`${BUTTON} bg-secondary hover:bg-foreground hover:text-background`}
          >
            {texts.discordLink}
          </a>
        </div>
      </div>
    </section>
  );
}
