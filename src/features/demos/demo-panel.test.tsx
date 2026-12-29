import { act, fireEvent, render, screen } from "@testing-library/react";
import { useState, type ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useReaction } from "@/components/ui/reaction-layer";
import { DemoPanel } from "./demo-panel";

const RESULT = "One rest day used.";

function RestButton() {
  const react = useReaction();
  return (
    <button
      type="button"
      onClick={({ currentTarget }) => {
        react(currentTarget, { kind: "save", message: RESULT });
      }}
    >
      Rest
    </button>
  );
}

type SampleProps = Readonly<{
  onClose?: () => void;
  // What opened the panel goes away while it is open.
  losesOpener?: boolean;
  isOnlyText?: boolean;
  children?: ReactNode;
}>;

function Sample({
  onClose,
  losesOpener = false,
  isOnlyText,
  children,
}: SampleProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [title, setTitle] = useState("Profile");
  const [hasOpener, setHasOpener] = useState(true);
  return (
    <div className="demo-app">
      <h3 data-screen-title tabIndex={-1}>
        Today
      </h3>
      {hasOpener && (
        <button
          type="button"
          onClick={() => {
            setIsOpen(true);
            setHasOpener(!losesOpener);
          }}
        >
          Open
        </button>
      )}
      {isOpen && (
        <DemoPanel
          app="lit"
          locale="pt"
          title={title}
          closeText="Fechar"
          isOnlyText={isOnlyText}
          onClose={() => {
            onClose?.();
            setIsOpen(false);
          }}
          onBack={
            title === "Mode"
              ? () => {
                  setTitle("Profile");
                }
              : undefined
          }
        >
          {children}
          <button
            type="button"
            onClick={() => {
              setTitle("Mode");
            }}
          >
            Change the mode
          </button>
        </DemoPanel>
      )}
    </div>
  );
}

function openPanel() {
  const opener = screen.getByRole("button", { name: "Open" });
  opener.focus();
  fireEvent.click(opener);
  return screen.getByRole<HTMLDialogElement>("dialog", { name: "Profile" });
}

function press(target: Element) {
  fireEvent.pointerDown(target);
  fireEvent.click(target);
}

beforeEach(() => {
  // jsdom has no modal dialogs.
  HTMLDialogElement.prototype.showModal = function showModal() {
    this.open = true;
  };
  HTMLDialogElement.prototype.close = function close() {
    this.open = false;
    act(() => {
      this.dispatchEvent(new Event("close"));
    });
  };
});

describe("DemoPanel", () => {
  it("is a dialog named by its title, which takes the focus", () => {
    render(<Sample />);

    openPanel();

    expect(screen.getByRole("dialog", { name: "Profile" })).toBeDefined();
    expect(document.activeElement).toBe(
      screen.getByRole("heading", { name: "Profile" }),
    );
  });

  it("the field marked for it takes the focus", () => {
    render(
      <Sample>
        <input aria-label="Name" data-panel-focus />
      </Sample>,
    );

    openPanel();

    expect(document.activeElement).toBe(screen.getByRole("textbox"));
  });

  it("X closes it once, and the focus goes back to what opened it", () => {
    const onClose = vi.fn();
    render(<Sample onClose={onClose} />);
    openPanel();

    fireEvent.click(screen.getByRole("button", { name: "Fechar" }));

    expect(onClose).toHaveBeenCalledOnce();
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(document.activeElement).toBe(
      screen.getByRole("button", { name: "Open" }),
    );
  });

  it("with what opened it gone, the focus goes to the title of the screen", () => {
    render(<Sample losesOpener />);
    openPanel();

    fireEvent.click(screen.getByRole("button", { name: "Fechar" }));

    expect(document.activeElement).toBe(
      screen.getByRole("heading", { name: "Today" }),
    );
  });

  it("a browser that does not focus a pressed button gives the focus back to it all the same", () => {
    render(<Sample />);
    // As Safari does: the click comes, and the focus stays where it was.
    fireEvent.click(screen.getByRole("button", { name: "Open" }));

    fireEvent.click(screen.getByRole("button", { name: "Fechar" }));

    expect(document.activeElement).toBe(
      screen.getByRole("button", { name: "Open" }),
    );
  });

  it("a press outside closes it; one inside, or one that only ends outside, does not", () => {
    const onClose = vi.fn();
    render(<Sample onClose={onClose} />);
    const dialog = openPanel();

    press(screen.getByRole("heading", { name: "Profile" }));
    // The end of a text selected from the inside out: the browser gives the click to the dialog.
    fireEvent.pointerDown(screen.getByRole("heading", { name: "Profile" }));
    fireEvent.click(dialog);
    expect(onClose).not.toHaveBeenCalled();

    press(dialog);
    expect(onClose).toHaveBeenCalledOnce();
  });

  it("the close of a dialog inside it is not its own", () => {
    const onClose = vi.fn();
    render(
      <Sample onClose={onClose}>
        <dialog open aria-label="Inner" />
      </Sample>,
    );
    openPanel();

    fireEvent(
      screen.getByRole("dialog", { name: "Inner" }),
      new Event("close"),
    );

    expect(onClose).not.toHaveBeenCalled();
  });

  it("another title is another page of it: the title takes the focus, and Back is there only with somewhere to go", () => {
    render(<Sample />);
    openPanel();
    expect(screen.queryByRole("button", { name: "Voltar" })).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "Change the mode" }));
    expect(document.activeElement).toBe(
      screen.getByRole("heading", { name: "Mode" }),
    );
    fireEvent.click(screen.getByRole("button", { name: "Voltar" }));

    expect(document.activeElement).toBe(
      screen.getByRole("heading", { name: "Profile" }),
    );
    expect(screen.queryByRole("button", { name: "Voltar" })).toBeNull();
  });

  it.each([{ isOnlyText: true }, { isOnlyText: false }])(
    "with nothing to press in it, the keyboard still reaches the content, to scroll it: $isOnlyText",
    ({ isOnlyText }) => {
      render(
        <Sample isOnlyText={isOnlyText}>
          <p>19:00</p>
        </Sample>,
      );
      openPanel();

      const content = screen.getByText("19:00").parentElement;
      expect(content?.tabIndex).toBe(isOnlyText ? 0 : -1);
    },
  );

  it("has reactions of its own: the result is told, and drawn, inside it", () => {
    render(
      <Sample>
        <RestButton />
      </Sample>,
    );
    const dialog = openPanel();
    const rest = screen.getByRole("button", { name: "Rest" });
    // jsdom does not animate.
    Object.assign(rest, { animate: () => ({ cancel: () => undefined }) });

    fireEvent.click(rest);

    const status = screen.getByRole("status");
    expect(status.textContent).toBe(RESULT);
    expect(dialog.contains(status)).toBe(true);
    // Not inside the glass, which would change the place of what is drawn.
    const canvas = dialog.querySelector("canvas");
    expect(canvas).not.toBeNull();
    expect(canvas?.closest(".glass")).toBeNull();
  });
});
