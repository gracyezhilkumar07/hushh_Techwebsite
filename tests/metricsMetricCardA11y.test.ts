// @vitest-environment jsdom

import React, { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { EmbeddedChartFrame, MetricCard } from "../src/pages/metrics";

describe("metrics MetricCard accessibility", () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
    container = document.createElement("div");
    document.body.appendChild(container);
    root = createRoot(container);
  });

  afterEach(async () => {
    await act(async () => {
      root.unmount();
    });
    container.remove();
  });

  async function renderMetricCard() {
    await act(async () => {
      root.render(
        React.createElement(MetricCard, {
          eyebrow: "Audience",
          label: "Total users",
          value: "1,234",
        })
      );
    });
  }

  it("labels metric values with their visible metric name without repeating the label", async () => {
    await renderMetricCard();

    const valueHeading = container.querySelector("h3");
    const visibleLabel = container.querySelector("p.mt-2");

    expect(valueHeading?.getAttribute("aria-label")).toBe("Total users: 1,234");
    expect(visibleLabel?.textContent).toBe("Total users");
    expect(visibleLabel?.getAttribute("aria-hidden")).toBe("true");
  });

  it("contains embedded charts in a horizontal scroll frame", async () => {
    await act(async () => {
      root.render(
        React.createElement(
          EmbeddedChartFrame,
          {
            minWidth: 620,
            height: 340,
            className: "mt-6",
          },
          React.createElement("div", { "data-testid": "chart" })
        )
      );
    });

    const chart = container.querySelector('[data-testid="chart"]');
    const frameInner = chart?.parentElement;
    const frame = frameInner?.parentElement;

    expect(frame?.className).toContain("overflow-x-auto");
    expect(frame?.className).toContain("max-w-full");
    expect(frame?.className).toContain("overscroll-x-contain");
    expect(frameInner?.style.minWidth).toBe("620px");
    expect(frameInner?.style.height).toBe("340px");
  });
});
