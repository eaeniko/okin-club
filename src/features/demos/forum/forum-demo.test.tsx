import { fireEvent, render, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import ForumDemo from "./forum-demo";

const { react } = vi.hoisted(() => ({ react: vi.fn() }));
vi.mock("@/components/ui/reaction-layer", () => ({
  useReaction: () => react,
}));

const PIXEL_ART = "I drew my first pixel art of the Oki";
const PLAN_THE_WEEK =
  "How do you plan the week without being hard on yourself?";
const FLASHCARDS = "Flashcards or summaries for vocabulary?";
const NO_POINTS = "You have no points left to vote down.";
const PRESSED = "aria-pressed";
const POINTS = "Your points: 3 · Voting down costs 1 point.";
const POINTS_AFTER_A_VOTE_DOWN = "Your points: 2 · Voting down costs 1 point.";

function readTitles() {
  return screen
    .queryAllByRole("heading", { level: 3 })
    .map(({ textContent }) => textContent);
}

function choose(group: string, name: string) {
  fireEvent.click(
    within(screen.getByRole("group", { name: group })).getByRole("button", {
      name,
    }),
  );
}

function readChosen(group: string) {
  return within(screen.getByRole("group", { name: group }))
    .getAllByRole("button", { pressed: true })
    .map(({ textContent }) => textContent);
}

function findVotes(title: string) {
  const up = screen.getByRole("button", { name: `Vote up (${title})` });
  const down = screen.getByRole("button", { name: `Vote down (${title})` });
  return { up, down, votes: up.parentElement };
}

beforeEach(() => {
  react.mockClear();
});

describe("ForumDemo", () => {
  it("AC-1: opens on All, with the most voted post first", () => {
    render(<ForumDemo locale="en" />);

    expect(readChosen("Community")).toEqual(["All"]);
    expect(readChosen("Order")).toEqual(["Most voted"]);
    expect(readTitles()).toEqual([
      PIXEL_ART,
      PLAN_THE_WEEK,
      "How do you go back to a course after a break?",
      "Finished a long sci-fi series. What next?",
      FLASHCARDS,
    ]);
  });

  it("AC-1: a post shows its community, author, age, body, tag, votes and replies", () => {
    render(<ForumDemo locale="en" />);
    const [post] = screen.getAllByRole("listitem");
    if (!post) throw new Error("No post");
    const card = within(post);

    for (const text of [
      "General",
      "@rafa",
      "5 h",
      "It took two evenings. Tips are welcome!",
      "Showing",
      "87",
      "1 reply",
    ])
      expect(card.getByText(text)).toBeDefined();
  });

  it("AC-2: a community shows only its posts, in the order already chosen", () => {
    render(<ForumDemo locale="en" />);
    choose("Order", "Newest");

    choose("Community", "Study");

    expect(readChosen("Community")).toEqual(["Study"]);
    expect(readChosen("Order")).toEqual(["Newest"]);
    expect(readTitles()).toEqual([
      FLASHCARDS,
      "How do you go back to a course after a break?",
    ]);
  });

  it("AC-3: waiting for a reply shows the posts with none, and an empty list says so", () => {
    render(<ForumDemo locale="en" />);
    choose("Order", "Waiting for a reply");
    expect(readTitles()).toEqual([FLASHCARDS]);
    expect(screen.queryByText("Nothing here yet.")).toBeNull();

    choose("Community", "General");

    expect(readTitles()).toEqual([]);
    expect(screen.getByText("Nothing here yet.")).toBeDefined();
  });

  it("AC-5, AC-16: a vote up is something done, and pressed again it is taken back", () => {
    render(<ForumDemo locale="en" />);
    const { up, down, votes } = findVotes(PIXEL_ART);

    fireEvent.click(up);
    expect(up.getAttribute(PRESSED)).toBe("true");
    expect(down.getAttribute(PRESSED)).toBe("false");
    expect(votes?.textContent).toBe("88 votes");
    expect(react).toHaveBeenLastCalledWith(votes, {
      kind: "complete",
      gain: "+1",
      message: `You voted up "${PIXEL_ART}": 88 votes.`,
    });

    fireEvent.click(up);
    expect(up.getAttribute(PRESSED)).toBe("false");
    expect(votes?.textContent).toBe("87 votes");
    expect(react).toHaveBeenLastCalledWith(votes, {
      kind: "undo",
      gain: "−1",
      message: "Vote removed: 87 votes.",
    });
  });

  it("AC-5b, AC-16: a vote down is something small that costs a point, and taken back it returns", () => {
    render(<ForumDemo locale="en" />);
    const { down, votes } = findVotes(PIXEL_ART);
    expect(screen.getByText(POINTS)).toBeDefined();

    fireEvent.click(down);
    expect(screen.getByText(POINTS_AFTER_A_VOTE_DOWN)).toBeDefined();
    expect(react).toHaveBeenLastCalledWith(votes, {
      kind: "save",
      gain: "−1",
      message: `You voted down "${PIXEL_ART}": 86 votes, 1 point spent.`,
    });

    fireEvent.click(down);
    expect(screen.getByText(POINTS)).toBeDefined();
    expect(react).toHaveBeenLastCalledWith(votes, {
      kind: "undo",
      gain: "+1",
      message: "Vote removed: 87 votes, 1 point back.",
    });
  });

  it("AC-5b, AC-16: a vote up in the place of a vote down gives the point back and says so", () => {
    render(<ForumDemo locale="pt" />);
    const title = "Fiz meu primeiro pixel art do Oki";
    const up = screen.getByRole("button", { name: `Votar a favor (${title})` });

    fireEvent.click(
      screen.getByRole("button", { name: `Votar contra (${title})` }),
    );
    fireEvent.click(up);

    expect(
      screen.getByText("Seus pontos: 3 · Votar contra custa 1 ponto."),
    ).toBeDefined();
    expect(react).toHaveBeenLastCalledWith(up.parentElement, {
      kind: "complete",
      gain: "+2",
      message: `Você votou a favor de "${title}": 88 votos, 1 ponto de volta.`,
    });
  });

  it("AC-5b: with the 3 points spent, a post says why it cannot be voted down, until a point comes back", () => {
    render(<ForumDemo locale="en" />);
    const [first, second, third, blocked] = readTitles().map(findVotes);
    for (const post of [first, second, third])
      if (post) fireEvent.click(post.down);
    expect(screen.getAllByText(NO_POINTS)).toHaveLength(1);
    react.mockClear();

    if (blocked) fireEvent.click(blocked.down);

    expect(react).not.toHaveBeenCalled();
    expect(blocked?.votes?.textContent).toBe("23 votes");
    const card = blocked?.down.closest("li");
    if (!card) throw new Error("No card");
    expect(within(card).getByText(NO_POINTS)).toBeDefined();

    if (first) fireEvent.click(first.down);
    expect(screen.queryByText(NO_POINTS)).toBeNull();
    expect(blocked?.down.hasAttribute("aria-disabled")).toBe(false);
  });

  it("AC-5: a vote stays when the list changes", () => {
    render(<ForumDemo locale="en" />);
    fireEvent.click(findVotes(PIXEL_ART).up);

    choose("Community", "General");

    const { up, votes } = findVotes(PIXEL_ART);
    expect(up.getAttribute(PRESSED)).toBe("true");
    expect(votes?.textContent).toBe("88 votes");
  });

  it.each([
    {
      locale: "en",
      notice: "Example posts by made-up people. The Forum is not open yet.",
    },
    {
      locale: "pt",
      notice:
        "Posts de exemplo, de pessoas inventadas. O Forum ainda não abriu.",
    },
  ] as const)(
    "AC-17: in $locale, the example notice is a text before the feed",
    ({ locale, notice }) => {
      render(<ForumDemo locale={locale} />);
      const text = screen.getByText(notice);

      expect(text.closest("[aria-hidden=true]")).toBeNull();
      expect(
        text.compareDocumentPosition(screen.getByRole("list")) &
          Node.DOCUMENT_POSITION_FOLLOWING,
      ).toBeTruthy();
    },
  );
});
