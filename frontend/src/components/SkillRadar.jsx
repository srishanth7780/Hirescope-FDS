import { useState } from "react";
import { Radar, BarChart3 } from "lucide-react";

export default function SkillRadar({ skills = [] }) {
  const [activeIndex, setActiveIndex] = useState(null);
  const [viewMode, setViewMode] = useState("radar");

  if (!skills.length) return null;

  const cx = 215;
  const cy = 165;
  const maxRadius = 112;

  const point = (value, i, radius = maxRadius) => {
    const angle = (i * 2 * Math.PI) / skills.length - Math.PI / 2;
    return [
      cx + radius * (value / 100) * Math.cos(angle),
      cy + radius * (value / 100) * Math.sin(angle),
    ];
  };

  const polygon = (key) =>
    skills.map((s, i) => point(s[key], i).join(",")).join(" ");

  const activeSkill = activeIndex !== null ? skills[activeIndex] : null;

  return (
    <div className="radar-wrapper">
      {/* View Mode Switcher */}
      <div className="radar-toolbar">
        <div className="radar-legend">
          <div className="legend-pill">
            <span className="legend-dot dot-user" />
            <span>Your Skills</span>
          </div>
          <div className="legend-pill">
            <span className="legend-dot dot-bench" />
            <span>Benchmark</span>
          </div>
        </div>

        <div className="segmented-toggle" role="tablist" aria-label="Skill visualization view">
          <button
            type="button"
            role="tab"
            aria-selected={viewMode === "radar"}
            className={`seg-btn ${viewMode === "radar" ? "is-active" : ""}`}
            onClick={() => setViewMode("radar")}
          >
            <Radar size={14} />
            <span>Radar</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={viewMode === "bars"}
            className={`seg-btn ${viewMode === "bars" ? "is-active" : ""}`}
            onClick={() => setViewMode("bars")}
          >
            <BarChart3 size={14} />
            <span>Gap Matrix</span>
          </button>
        </div>
      </div>

      {viewMode === "radar" ? (
        <div className="radar-stage">
          <svg
            viewBox="0 0 430 330"
            className="radar-svg"
            role="img"
            aria-label="Skill Performance Radar Chart"
          >
            <defs>
              <linearGradient id="userRadarFill" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#22d3ee" stopOpacity="0.46" />
                <stop offset="100%" stopColor="#818cf8" stopOpacity="0.24" />
              </linearGradient>
              <linearGradient id="userRadarStroke" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#38bdf8" />
                <stop offset="100%" stopColor="#c084fc" />
              </linearGradient>
              <linearGradient id="benchRadarFill" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#2dd4bf" stopOpacity="0.22" />
                <stop offset="100%" stopColor="#10b981" stopOpacity="0.06" />
              </linearGradient>
              <filter id="radarGlow" x="-25%" y="-25%" width="150%" height="150%">
                <feGaussianBlur stdDeviation="3.8" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {/* Concentric webs */}
            {[20, 40, 60, 80, 100].map((v) => (
              <polygon
                key={v}
                points={skills.map((_, i) => point(v, i).join(",")).join(" ")}
                fill={v === 100 ? "rgba(15, 23, 42, 0.32)" : "none"}
                stroke="rgba(148, 163, 184, 0.16)"
                strokeWidth={v === 100 ? "1.2" : "1"}
                strokeDasharray={v === 100 ? "none" : "3 3"}
              />
            ))}

            {/* Scale markers */}
            {[40, 80, 100].map((v) => {
              const [, y] = point(v, 0);
              return (
                <text
                  key={v}
                  x={cx + 6}
                  y={y + 4}
                  fill="rgba(148, 163, 184, 0.55)"
                  fontSize="9"
                  fontWeight="600"
                >
                  {v}
                </text>
              );
            })}

            {/* Spokes & labels */}
            {skills.map((s, i) => {
              const [x, y] = point(100, i);
              const [lx, ly] = point(100, i, maxRadius + 28);
              const isHovered = activeIndex === i;

              return (
                <g key={s.skill}>
                  <line
                    x1={cx}
                    y1={cy}
                    x2={x}
                    y2={y}
                    stroke={
                      isHovered
                        ? "rgba(56, 189, 248, 0.65)"
                        : "rgba(148, 163, 184, 0.16)"
                    }
                    strokeWidth={isHovered ? "1.6" : "1"}
                  />
                  <text
                    x={lx}
                    y={ly + 4}
                    textAnchor="middle"
                    fill={isHovered ? "#f8fafc" : "#cbd5e1"}
                    fontSize="11.5"
                    fontWeight={isHovered ? "700" : "500"}
                    className="radar-label"
                    onMouseEnter={() => setActiveIndex(i)}
                    onMouseLeave={() => setActiveIndex(null)}
                  >
                    {s.skill}
                  </text>
                </g>
              );
            })}

            {/* Benchmark polygon */}
            <polygon
              points={polygon("benchmark")}
              fill="url(#benchRadarFill)"
              stroke="#2dd4bf"
              strokeWidth="1.8"
              strokeDasharray="5 3"
            />

            {/* User polygon */}
            <polygon
              points={polygon("score")}
              fill="url(#userRadarFill)"
              stroke="url(#userRadarStroke)"
              strokeWidth="2.6"
              filter="url(#radarGlow)"
            />

            {/* Interactive vertices */}
            {skills.map((s, i) => {
              const [ux, uy] = point(s.score, i);
              const [bx, by] = point(s.benchmark, i);
              const isHovered = activeIndex === i;

              return (
                <g
                  key={`pts-${s.skill}`}
                  onMouseEnter={() => setActiveIndex(i)}
                  onMouseLeave={() => setActiveIndex(null)}
                  style={{ cursor: "pointer" }}
                >
                  <circle cx={bx} cy={by} r={isHovered ? 4.2 : 2.8} fill="#2dd4bf" />
                  <circle
                    cx={ux}
                    cy={uy}
                    r={isHovered ? 6.8 : 4.4}
                    fill="#38bdf8"
                    stroke="#040712"
                    strokeWidth="2"
                  />
                  <circle cx={ux} cy={uy} r="15" fill="transparent" />
                </g>
              );
            })}
          </svg>

          {activeSkill && (
            <div className="radar-tooltip">
              <span className="radar-tooltip-title">{activeSkill.skill}</span>
              <div className="radar-tooltip-row">
                <span>Your Score</span>
                <strong className="accent-text-cyan">{activeSkill.score}</strong>
              </div>
              <div className="radar-tooltip-row">
                <span>Benchmark</span>
                <strong className="accent-text-teal">{activeSkill.benchmark}</strong>
              </div>
              <div className="radar-tooltip-row">
                <span>Delta</span>
                <strong
                  className={
                    activeSkill.score >= activeSkill.benchmark
                      ? "accent-text-emerald"
                      : "accent-text-rose"
                  }
                >
                  {activeSkill.score >= activeSkill.benchmark ? "+" : ""}
                  {Math.round(activeSkill.score - activeSkill.benchmark)}
                </strong>
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="gap-matrix">
          {skills.map((s, i) => {
            const delta = Math.round(s.score - s.benchmark);
            const positive = delta >= 0;
            const userW = Math.max(0, Math.min(100, Number(s.score) || 0));
            const benchW = Math.max(0, Math.min(100, Number(s.benchmark) || 0));

            return (
              <div
                key={s.skill}
                className={`gap-row ${activeIndex === i ? "is-active" : ""}`}
                onMouseEnter={() => setActiveIndex(i)}
                onMouseLeave={() => setActiveIndex(null)}
              >
                <div className="gap-row-top">
                  <span className="gap-skill-name">{s.skill}</span>
                  <div className="gap-nums">
                    <span className="gap-score">
                      You <strong>{s.score}</strong>
                    </span>
                    <span className="gap-bench">
                      Target <strong>{s.benchmark}</strong>
                    </span>
                    <span className={`skill-delta ${positive ? "pos" : "neg"}`}>
                      {positive ? `+${delta}` : delta}
                    </span>
                  </div>
                </div>
                <div className="gap-bar-track">
                  <div
                    className="gap-bar-user"
                    style={{ width: `${userW}%` }}
                  />
                  <div
                    className="gap-bench-marker"
                    style={{ left: `${benchW}%` }}
                    title={`Benchmark: ${s.benchmark}`}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Interactive skill delta chips */}
      <div className="skill-chips">
        {skills.map((s, i) => {
          const delta = Math.round(s.score - s.benchmark);
          const positive = delta >= 0;
          return (
            <button
              type="button"
              key={s.skill}
              className={`skill-chip ${activeIndex === i ? "is-active" : ""}`}
              onMouseEnter={() => setActiveIndex(i)}
              onMouseLeave={() => setActiveIndex(null)}
              onFocus={() => setActiveIndex(i)}
              onBlur={() => setActiveIndex(null)}
            >
              <span className="skill-chip-name">{s.skill}</span>
              <span className="skill-chip-nums">
                <strong>{s.score}</strong>
                <span className={`skill-delta ${positive ? "pos" : "neg"}`}>
                  {positive ? `+${delta}` : delta}
                </span>
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
