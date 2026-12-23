import { HEXAGON_PATH } from "@/components/ui/character-shapes";
import { SectionTitle } from "@/components/ui/section-title";
import type { Dictionary } from "../dictionaries";
import { xPostLink } from "../x-post-link";

const TITLE_ID = "ideas-title";

// The Oki in outline: an idea is not an app yet. It sleeps until the page brings it to the middle of the screen.
function SleepingOutline() {
  return (
    <svg
      aria-hidden="true"
      viewBox="16 12 88 96"
      className="w-16 flex-none fill-none stroke-brand-outline max-[19rem]:w-10 scene:w-24"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={HEXAGON_PATH} strokeWidth="3.5" strokeDasharray="8 8" />
      <path
        d="M43 62Q49 69 55 62M65 62Q71 69 77 62"
        className="idea-asleep"
        strokeWidth="5"
      />
      <path
        d="M49 55V69M71 55V69"
        className="idea-awake stroke-foreground opacity-0"
        strokeWidth="8"
      />
    </svg>
  );
}

// A trail from one idea to the next: down the side on a phone, across each row on a larger screen.
export function Ideas({ texts }: Readonly<{ texts: Dictionary["ideas"] }>) {
  return (
    <section aria-labelledby={TITLE_ID} className="flex flex-col gap-4">
      <SectionTitle id={TITLE_ID}>{texts.title}</SectionTitle>
      <p className="max-w-140 text-lg text-pretty text-muted-foreground">
        {texts.lead}
      </p>
      <ul className="mt-4 grid grid-cols-1 scene:grid-cols-3 scene:gap-y-12">
        {texts.items.map(({ title, text }) => (
          <li
            key={title}
            className="idea group/idea flex gap-5 max-[19rem]:gap-3 scene:flex-col"
          >
            <div className="flex flex-none flex-col items-center gap-3 scene:w-full scene:flex-row">
              <SleepingOutline />
              <span className="idea-trail min-h-10 flex-1 border-l-3 border-dashed border-brand-outline group-last/idea:hidden scene:min-h-0 scene:border-t-3 scene:border-l-0 scene:mr-3" />
            </div>
            <div className="flex min-w-0 flex-col items-start gap-1 pb-8 scene:pr-8 scene:pb-0">
              <h3 className="text-xl font-semibold">{title}</h3>
              <p className="text-pretty text-muted-foreground">{text}</p>
              <a
                href={xPostLink(texts.post, title)}
                className="inline-flex min-h-11 items-center rounded-lg font-medium underline underline-offset-4 hover:no-underline"
              >
                {texts.wantThis}
                <span className="sr-only">{`: ${title}`}</span>
              </a>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
