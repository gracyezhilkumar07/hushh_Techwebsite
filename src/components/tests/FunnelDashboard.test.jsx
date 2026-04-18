/**
 * FunnelDashboard.test.jsx
 * Vitest + @testing-library/react coverage for FunnelDashboard.
 *
 * Run: npm run test
 */

import { describe, it, expect } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import FunnelDashboard from "../src/components/FunnelDashboard";

const MOCK_STEPS = [
  {
    id: "awareness",
    label: "Awareness",
    description: "Users who discovered Hushh",
    icon: "👁️",
    color: "#4A9EFF",
    count: 1000,
  },
  {
    id: "consent",
    label: "Consent Given",
    description: "Users who set data preferences",
    icon: "🔐",
    color: "#2ECC71",
    count: 600,
  },
  {
    id: "monetization",
    label: "Monetization",
    description: "Users earning from their data",
    icon: "💰",
    color: "#C9A84C",
    count: 200,
  },
];

describe("FunnelDashboard", () => {
  it("renders without crashing", () => {
    render(<FunnelDashboard steps={MOCK_STEPS} />);
    expect(screen.getByTestId("funnel-dashboard")).toBeTruthy();
  });

  it("renders the correct number of funnel steps", () => {
    render(<FunnelDashboard steps={MOCK_STEPS} />);
    expect(screen.getByTestId("funnel-step-awareness")).toBeTruthy();
    expect(screen.getByTestId("funnel-step-consent")).toBeTruthy();
    expect(screen.getByTestId("funnel-step-monetization")).toBeTruthy();
  });

  it("renders a custom title", () => {
    render(<FunnelDashboard steps={MOCK_STEPS} title="My Custom Funnel" />);
    expect(screen.getByText("My Custom Funnel")).toBeTruthy();
  });

  it("shows the detail panel for the first step by default", () => {
    render(<FunnelDashboard steps={MOCK_STEPS} />);
    const panel = screen.getByTestId("funnel-detail-panel");
    expect(panel).toBeTruthy();
    expect(panel.getAttribute("aria-label")).toBe("Detail for Awareness");
  });

  it("switches detail panel when a step is clicked", () => {
    render(<FunnelDashboard steps={MOCK_STEPS} />);
    const consentBtn = screen.getByLabelText(/Consent Given: 600 users/i);
    fireEvent.click(consentBtn);
    const panel = screen.getByTestId("funnel-detail-panel");
    expect(panel.getAttribute("aria-label")).toBe("Detail for Consent Given");
  });

  it("marks the active step with aria-pressed=true", () => {
    render(<FunnelDashboard steps={MOCK_STEPS} />);
    const firstBtn = screen.getByLabelText(/Awareness: 1k users/i);
    expect(firstBtn.getAttribute("aria-pressed")).toBe("true");
  });

  it("shows drop-off percentage from step 2 onwards", () => {
    render(<FunnelDashboard steps={MOCK_STEPS} />);
    // 1000 -> 600 = 40% drop-off
    expect(screen.getByText("↓ 40.0%")).toBeTruthy();
    // 600 -> 200 = 66.7% drop-off
    expect(screen.getByText("↓ 66.7%")).toBeTruthy();
  });

  it("renders the overall user count badge", () => {
    render(<FunnelDashboard steps={MOCK_STEPS} />);
    // First step is 1000 = "1.0k"
    expect(screen.getAllByText("1.0k").length).toBeGreaterThan(0);
  });

  it("does not expose any secrets or env values", () => {
    const { container } = render(<FunnelDashboard steps={MOCK_STEPS} />);
    const html = container.innerHTML;
    expect(html).not.toMatch(/VITE_/);
    expect(html).not.toMatch(/API_KEY/);
    expect(html).not.toMatch(/supabase.*service_role/i);
  });
});
