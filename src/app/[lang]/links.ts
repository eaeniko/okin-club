export type NamedLink = { name: string; href: string };

export const DISCORD_URL = "https://discord.gg/f4N4YagkNQ";
export const OKIN_ON_X_URL = "https://x.com/okinclub";

export const AUTHOR_ON_X: NamedLink = {
  name: "@eaeniko",
  href: "https://x.com/eaeniko",
};
export const SOURCE_CODE_URL = "https://github.com/eaeniko/okin-club";

export function socialLinks(discordUrl: string): NamedLink[] {
  return [
    { name: "Discord", href: discordUrl },
    { name: "GitHub", href: "https://github.com/eaeniko" },
    { name: "YouTube", href: "https://www.youtube.com/@eaeniko" },
    { name: "X", href: AUTHOR_ON_X.href },
    { name: "Instagram", href: "https://www.instagram.com/eaeniko/" },
    { name: "LinkedIn", href: "https://www.linkedin.com/in/eaeniko/" },
  ];
}

// Empty until the owner gives the address of the Ko-fi page (P-047).
export const SUPPORT_LINKS: NamedLink[] = [];
