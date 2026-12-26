export type CommunityId = "general" | "study" | "routine" | "reading";
export type TagId = "question" | "showing" | "tip" | "chat";
export type VoteDirection = "up" | "down";

// `written` is what the person typed. In a sample it is null: its words are in
// the dictionaries, by id.
export type Reply = Readonly<{
  id: string;
  author: string;
  written: string | null;
  isHelpful: boolean;
}>;

export type Post = Readonly<{
  id: string;
  community: CommunityId;
  tag: TagId;
  author: string;
  written: Readonly<{ title: string; body: string }> | null;
  votesOfOthers: number;
  ownVote: VoteDirection | null;
  replies: readonly Reply[];
}>;

function sampleReply(id: string, author: string): Reply {
  return { id, author, written: null, isHelpful: false };
}

const UNTOUCHED = { written: null, ownVote: null } as const;

// Newest first: the feed relies on this order.
export const SAMPLE_POSTS: readonly Post[] = [
  {
    ...UNTOUCHED,
    id: "nina",
    community: "study",
    tag: "chat",
    author: "@nina",
    votesOfOthers: 9,
    replies: [],
  },
  {
    ...UNTOUCHED,
    id: "marina",
    community: "routine",
    tag: "question",
    author: "@marina",
    votesOfOthers: 41,
    replies: [
      sampleReply("marina-rafa", "@rafa"),
      sampleReply("marina-ju", "@ju"),
    ],
  },
  {
    ...UNTOUCHED,
    id: "rafa",
    community: "general",
    tag: "showing",
    author: "@rafa",
    votesOfOthers: 87,
    replies: [sampleReply("rafa-marina", "@marina")],
  },
  {
    ...UNTOUCHED,
    id: "leo",
    community: "study",
    tag: "question",
    author: "@leo",
    votesOfOthers: 31,
    replies: [
      sampleReply("leo-ana", "@ana"),
      sampleReply("leo-rafa", "@rafa"),
      sampleReply("leo-bia", "@bia"),
    ],
  },
  {
    ...UNTOUCHED,
    id: "ju",
    community: "reading",
    tag: "tip",
    author: "@ju",
    votesOfOthers: 23,
    replies: [sampleReply("ju-leo", "@leo")],
  },
];
