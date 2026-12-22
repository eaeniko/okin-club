import { Oki } from "@/components/ui/oki";
import type { Dictionary } from "../dictionaries";
import type { NamedLink } from "../links";
import { SocialLinks } from "./social-links";

type SiteFooterProps = Readonly<{
  texts: Dictionary["footer"];
  supportLinks: NamedLink[];
}>;

export function SiteFooter({ texts, supportLinks }: SiteFooterProps) {
  return (
    <footer className="border-t border-border">
      <div className="page-width flex flex-col gap-6 pt-8 pb-24 lg:flex-row lg:items-center lg:justify-between">
        <p className="flex items-center gap-3 font-semibold">
          <Oki costume="base" className="w-12" />
          <span>{texts.madeBy}</span>
        </p>
        <div className="flex flex-col gap-4 lg:items-end">
          <SocialLinks label={texts.socialLinksLabel} />
          {supportLinks.map(({ name, href }) => (
            <p key={name} className="text-muted-foreground">
              <a
                href={href}
                className="inline-flex min-h-11 items-center rounded-lg font-semibold text-foreground underline underline-offset-4"
              >
                {texts.support.replace("{service}", name)}
              </a>{" "}
              <span>{texts.supportNote}</span>
            </p>
          ))}
        </div>
      </div>
    </footer>
  );
}
