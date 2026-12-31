import { socialLinks } from "../links";

type SocialLinksProps = Readonly<{ label: string; discordUrl: string }>;

export function SocialLinks({ label, discordUrl }: SocialLinksProps) {
  return (
    <nav aria-label={label} className="flex flex-wrap gap-2.5">
      {socialLinks(discordUrl).map(({ name, href }) => (
        <a
          key={name}
          href={href}
          className="inline-flex min-h-12 items-center rounded-full bg-secondary px-5.5 font-semibold hover:bg-foreground/20"
        >
          {name}
        </a>
      ))}
    </nav>
  );
}
