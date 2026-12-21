import { SOCIAL_LINKS } from "../links";

export function SocialLinks({ label }: Readonly<{ label: string }>) {
  return (
    <nav aria-label={label} className="flex flex-wrap justify-center gap-3">
      {SOCIAL_LINKS.map(({ name, href }) => (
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
