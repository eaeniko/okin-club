import { fireEvent, render, screen, within } from "@testing-library/react";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { DemoTabs } from "./demo-tabs";

const TABS = ["first", "second", "third"] as const;
type ExampleTab = (typeof TABS)[number];
const NAMES = { first: "One", second: "Two", third: "Three" };

// A caller as small as it gets: it holds the chosen tab and a count of its own.
function CounterDemo({
  start = "first",
  onChoose,
}: Readonly<{ start?: ExampleTab; onChoose?: (tab: ExampleTab) => void }>) {
  const [chosen, setChosen] = useState<ExampleTab>(start);
  const [count, setCount] = useState(0);
  return (
    <DemoTabs
      label="Screens"
      tabs={TABS}
      names={NAMES}
      chosen={chosen}
      onChoose={(tab) => {
        onChoose?.(tab);
        setChosen(tab);
      }}
    >
      {chosen === "first" ? (
        <button
          type="button"
          onClick={() => {
            setCount(count + 1);
          }}
        >
          Count: {count}
        </button>
      ) : (
        <p>Nothing to press in {chosen}</p>
      )}
    </DemoTabs>
  );
}

function getTab(name: string) {
  return screen.getByRole("tab", { name });
}

function expectChosen(name: string) {
  expect(screen.getByRole("tab", { selected: true })).toBe(getTab(name));
  expect(document.activeElement).toBe(getTab(name));
}

describe("DemoTabs", () => {
  it("AC-1: a named tab list, with one tab chosen", () => {
    render(<CounterDemo start="second" />);

    const tabs = within(
      screen.getByRole("tablist", { name: "Screens" }),
    ).getAllByRole("tab");

    expect(tabs.map((tab) => tab.textContent)).toEqual(["One", "Two", "Three"]);
    expect(tabs.map((tab) => tab.getAttribute("aria-selected"))).toEqual([
      "false",
      "true",
      "false",
    ]);
  });

  it("AC-1: the tabs control the panel, named by the chosen tab", () => {
    render(<CounterDemo />);

    const panel = screen.getByRole("tabpanel", { name: "One" });
    expect(panel.id).not.toBe("");
    for (const tab of screen.getAllByRole("tab"))
      expect(tab.getAttribute("aria-controls")).toBe(panel.id);
    expect(panel.getAttribute("aria-labelledby")).toBe(getTab("One").id);

    fireEvent.click(getTab("Two"));

    expect(screen.getByRole("tabpanel", { name: "Two" })).toBe(panel);
    expect(panel.getAttribute("aria-labelledby")).toBe(getTab("Two").id);
  });

  it("AC-1: two tab bars on a page do not share an id", () => {
    render(
      <>
        <CounterDemo />
        <CounterDemo />
      </>,
    );

    const ids = [
      ...screen.getAllByRole("tab"),
      ...screen.getAllByRole("tabpanel"),
    ].map((element) => element.id);

    expect(new Set(ids).size).toBe(ids.length);
  });

  it("AC-1: only the chosen tab is in the Tab order, then the panel", () => {
    render(<CounterDemo />);

    fireEvent.click(getTab("Two"));

    expect(screen.getAllByRole("tab").map((tab) => tab.tabIndex)).toEqual([
      -1, 0, -1,
    ]);
    expect(screen.getByRole("tabpanel").tabIndex).toBe(0);
  });

  it.each([
    { key: "ArrowRight", from: "first", to: "Two" },
    { key: "ArrowRight", from: "third", to: "One" },
    { key: "ArrowLeft", from: "second", to: "One" },
    { key: "ArrowLeft", from: "first", to: "Three" },
    { key: "Home", from: "third", to: "One" },
    { key: "End", from: "first", to: "Three" },
  ] as const)(
    "AC-2: $key on the $from tab chooses $to and takes the focus there",
    ({ key, from, to }) => {
      render(<CounterDemo start={from} />);
      const start = getTab(NAMES[from]);
      start.focus();

      const isLeftToBrowser = fireEvent.keyDown(start, { key });

      expectChosen(to);
      expect(isLeftToBrowser).toBe(false);
    },
  );

  it("AC-2: a click chooses the tab", () => {
    const onChoose = vi.fn();
    render(<CounterDemo onChoose={onChoose} />);

    fireEvent.click(getTab("Three"));

    expect(onChoose).toHaveBeenCalledExactlyOnceWith("third");
    expect(screen.getByRole("tabpanel").textContent).toBe(
      "Nothing to press in third",
    );
  });

  it.each([
    { key: "ArrowDown" },
    { key: "Tab" },
    { key: "a" },
    { key: "ArrowLeft", altKey: true },
    { key: "ArrowRight", ctrlKey: true },
    { key: "ArrowLeft", metaKey: true },
  ])("AC-2: leaves %o to the browser", (press) => {
    const onChoose = vi.fn();
    render(<CounterDemo onChoose={onChoose} />);
    getTab("One").focus();

    const isLeftToBrowser = fireEvent.keyDown(getTab("One"), press);

    expect(isLeftToBrowser).toBe(true);
    expect(onChoose).not.toHaveBeenCalled();
    expectChosen("One");
  });

  it("AC-4: what the person did is still there when they come back", () => {
    render(<CounterDemo />);
    fireEvent.click(screen.getByRole("button", { name: "Count: 0" }));

    fireEvent.click(getTab("Two"));
    expect(screen.queryByRole("button")).toBeNull();
    fireEvent.click(getTab("One"));

    expect(screen.getByRole("button", { name: "Count: 1" })).toBeDefined();
  });
});

describe("DemoTabs, as the navigation of an app", () => {
  const ICONS = {
    first: <svg data-icon="first" />,
    second: <svg data-icon="second" />,
    third: <svg data-icon="third" />,
  };

  function AppDemo() {
    const [chosen, setChosen] = useState<ExampleTab>("first");
    return (
      <DemoTabs
        look="app"
        label="Screens"
        tabs={TABS}
        names={NAMES}
        icons={ICONS}
        head={<p>LIT</p>}
        foot={<p>Two left</p>}
        chosen={chosen}
        onChoose={setChosen}
      >
        <p>{chosen}</p>
      </DemoTabs>
    );
  }

  it("spec 015, AC-6: the same tab list, each tab with its icon and its name", () => {
    render(<AppDemo />);

    const list = screen.getByRole("tablist", { name: "Screens" });
    const tabs = within(list).getAllByRole("tab");

    expect(tabs.map((tab) => tab.textContent)).toEqual(["One", "Two", "Three"]);
    expect(
      tabs.map((tab) =>
        tab.querySelector("[aria-hidden=true] svg")?.getAttribute("data-icon"),
      ),
    ).toEqual(["first", "second", "third"]);
    expect(screen.getByRole("tabpanel", { name: "One" })).toBeDefined();
    // Only tabs can be in a tab list.
    const head = screen.getByText("LIT");
    const foot = screen.getByText("Two left");
    expect(list.contains(head) || list.contains(foot)).toBe(false);
    expect(head.compareDocumentPosition(list)).toBe(
      Node.DOCUMENT_POSITION_FOLLOWING,
    );
    expect(list.compareDocumentPosition(foot)).toBe(
      Node.DOCUMENT_POSITION_FOLLOWING,
    );
  });

  it.each([
    { key: "ArrowRight", from: "One", to: "Two" },
    { key: "ArrowLeft", from: "One", to: "Three" },
    { key: "ArrowDown", from: "Three", to: "One" },
    { key: "ArrowUp", from: "Two", to: "One" },
    { key: "Home", from: "Three", to: "One" },
    { key: "End", from: "One", to: "Three" },
  ])(
    "spec 015, AC-6: $key on $from chooses $to: a bar in one view is a column in the other",
    ({ key, from, to }) => {
      render(<AppDemo />);
      fireEvent.click(getTab(from));
      getTab(from).focus();

      const isLeftToBrowser = fireEvent.keyDown(getTab(from), { key });

      expectChosen(to);
      expect(isLeftToBrowser).toBe(false);
    },
  );
});
