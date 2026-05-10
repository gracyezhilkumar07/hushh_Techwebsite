// @vitest-environment jsdom

import React from "react";
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

const motionMock = vi.hoisted(() => ({
  reduced: false,
}));

vi.mock("framer-motion", () => ({
  AnimatePresence: ({ children }: { children: React.ReactNode }) =>
    React.createElement(React.Fragment, null, children),
  motion: {
    div: ({
      children,
      ...props
    }: React.HTMLAttributes<HTMLDivElement> & { children?: React.ReactNode }) =>
      React.createElement("div", props, children),
  },
  useReducedMotion: () => motionMock.reduced,
}));

import RouteTransition from "../src/components/RouteTransition";

describe("RouteTransition", () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
    motionMock.reduced = false;
    container = document.createElement("div");
    document.body.appendChild(container);
    root = createRoot(container);
  });

  afterEach(async () => {
    await act(async () => {
      root.unmount();
    });
    container.remove();
    vi.clearAllMocks();
  });

  it("renders the animated shell by default", async () => {
    await act(async () => {
      root.render(
        React.createElement(
          RouteTransition,
          { transitionKey: "/home" },
          React.createElement("div", null, "Home screen"),
        ),
      );
    });

    const shell = container.querySelector("[data-testid='route-transition-shell']");
    expect(shell?.getAttribute("data-transition-mode")).toBe("animated");
    expect(shell?.textContent).toContain("Home screen");
  });

  it("falls back to a static shell when reduced motion is preferred", async () => {
    motionMock.reduced = true;

    await act(async () => {
      root.render(
        React.createElement(
          RouteTransition,
          { transitionKey: "/fund-a" },
          React.createElement("div", null, "Fund A"),
        ),
      );
    });

    const shell = container.querySelector("[data-testid='route-transition-shell']");
    expect(shell?.getAttribute("data-transition-mode")).toBe("reduced");
    expect(shell?.textContent).toContain("Fund A");
  });
});
