 import { Activity, CheckCircle2, Cpu } from "lucide-react";
import LiquidGlassCard from "./LiquidGlassCard";

export default function SignalPreviewOrb({
  form = {},
  completionPct = 0,
  loading = false,
}) {
  const skillKeys = [
    "CGPA",
    "Python_Score",
    "Java_Score",
    "SQL_Score",
    "DSA_Score",
    "Aptitude_Score",
    "Communication_Score",
  ];

  const values = skillKeys.map((key) => {
    const raw = Number(form[key]);
    if (!Number.isFinite(raw)) return 0;
    return key === "CGPA" ? Math.min(100, (raw / 10) * 100) : Math.min(100, raw);
  });

  const centerX = 130;
  const centerY = 122.5;
  const radius = 82;
  const points = values
    .map((value, index) => {
      const angle = (index * 2 * Math.PI) / values.length - Math.PI / 2;
      const scaledRadius = radius * (value / 100);
      return `${centerX + scaledRadius * Math.cos(angle)},${centerY + scaledRadius * Math.sin(angle)}`;
    })
    .join(" ");

  return (
    <LiquidGlassCard className="empty-state" tiltStrength={3}>
      <div className="preview-stage-top">
        <span className="live-pulse-badge">
          <span className="live-dot" />
          LIVE SIGNAL
        </span>
        <span className="preview-pct-pill">{completionPct}% COMPLETE</span>
      </div>

      <div className="dna-holo-stage">
        <span className="dna-orbit-ring" aria-hidden="true" />
        <svg
          className="dna-svg"
          viewBox="0 0 260 245"
          role="img"
          aria-label="Live placement signal preview"
        >
          {[25, 50, 75, 100].map((percent) => {
            const polygon = values
              .map((_, index) => {
                const angle = (index * 2 * Math.PI) / values.length - Math.PI / 2;
                const scaledRadius = radius * (percent / 100);
                return `${centerX + scaledRadius * Math.cos(angle)},${centerY + scaledRadius * Math.sin(angle)}`;
              })
              .join(" ");

            return (
              <polygon
                key={percent}
                points={polygon}
                fill={percent === 100 ? "rgba(15, 23, 42, 0.12)" : "none"}
                stroke="rgba(148, 163, 184, 0.2)"
                strokeWidth="1"
                strokeDasharray="3 5"
              />
            );
          })}

          {values.map((_, index) => {
            const angle = (index * 2 * Math.PI) / values.length - Math.PI / 2;
            return (
              <line
                key={index}
                x1={centerX}
                y1={centerY}
                x2={centerX + radius * Math.cos(angle)}
                y2={centerY + radius * Math.sin(angle)}
                stroke="rgba(148, 163, 184, 0.16)"
                strokeWidth="1"
              />
            );
          })}

          <polygon
            className="dna-poly"
            points={points}
            fill="rgba(56, 189, 248, 0.16)"
            stroke="#38bdf8"
            strokeWidth="2"
          />
        </svg>

        <span className="dna-center-icon">
          {loading ? <Activity size={21} /> : <Cpu size={20} />}
        </span>
      </div>

      <h2 className="empty-title">
        {loading ? "Scanning your profile" : "Your signal is ready"}
      </h2>
      <p className="empty-copy">
        {loading
          ? "Running the placement prediction model..."
          : completionPct === 100
          ? "Your profile is complete. Run the analysis to reveal placement intelligence."
          : "Complete the assessment fields to build a live readiness profile."}
      </p>

      <div className="preview-status-row">
        <span className="preview-status-chip">
          <CheckCircle2 size={14} />
          {completionPct}% captured
        </span>
      </div>
    </LiquidGlassCard>
  );
}
