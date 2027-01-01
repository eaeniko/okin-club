import type { Locale } from "@/lib/locales";
import { FIRST_CHOICE, listPosts } from "./forum-feed";
import { readPostTexts } from "./forum-post-texts";
import { SAMPLE_POSTS } from "./forum-posts";
import { countVotes } from "./forum-state";
import { FORUM_TEXTS } from "./forum-texts";
import { VoteArrow } from "./vote-arrow";

const SHOWN_POSTS = 3;
const ARROW = "size-7 rounded-lg p-1";

export function ForumShowcase({ locale }: Readonly<{ locale: Locale }>) {
  const texts = FORUM_TEXTS[locale];
  const { community, order } = FIRST_CHOICE;
  const posts = listPosts(SAMPLE_POSTS, community, order).slice(0, SHOWN_POSTS);

  return (
    <div className="flex flex-col gap-3">
      {posts.map((post) => {
        const { title, body, age } = readPostTexts(locale, post);
        return (
          <div
            key={post.id}
            className="flex gap-3 rounded-2xl border border-border bg-card p-3 max-[19rem]:flex-col max-[19rem]:gap-1 max-[19rem]:p-2"
          >
            <span className="flex flex-none flex-col items-center gap-1 self-start font-semibold max-[19rem]:flex-row">
              <VoteArrow direction="up" isOn={false} className={ARROW} />
              {countVotes(post)}
              <VoteArrow direction="down" isOn={false} className={ARROW} />
            </span>
            <span className="flex min-w-0 flex-1 flex-col gap-1">
              <span className="text-xs text-muted-foreground">
                {`${texts.communities[post.community]} · ${post.author} · ${age}`}
              </span>
              <span className="text-base leading-snug font-semibold text-pretty">
                {title}
              </span>
              <span className="text-pretty text-muted-foreground">{body}</span>
              <span className="flex flex-wrap items-center gap-x-3 gap-y-1 pt-1 text-xs">
                <span className="rounded-full border border-brand-outline px-2.5 py-0.5 font-medium">
                  {texts.tags[post.tag]}
                </span>
                <span className="text-muted-foreground">
                  {texts.replies(post.replies.length)}
                </span>
              </span>
            </span>
          </div>
        );
      })}
    </div>
  );
}
