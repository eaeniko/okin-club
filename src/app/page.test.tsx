import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import Home from "./page";

describe("Home page", () => {
  it("shows the placeholder text inside the main landmark", () => {
    render(<Home />);

    expect(screen.getByRole("main").textContent).toBe("Hello world!");
  });
});
