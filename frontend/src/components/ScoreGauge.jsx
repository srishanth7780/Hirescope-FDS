import { useEffect, useState } from "react";
import LiquidGlassCard from "./LiquidGlassCard";

export default function ScoreGauge({
  value,
  max = 100,
  suffix = "%",
  label,
  accent = "cyan",
  subtext,
}) {
  const target = Number(value) || 0;
  const [displayVal, setDisplayVal] = useState(0);

  useEffect(() => {
    let frame = 0;
    const duration = 900;
    const start = performance.now();

    const step = (now) => {
      const progress = Math.min(1, (now - start) / duration);
      // Cubic ease-out
      const eased = 1 - Math.pow(1 - progress, 3);
      const next = target * eased;
      setDisplayVal(Number.isInteger(target) ? Math.round(next) : Number(next.toFixed(1)));
      if (progress < 1) {
        frame = requestAnimationFrame(step);
      }
    };

    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [target]);

  const clamped = Math.max(0, Math.min(max, displayVal));
  const pct = (clamped / max) * 100;

  const size = 98;
  const strokeWidth = 7.5;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (pct / 100) * circumference;

  const gradId = `gauge-grad-${accent}-${label.replace(/\s+/g, "-").toLowerCase()}`;
  const stops =
    accent === "purple"
      ? ["#818cf8", "#c084fc", "#f472b6"]
      : ["#22d3ee", "#3b82f6", "#6366f1"];

  const tierText =
    pct >= 75 ? "High Signal" : pct >= 50 ? "Solid Base" : "Growth Zone";

  return (
    <LiquidGlassCard className={`metric-card metric-${accent}`} tiltStrength={7}>
      <div className="metric-top">
        <span className="metric-label">{label}</span>
        {subtext && <span className="metric-pill">{subtext}</span>}
      </div>

      <div className="metric-body">
        <div className="gauge-wrap">
          <svg
            width={size}
            height={size}
            viewBox={`0 0 ${size} ${size}`}
            className="gauge-svg"
          >
            <defs>
              <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor={stops[0]} />
                <stop offset="55%" stopColor={stops[1]} />
                <stop offset="100%" stopColor={stops[2]} />
              </linearGradient>
            </defs>
            <circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              className="gauge-track"
              strokeWidth={strokeWidth}
            />
            <circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              className="gauge-progress"
              stroke={`url(#${gradId})`}
              strokeWidth={strokeWidth}
              strokeDasharray={circumference}
              strokeDashoffset={offset}
            />
          </svg>
          <div className="gauge-center">
            <span className="gauge-number">{displayVal}</span>
            <span className="gauge-suffix">{suffix}</span>
          </div>
        </div>

        <div className="metric-summary">
          <strong className={`metric-value accent-text-${accent}`}>
            {displayVal}
            <span>{suffix}</span>
          </strong>
          <span className="metric-tier">{tierText}</span>
          <p className="metric-hint">
            {pct >= 75
              ? "Strong competitive standing"
              : pct >= 50
              ? "Balanced readiness profile"
              : "Focus on core skill lifts"}
          </p>
        </div>
      </div>
    </LiquidGlassCard>
  );
}
