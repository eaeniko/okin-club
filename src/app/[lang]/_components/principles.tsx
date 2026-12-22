import { SectionTitle } from "@/components/ui/section-title";
import type { Dictionary } from "../dictionaries";

const TITLE_ID = "principles-title";

export function Principles({
  texts,
}: Readonly<{ texts: Dictionary["principles"] }>) {
  return (
    <section aria-labelledby={TITLE_ID} className="flex flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <p className="text-lg text-muted-foreground">{texts.opening}</p>
        <SectionTitle id={TITLE_ID}>{texts.title}</SectionTitle>
      </div>
      <ul className="card-row-of-five mt-2 grid gap-3">
        {texts.items.map(({ title, text }) => (
          <li
            key={title}
            className="flex flex-col gap-2 rounded-3xl border border-border bg-card p-5"
          >
            <h3 className="text-lg leading-snug font-semibold text-balance">
              {title}
            </h3>
            <p className="text-pretty text-muted-foreground">{text}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
