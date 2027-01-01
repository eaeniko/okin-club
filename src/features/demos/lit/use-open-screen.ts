import { useState, type RefObject } from "react";
import type { LitTab } from "./lit-texts";

export type LitScreenName = LitTab | "achievements";

// The screen that is open. They share one scroll (demo-content.tsx), and each one starts at its top.
export function useOpenScreen(placeRef: RefObject<HTMLElement | null>) {
  const [tab, setTab] = useState<LitTab>("today");
  // Over the screen of the tab, which stays chosen.
  const [isInAchievements, setIsInAchievements] = useState(false);
  const screen: LitScreenName = isInAchievements ? "achievements" : tab;

  function goToTop() {
    const scroller = placeRef.current?.closest("[data-demo-scroller]");
    if (scroller) scroller.scrollTop = 0;
  }

  function showScreen(next: LitScreenName) {
    if (next !== screen) goToTop();
    setIsInAchievements(next === "achievements");
    if (next !== "achievements") setTab(next);
  }

  return {
    tab,
    screen,
    showScreen,
    // A press on the name of the open one goes back to its top too.
    pressTab: (pressed: LitTab) => {
      goToTop();
      showScreen(pressed);
    },
  };
}
