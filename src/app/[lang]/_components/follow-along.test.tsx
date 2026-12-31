import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import englishTexts from "../dictionaries/en.json";
import { DISCORD_URL } from "../links";
import { FollowAlong } from "./follow-along";

describe("FollowAlong", () => {
  it("spec 016: its Discord can be the one of the page", () => {
    const texts = englishTexts.followAlong;
    const readDiscord = () =>
      screen
        .getByRole("link", { name: texts.discordLink })
        .getAttribute("href");
    const ownAddress = "https://discord.example/okin";
    const { rerender } = render(
      <FollowAlong texts={texts} discordUrl={ownAddress} />,
    );
    expect(readDiscord()).toBe(ownAddress);

    rerender(<FollowAlong texts={texts} />);
    expect(readDiscord()).toBe(DISCORD_URL);
  });
});
