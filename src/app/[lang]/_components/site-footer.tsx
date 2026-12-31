import { Oki } from "@/components/ui/oki";
import type { Dictionary } from "../dictionaries";
import {
  AUTHOR_ON_X,
  DISCORD_URL,
  SOURCE_CODE_URL,
  type NamedLink,
} from "../links";
import { CurrentYear } from "./current-year";
import { SocialLinks } from "./social-links";

type SiteFooterProps = Readonly<{
  texts: Dictionary["footer"];
  supportLinks: NamedLink[];
  discordUrl?: string;
}>;

const INLINE_LINK =
  "inline-flex min-h-11 items-center rounded-lg text-foreground underline underline-offset-4";

export function SiteFooter({
  texts,
  supportLinks,
  discordUrl = DISCORD_URL,
}: SiteFooterProps) {
  const [beforeYear, afterYear] = texts.rights.split("{year}");

  return (
    <footer className="border-t border-border">
      <div className="page-width flex flex-col gap-6 pt-8 lg:flex-row lg:items-center lg:justify-between">
        <p className="flex items-center gap-3 font-semibold">
          {/* Its own pace: the Oki of "Follow along" is right above. */}
          <Oki
            costume="base"
            className="w-12 [--oki-blink:6.1s] [--oki-breath:3.1s]"
          />
          <span>
            {texts.madeBy}{" "}
            <a href={AUTHOR_ON_X.href} className={INLINE_LINK}>
              {AUTHOR_ON_X.name}
            </a>
          </span>
        </p>
        <div className="flex flex-col gap-4 lg:items-end">
          <SocialLinks label={texts.socialLinksLabel} discordUrl={discordUrl} />
          {supportLinks.map(({ name, href }) => (
            <p key={name} className="text-muted-foreground">
              <a href={href} className={`${INLINE_LINK} font-semibold`}>
                {texts.support.replace("{service}", name)}
              </a>{" "}
              <span>{texts.supportNote}</span>
            </p>
          ))}
        </div>
      </div>
      <p className="page-width pt-6 pb-24 text-sm text-muted-foreground">
        {beforeYear}
        <CurrentYear builtIn={new Date().getFullYear()} />
        {afterYear}{" "}
        <a href={SOURCE_CODE_URL} className={INLINE_LINK}>
          {texts.openCode}
        </a>
      </p>
    </footer>
  );
}
