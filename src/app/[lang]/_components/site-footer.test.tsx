import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import englishTexts from "../dictionaries/en.json";
import { DISCORD_URL } from "../links";
import { SiteFooter } from "./site-footer";

describe("SiteFooter", () => {
  it("AC-6: has no support link while there is no address", () => {
    render(<SiteFooter texts={englishTexts.footer} supportLinks={[]} />);

    expect(screen.queryByRole("link", { name: /support/i })).toBeNull();
    expect(screen.queryByText(englishTexts.footer.supportNote)).toBeNull();
  });

  it("AC-6: shows the support link when it gets one, and that it unlocks nothing", () => {
    const href = "https://support.example/okin";
    render(
      <SiteFooter
        texts={englishTexts.footer}
        supportLinks={[{ name: "Ko-fi", href }]}
      />,
    );

    const link = screen.getByRole("link", { name: "Support on Ko-fi." });
    expect(link.getAttribute("href")).toBe(href);
    screen.getByText("It unlocks nothing in the apps.");
  });

  it("spec 016: the Discord of the footer can be the one of the page", () => {
    const readDiscord = () =>
      screen.getByRole("link", { name: "Discord" }).getAttribute("href");
    const ownAddress = "https://discord.example/okin";
    const { rerender } = render(
      <SiteFooter
        texts={englishTexts.footer}
        supportLinks={[]}
        discordUrl={ownAddress}
      />,
    );
    expect(readDiscord()).toBe(ownAddress);

    rerender(<SiteFooter texts={englishTexts.footer} supportLinks={[]} />);
    expect(readDiscord()).toBe(DISCORD_URL);
  });
});
