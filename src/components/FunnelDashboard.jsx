/**
 * FunnelDashboard.jsx
 * Consent-aware user funnel visualization for the Hushh platform.
 * Tracks: Awareness → Interest → Consent → Data Sharing → Monetization
 *
 * Related issue: #671
 * Safe contribution area: src/components (per README.md)
 * No secrets, env vars, or vendor keys are used here.
 */

import { useState } from "react";

const FUNNEL_STEPS = [
  {
    id: "awareness",
    label: "Awareness",
    description: "Users who discovered Hushh",
    icon: "👁️",
    color: "#4A9EFF",
    count: 12400,
  },
  {
    id: "interest",
    label: "Interest",
    description: "Users who explored the product",
    icon: "🔍",
    color: "#C9A84C",
    count: 7200,
  },
  {
    id: "consent",
    label: "Consent Given",
    description: "Users who set data preferences",
    icon: "🔐",
    color: "#9B59B6",
    count: 4100,
  },
  {
    id: "sharing",
    label: "Data Sharing",
    description: "Users actively sharing data with brands",
    icon: "🔗",
    color: "#2ECC71",
    count: 2300,
  },
  {
    id: "monetization",
    label: "Monetization",
    description: "Users earning from their data",
    icon: "💰",
    color: "#E8C87A",
    count: 980,
  },
];

function formatNumber(n) {
  if (n >= 1000) return (n / 1000).toFixed(1) + "k";
  return String(n);
}

function getDropOff(current, previous) {
  if (!previous) return null;
  const pct = (((previous - current) / previous) * 100).toFixed(1);
  return pct;
}

/**
 * FunnelDashboard
 * Renders a consent-aware funnel with step details, drop-off rates,
 * and a selected-step breakdown panel.
 *
 * @param {Object}   props
 * @param {Array}    [props.steps]     - Override default funnel steps (for testing)
 * @param {string}   [props.title]     - Dashboard heading
 */
export default function FunnelDashboard({
  steps = FUNNEL_STEPS,
  title = "User Consent Funnel",
}) {
  const [active, setActive] = useState(steps[0].id);
  const maxCount = steps[0].count;
  const activeStep = steps.find((s) => s.id === active);

  return (
    <section
      aria-label="User Consent Funnel Dashboard"
      style={styles.wrapper}
      data-testid="funnel-dashboard"
    >
      {/* Header */}
      <header style={styles.header}>
        <div>
          <h2 style={styles.title}>{title}</h2>
          <p style={styles.subtitle}>
            Visualising user progression through the Hushh consent journey
          </p>
        </div>
        <div style={styles.totalBadge}>
          <span style={styles.totalNum}>{formatNumber(maxCount)}</span>
          <span style={styles.totalLabel}>total users</span>
        </div>
      </header>

      {/* Funnel bars */}
      <div style={styles.funnelWrap} role="list" aria-label="Funnel stages">
        {steps.map((step, i) => {
          const widthPct = (step.count / maxCount) * 100;
          const dropOff = getDropOff(step.count, steps[i - 1]?.count);
          const isActive = step.id === active;

          return (
            <div
              key={step.id}
              role="listitem"
              style={styles.stepRow}
              data-testid={`funnel-step-${step.id}`}
            >
              {/* Drop-off label */}
              <div style={styles.dropOffWrap}>
                {dropOff && (
                  <span style={styles.dropOff} aria-label={`${dropOff}% drop-off`}>
                    ↓ {dropOff}%
                  </span>
                )}
              </div>

              {/* Bar */}
              <button
                onClick={() => setActive(step.id)}
                aria-pressed={isActive}
                aria-label={`${step.label}: ${formatNumber(step.count)} users`}
                style={{
                  ...styles.bar,
                  width: `${widthPct}%`,
                  background: step.color,
                  opacity: isActive ? 1 : 0.55,
                  outline: isActive ? `2px solid ${step.color}` : "none",
                  outlineOffset: 2,
                }}
              >
                <span style={styles.barIcon}>{step.icon}</span>
                <span style={styles.barLabel}>{step.label}</span>
                <span style={styles.barCount}>{formatNumber(step.count)}</span>
              </button>
            </div>
          );
        })}
      </div>

      {/* Detail panel */}
      {activeStep && (
        <aside
          style={styles.detail}
          aria-label={`Detail for ${activeStep.label}`}
          data-testid="funnel-detail-panel"
        >
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 16 }}>
            <span style={{ fontSize: 32 }}>{activeStep.icon}</span>
            <div>
              <div style={{ fontSize: 18, fontWeight: 700, color: "#F0EDE8" }}>
                {activeStep.label}
              </div>
              <div style={{ fontSize: 13, color: "#7A7A8C", marginTop: 2 }}>
                {activeStep.description}
              </div>
            </div>
            <div style={{ marginLeft: "auto", textAlign: "right" }}>
              <div style={{ fontSize: 28, fontWeight: 800, color: activeStep.color }}>
                {formatNumber(activeStep.count)}
              </div>
              <div style={{ fontSize: 11, color: "#7A7A8C" }}>users at this stage</div>
            </div>
          </div>

          {/* Conversion rate from top */}
          <div style={styles.convRow}>
            <span style={styles.convLabel}>Conversion from top</span>
            <span style={{ ...styles.convValue, color: activeStep.color }}>
              {((activeStep.count / maxCount) * 100).toFixed(1)}%
            </span>
          </div>

          {/* Step index */}
          <div style={styles.convRow}>
            <span style={styles.convLabel}>Stage</span>
            <span style={styles.convValue}>
              {steps.findIndex((s) => s.id === active) + 1} of {steps.length}
            </span>
          </div>
        </aside>
      )}
    </section>
  );
}

const styles = {
  wrapper: {
    background: "#111118",
    border: "1px solid #22222E",
    borderRadius: 16,
    padding: 28,
    fontFamily: "'DM Sans', 'Helvetica Neue', sans-serif",
    color: "#F0EDE8",
    maxWidth: 720,
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 28,
  },
  title: {
    fontSize: 20,
    fontWeight: 700,
    margin: 0,
    color: "#F0EDE8",
  },
  subtitle: {
    fontSize: 13,
    color: "#7A7A8C",
    marginTop: 4,
  },
  totalBadge: {
    textAlign: "right",
  },
  totalNum: {
    display: "block",
    fontSize: 26,
    fontWeight: 800,
    color: "#C9A84C",
  },
  totalLabel: {
    fontSize: 11,
    color: "#7A7A8C",
    letterSpacing: 1,
  },
  funnelWrap: {
    display: "flex",
    flexDirection: "column",
    gap: 6,
    marginBottom: 24,
  },
  stepRow: {
    display: "flex",
    alignItems: "center",
    gap: 12,
  },
  dropOffWrap: {
    width: 72,
    textAlign: "right",
    flexShrink: 0,
  },
  dropOff: {
    fontSize: 11,
    color: "#E74C3C",
    fontWeight: 600,
  },
  bar: {
    display: "flex",
    alignItems: "center",
    gap: 10,
    padding: "10px 16px",
    borderRadius: 8,
    border: "none",
    cursor: "pointer",
    transition: "opacity 0.2s, outline 0.2s, width 0.4s",
    minWidth: 200,
    textAlign: "left",
  },
  barIcon: {
    fontSize: 18,
    flexShrink: 0,
  },
  barLabel: {
    flex: 1,
    fontSize: 13,
    fontWeight: 600,
    color: "#0A0A0F",
  },
  barCount: {
    fontSize: 13,
    fontWeight: 800,
    color: "#0A0A0F",
    flexShrink: 0,
  },
  detail: {
    background: "#18181F",
    border: "1px solid #22222E",
    borderRadius: 12,
    padding: "18px 20px",
  },
  convRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "8px 0",
    borderTop: "1px solid #22222E",
  },
  convLabel: {
    fontSize: 12,
    color: "#7A7A8C",
  },
  convValue: {
    fontSize: 14,
    fontWeight: 700,
    color: "#F0EDE8",
  },
};
