import { SITE_URL } from "@/lib/locales";

const X_POST_ADDRESS = "https://x.com/intent/tweet";

// A plain link: X writes the post for the person, who can change it before sending. Nothing of X loads here.
export function xPostLink(textWithIdea: string, idea: string): string {
  const query = new URLSearchParams({
    text: textWithIdea.replace("{idea}", () => idea),
    url: SITE_URL,
  });
  return `${X_POST_ADDRESS}?${query.toString()}`;
}
