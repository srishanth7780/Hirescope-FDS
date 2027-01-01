import { useState, useEffect, useMemo } from "react";
import {
  Sparkles,
  GraduationCap,
  Code2,
  Brain,
  Briefcase,
  ArrowRight,
  RotateCcw,
  ShieldCheck,
  ShieldAlert,
  Building2,
  Lightbulb,
  AlertCircle,
  Activity,
  Layers,
  Cpu,
  ChevronDown,
  Wifi,
  WifiOff,
  Target,
  Sliders,
  Zap,
  CheckCircle2,
  Circle,
  Plus,
  Minus,
  Palette,
  LayoutGrid,
  Wand2,
  Printer,
  Flame,
} from "lucide-react";
import AnimatedBackground from "./components/AnimatedBackground";
import LiquidGlassCard from "./components/LiquidGlassCard";
import SkillRadar from "./components/SkillRadar";
import ScoreGauge from "./components/ScoreGauge";
import SignalPreviewOrb from "./components/SignalPreviewOrb";
import "./App.css";

const API =
  import.meta.env.VITE_API_URL ||
  (import.meta.env.PROD
    ? "https://hirescope-p0b7t0ex0-srishanth7780s-projects.vercel.app"
    : "http://127.0.0.1:8000");

const initial = {
  Branch: "CSE",
  CGPA: "",
  Active_Backlogs: "",
  Python_Score: "",
  Java_Score: "",
  SQL_Score: "",
  DSA_Score: "",
  Aptitude_Score: "",
  Communication_Score: "",
  Projects_Completed: "",
  Internships_Completed: "",
  Certifications: "",
};

const groups = [
  {
    id: "academics",
    shortLabel: "Academics",
    title: "Academic Standing",
    subtitle: "Core GPA & backlog status",
    icon: GraduationCap,
    accent: "cyan",
    fields: [
      { key: "CGPA", label: "CGPA", max: 10, step: 0.05, kind: "slider" },
      { key: "Active_Backlogs", label: "Active Backlogs", max: 15, step: 1, kind: "stepper" },
    ],
  },
  {
    id: "tech",
    shortLabel: "Tech Stack",
    title: "Technical Skills",
    subtitle: "Programming & core CS mastery",
    icon: Code2,
    accent: "indigo",
    fields: [
      { key: "Python_Score", label: "Python", max: 100, step: 1, kind: "slider" },
      { key: "Java_Score", label: "Java", max: 100, step: 1, kind: "slider" },
      { key: "SQL_Score", label: "SQL", max: 100, step: 1, kind: "slider" },
      { key: "DSA_Score", label: "Data Structures", max: 100, step: 1, kind: "slider" },
    ],
  },
  {
    id: "aptitude",
    shortLabel: "Aptitude",
    title: "Aptitude & Communication",
    subtitle: "Analytical speed & verbal polish",
    icon: Brain,
    accent: "violet",
    fields: [
      { key: "Aptitude_Score", label: "Aptitude", max: 100, step: 1, kind: "slider" },
      { key: "Communication_Score", label: "Communication", max: 100, step: 1, kind: "slider" },
    ],
  },
  {
    id: "portfolio",
    shortLabel: "Portfolio",
    title: "Practical Experience",
    subtitle: "Projects, internships & credentials",
    icon: Briefcase,
    accent: "emerald",
    fields: [
      { key: "Projects_Completed", label: "Projects", max: 20, step: 1, kind: "stepper" },
      { key: "Internships_Completed", label: "Internships", max: 10, step: 1, kind: "stepper" },
      { key: "Certifications", label: "Certifications", max: 20, step: 1, kind: "stepper" },
    ],
  },
];

const PRESETS = [
  {
    id: "top",
    label: "Top Tech",
    icon: Flame,
    values: {
      CGPA: "9.1",
      Active_Backlogs: "0",
      Python_Score: "92",
      Java_Score: "86",
      SQL_Score: "88",
      DSA_Score: "94",
      Aptitude_Score: "89",
      Communication_Score: "87",
      Projects_Completed: "5",
      Internships_Completed: "2",
      Certifications: "4",
    },
  },
  {
    id: "balanced",
    label: "Balanced",
    icon: Sliders,
    values: {
      CGPA: "7.8",
      Active_Backlogs: "0",
      Python_Score: "76",
      Java_Score: "72",
      SQL_Score: "74",
      DSA_Score: "71",
      Aptitude_Score: "75",
      Communication_Score: "78",
      Projects_Completed: "3",
      Internships_Completed: "1",
      Certifications: "2",
    },
  },
  {
    id: "starter",
    label: "Starter",
    icon: Wand2,
    values: {
      CGPA: "6.4",
      Active_Backlogs: "1",
      Python_Score: "55",
      Java_Score: "48",
      SQL_Score: "52",
      DSA_Score: "45",
      Aptitude_Score: "58",
      Communication_Score: "62",
      Projects_Completed: "1",
      Internships_Completed: "0",
      Certifications: "1",
    },
  },
];

const THEMES = [
  { id: "aurora", label: "Aurora", swatch: "linear-gradient(135deg, #38bdf8, #818cf8)" },
  { id: "solaris", label: "Solaris", swatch: "linear-gradient(135deg, #fb7185, #fbbf24)" },
  { id: "nebula", label: "Nebula", swatch: "linear-gradient(135deg, #34d399, #22d3ee)" },
];

const numericFieldKeys = Object.keys(initial).filter((k) => k !== "Branch");

const avatarGradients = [
  "linear-gradient(135deg, #06b6d4, #3b82f6)",
  "linear-gradient(135deg, #6366f1, #a855f7)",
  "linear-gradient(135deg, #10b981, #06b6d4)",
  "linear-gradient(135deg, #f59e0b, #ef4444)",
  "linear-gradient(135deg, #ec4899, #8b5cf6)",
];

export default function App() {
  const [form, setForm] = useState(initial);
  const [branches, setBranches] = useState(["CSE"]);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [backendStatus, setBackendStatus] = useState("checking");
  const [theme, setTheme] = useState("aurora");
  const [activeTab, setActiveTab] = useState("all");
  const [activePreset, setActivePreset] = useState(null);
  const [checkedTips, setCheckedTips] = useState({});

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  useEffect(() => {
    fetch(`${API}/branches`)
      .then((res) => {
        if (!res.ok) throw new Error("Cannot load branches");
        return res.json();
      })
      .then((data) => {
        const list = Array.isArray(data) ? data : data.branches;
        if (Array.isArray(list) && list.length) {
          setBranches(list);
          setForm((prev) => ({
            ...prev,
            Branch: list.includes(prev.Branch) ? prev.Branch : list[0],
          }));
        }
        setBackendStatus("online");
      })
      .catch(() => {
        setBackendStatus("offline");
        setError("Could not load branches. Check your backend.");
      });
  }, []);

  const filledCount = useMemo(() => {
    return numericFieldKeys.filter((k) => String(form[k]).trim() !== "").length;
  }, [form]);

  const completionPct = Math.round((filledCount / numericFieldKeys.length) * 100);

  const isEligible = result?.eligibility === "Eligible";

  const backgroundMood = loading
    ? "loading"
    : result
    ? isEligible
      ? "eligible"
      : "ineligible"
    : "idle";

  function updateField(key, value) {
    setActivePreset(null);
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function stepField(key, delta, max) {
    setActivePreset(null);
    setForm((prev) => {
      const current = prev[key] === "" ? 0 : Number(prev[key]) || 0;
      const next = Math.max(0, max ? Math.min(max, current + delta) : current + delta);
      return { ...prev, [key]: String(next) };
    });
  }

  function applyPreset(preset) {
    setActivePreset(preset.id);
    setError("");
    setForm((prev) => ({
      ...prev,
      ...preset.values,
    }));
  }

  async function predict(e) {
    e.preventDefault();

    // Ensure all 11 numeric fields are filled even if user is on a focused category tab
    const missingKey = numericFieldKeys.find((k) => String(form[k]).trim() === "");
    if (missingKey) {
      const missingGroup = groups.find((g) => g.fields.some((f) => f.key === missingKey));
      if (missingGroup && activeTab !== "all") {
        setActiveTab(missingGroup.id);
      }
      setError(
        `Please complete all assessment fields before predicting (missing: ${missingKey.replace(
          /_/g,
          " "
        )}).`
      );
      return;
    }

    setLoading(true);
    setError("");
    setResult(null);
    setCheckedTips({});

    const payload = Object.fromEntries(
      Object.entries(form).map(([key, value]) => [
        key,
        key === "Branch" ? value : Number(value),
      ])
    );

    try {
      const response = await fetch(`${API}/predict`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          typeof data.detail === "string"
            ? data.detail
            : JSON.stringify(data.detail || "Prediction failed")
        );
      }

      setResult(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  function handleReset() {
    setForm({ ...initial, Branch: branches[0] });
    setResult(null);
    setError("");
    setActivePreset(null);
    setCheckedTips({});
  }

  function toggleTip(index) {
    setCheckedTips((prev) => ({ ...prev, [index]: !prev[index] }));
  }

  const visibleGroups =
    activeTab === "all" ? groups : groups.filter((g) => g.id === activeTab);

  const tipsTotal = Array.isArray(result?.suggestions) ? result.suggestions.length : 0;
  const tipsDone = Object.values(checkedTips).filter(Boolean).length;

  return (
    <div className="app-shell">
      <AnimatedBackground theme={theme} mood={backgroundMood} />

      {/* Floating Spatial Glass Island Navbar */}
      <header className="glass-nav">
        <div className="nav-inner">
          <div className="brand-block">
            <div className="brand-emblem">
              <Sparkles size={18} />
            </div>
            <div>
              <div className="brand-title">
                HireScope<span>2.0</span>
              </div>
              <p className="brand-subtitle">Spatial Placement Intelligence</p>
            </div>
          </div>

          <div className="nav-controls">
            {/* Live Atmosphere Switcher */}
            <div className="theme-dock" role="group" aria-label="Atmosphere theme">
              <Palette size={14} className="theme-dock-icon" />
              {THEMES.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  className={`theme-pill ${theme === t.id ? "is-active" : ""}`}
                  onClick={() => setTheme(t.id)}
                  title={`${t.label} Glass Atmosphere`}
                >
                  <span className="theme-swatch" style={{ background: t.swatch }} />
                  <span>{t.label}</span>
                </button>
              ))}
            </div>

            {/* Live Backend Status */}
            <span className={`status-pill status-${backendStatus}`}>
              {backendStatus === "online" ? (
                <>
                  <Wifi size={13} />
                  <span>API Live</span>
                </>
              ) : backendStatus === "offline" ? (
                <>
                  <WifiOff size={13} />
                  <span>Backend Offline</span>
                </>
              ) : (
                <>
                  <Activity size={13} className="spin-slow" />
                  <span>Linking…</span>
                </>
              )}
            </span>
          </div>
        </div>
      </header>

      <main className="main-container">
        {/* Cinematic Spatial Hero */}
        <section className="hero-section">
          <div className="eyebrow-pill">
            <Cpu size={14} />
            <span>DATA SCIENCE · SPATIAL CAREER ENGINE</span>
          </div>

          <h1 className="hero-heading">
            Visualize your <span className="gradient-text">placement trajectory.</span>
          </h1>

          <p className="hero-copy">
            Calibrate your academic, coding, and portfolio signals in real time to unlock
            benchmark radar analytics, company match intelligence, and your personal roadmap.
          </p>

          <div className="hero-highlights">
            <div className="glass-pill">
              <Layers size={15} />
              <span>12 Live Signals</span>
            </div>
            <div className="glass-pill">
              <Target size={15} />
              <span>Radar &amp; Gap Matrix</span>
            </div>
            <div className="glass-pill">
              <Building2 size={15} />
              <span>Company Fit Engine</span>
            </div>
            <div className="glass-pill">
              <Zap size={15} />
              <span>Instant Presets</span>
            </div>
          </div>
        </section>

        {/* Main Dual-Column Spatial Workspace */}
        <div className="workspace-grid">
          {/* Left: Interactive Liquid Glass Assessment Cockpit */}
          <LiquidGlassCard
            as="form"
            onSubmit={predict}
            className="assessment-panel"
            tiltStrength={2.2}
          >
            <div className="panel-header">
              <div>
                <h2 className="panel-title">Assessment Cockpit</h2>
                <p className="panel-muted">Slide, step, or type your placement metrics.</p>
              </div>

              <div className="completion-ring-badge">
                <span className="completion-pct">{completionPct}%</span>
                <small>
                  {filledCount}/{numericFieldKeys.length}
                </small>
              </div>
            </div>

            {/* Live Progress Bar */}
            <div className="completion-track" aria-hidden="true">
              <div
                className="completion-fill"
                style={{ width: `${completionPct}%` }}
              />
            </div>

            {/* Quick-Fill Persona Presets */}
            <div className="preset-bar">
              <span className="preset-label">Quick Try:</span>
              <div className="preset-pills">
                {PRESETS.map((preset) => {
                  const PIcon = preset.icon;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      className={`preset-chip ${activePreset === preset.id ? "is-active" : ""}`}
                      onClick={() => applyPreset(preset)}
                    >
                      <PIcon size={13} />
                      <span>{preset.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Branch Selector */}
            <div className="branch-field">
              <label htmlFor="branch-select" className="field-label">
                Academic Branch
              </label>
              <div className="select-shell">
                <select
                  id="branch-select"
                  value={form.Branch}
                  onChange={(e) => setForm({ ...form, Branch: e.target.value })}
                >
                  {branches.map((b) => (
                    <option key={b} value={b}>
                      {b}
                    </option>
                  ))}
                </select>
                <ChevronDown size={16} className="select-chevron" />
              </div>
            </div>

            {/* Category Deck Filter Tabs */}
            <div className="deck-tabs" role="tablist" aria-label="Assessment sections">
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === "all"}
                className={`deck-tab ${activeTab === "all" ? "is-active" : ""}`}
                onClick={() => setActiveTab("all")}
              >
                <LayoutGrid size={13} />
                <span>All</span>
              </button>
              {groups.map((g) => {
                const gFilled = g.fields.filter(
                  (f) => String(form[f.key]).trim() !== ""
                ).length;
                const gDone = gFilled === g.fields.length;
                return (
                  <button
                    key={g.id}
                    type="button"
                    role="tab"
                    aria-selected={activeTab === g.id}
                    className={`deck-tab ${activeTab === g.id ? "is-active" : ""} ${
                      gDone ? "is-done" : ""
                    }`}
                    onClick={() => setActiveTab(g.id)}
                  >
                    <span>{g.shortLabel}</span>
                    <span className="tab-count">
                      {gFilled}/{g.fields.length}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Interactive Glass Input Cards */}
            <div className="groups-stack">
              {visibleGroups.map((group) => {
                const IconComponent = group.icon;
                return (
                  <section className="form-group-card" key={group.id}>
                    <div className="group-header">
                      <div className={`group-icon icon-${group.accent}`}>
                        <IconComponent size={16} />
                      </div>
                      <div>
                        <h3 className="group-title">{group.title}</h3>
                        <p className="group-subtitle">{group.subtitle}</p>
                      </div>
                    </div>

                    <div className="fields-stack">
                      {group.fields.map((field) => {
                        const val = form[field.key];
                        const numVal = val === "" ? 0 : Number(val);
                        const pct =
                          field.max && val !== "" && !Number.isNaN(numVal)
                            ? Math.max(0, Math.min(100, (numVal / field.max) * 100))
                            : 0;

                        if (field.kind === "slider") {
                          return (
                            <div className="slider-field" key={field.key}>
                              <div className="slider-top">
                                <label htmlFor={`input-${field.key}`} className="field-name">
                                  {field.label}
                                </label>
                                <div className="inline-num-wrap">
                                  <input
                                    id={`input-${field.key}`}
                                    type="number"
                                    min="0"
                                    max={field.max}
                                    step={field.step}
                                    placeholder="0"
                                    value={val}
                                    onChange={(e) => updateField(field.key, e.target.value)}
                                    className="inline-num-input"
                                  />
                                  <span className="inline-num-max">/{field.max}</span>
                                </div>
                              </div>

                              <div className="liquid-range-wrap">
                                <div className="liquid-range-track">
                                  <div
                                    className={`liquid-range-fill fill-${group.accent}`}
                                    style={{ width: `${pct}%` }}
                                  />
                                </div>
                                <input
                                  type="range"
                                  min="0"
                                  max={field.max}
                                  step={field.step}
                                  value={val === "" ? 0 : numVal}
                                  onChange={(e) => updateField(field.key, e.target.value)}
                                  className="liquid-range-input"
                                  aria-label={`${field.label} slider`}
                                />
                              </div>
                            </div>
                          );
                        }

                        return (
                          <div className="stepper-field" key={field.key}>
                            <label htmlFor={`input-${field.key}`} className="field-name">
                              {field.label}
                            </label>
                            <div className="stepper-controls">
                              <button
                                type="button"
                                className="stepper-btn"
                                onClick={() => stepField(field.key, -1, field.max)}
                                aria-label={`Decrease ${field.label}`}
                              >
                                <Minus size={14} />
                              </button>
                              <input
                                id={`input-${field.key}`}
                                type="number"
                                min="0"
                                step={field.step}
                                placeholder="0"
                                value={val}
                                onChange={(e) => updateField(field.key, e.target.value)}
                                className="stepper-input"
                              />
                              <button
                                type="button"
                                className="stepper-btn"
                                onClick={() => stepField(field.key, 1, field.max)}
                                aria-label={`Increase ${field.label}`}
                              >
                                <Plus size={14} />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </section>
                );
              })}
            </div>

            {/* Form Actions */}
            <div className="form-actions">
              <button type="submit" className="btn-primary-glow" disabled={loading}>
                <span className="btn-shimmer" aria-hidden="true" />
                {loading ? (
                  <>
                    <span className="btn-spinner" />
                    <span>Running Neural Analysis…</span>
                  </>
                ) : (
                  <>
                    <Zap size={17} />
                    <span>Predict My Placement</span>
                    <ArrowRight size={18} className="btn-arrow" />
                  </>
                )}
              </button>

              <button
                type="button"
                className="btn-glass-secondary"
                onClick={handleReset}
              >
                <RotateCcw size={15} />
                <span>Reset</span>
              </button>
            </div>

            {error && (
              <div className="glass-error" role="alert">
                <AlertCircle size={18} />
                <span>{error}</span>
              </div>
            )}
          </LiquidGlassCard>

          {/* Right: Live Holographic DNA Preview OR Spatial Results Dashboard */}
          <section className="results-column">
            {!result ? (
              <SignalPreviewOrb
                form={form}
                completionPct={completionPct}
                loading={loading}
              />
            ) : (
              <div className="results-stack">
                <div className="results-heading-bar">
                  <div>
                    <span className="results-kicker">LIVE PREDICTION TELEMETRY</span>
                    <h2 className="panel-title">Your Placement Intelligence</h2>
                  </div>

                  <div className="results-header-actions">
                    <span className="branch-tag">{form.Branch}</span>
                    <button
                      type="button"
                      className="btn-icon-glass no-print"
                      onClick={() => window.print()}
                      title="Print or Save Report"
                    >
                      <Printer size={15} />
                      <span>Export</span>
                    </button>
                  </div>
                </div>

                {/* Top 3 3D Tilt KPI Cards */}
                <div className="kpi-grid">
                  <LiquidGlassCard
                    className={`eligibility-card ${
                      isEligible ? "is-eligible" : "is-ineligible"
                    }`}
                    tiltStrength={7}
                  >
                    <div className="metric-top">
                      <span className="metric-label">Test Eligibility</span>
                      <span
                        className={`status-dot ${
                          isEligible ? "dot-green" : "dot-red"
                        }`}
                      />
                    </div>

                    <div className="eligibility-body">
                      <div className="eligibility-icon-wrap">
                        {isEligible ? (
                          <ShieldCheck size={30} />
                        ) : (
                          <ShieldAlert size={30} />
                        )}
                      </div>
                      <div>
                        <strong
                          className={`eligibility-value ${
                            isEligible
                              ? "accent-text-emerald"
                              : "accent-text-rose"
                          }`}
                        >
                          {result.eligibility}
                        </strong>
                        <p className="metric-hint">
                          {isEligible
                            ? "Clears screening benchmark"
                            : "Needs academic or skill boost"}
                        </p>
                      </div>
                    </div>
                  </LiquidGlassCard>

                  <ScoreGauge
                    label="Placement Score"
                    value={result.placement_score}
                    max={100}
                    suffix="%"
                    accent="cyan"
                    subtext="Predicted"
                  />

                  <ScoreGauge
                    label="Readiness Score"
                    value={result.readiness_score}
                    max={100}
                    suffix="/100"
                    accent="purple"
                    subtext="Composite"
                  />
                </div>

                {/* Dual-View Skill Radar / Gap Matrix */}
                {Array.isArray(result.skill_analysis) &&
                  result.skill_analysis.length > 0 && (
                    <LiquidGlassCard className="section-panel" tiltStrength={2}>
                      <div className="section-head">
                        <div>
                          <h2 className="panel-title">Skill Performance Analysis</h2>
                          <p className="panel-muted">
                            Switch between the interactive radar web and exact benchmark gap bars.
                          </p>
                        </div>
                      </div>

                      <SkillRadar skills={result.skill_analysis} />
                    </LiquidGlassCard>
                  )}

                {/* Elevated Company Match Cards */}
                {Array.isArray(result.recommended_companies) &&
                  result.recommended_companies.length > 0 && (
                    <LiquidGlassCard className="section-panel" tiltStrength={2}>
                      <div className="section-head">
                        <div>
                          <h2 className="panel-title">Recommended Companies</h2>
                          <p className="panel-muted">
                            Ranked by compatibility with your predicted skill profile.
                          </p>
                        </div>
                        <span className="count-pill">
                          {result.recommended_companies.length} matches
                        </span>
                      </div>

                      <div className="companies-list">
                        {result.recommended_companies.map((c, i) => {
                          const matchVal = Math.max(
                            0,
                            Math.min(100, Number(c.skill_match) || 0)
                          );
                          const fitLabel =
                            matchVal >= 80
                              ? "Strong Fit"
                              : matchVal >= 60
                              ? "Good Match"
                              : "Stretch Target";
                          const fitClass =
                            matchVal >= 80
                              ? "fit-strong"
                              : matchVal >= 60
                              ? "fit-good"
                              : "fit-stretch";

                          return (
                            <div
                              className="company-glass-card"
                              key={`${c.company}-${i}`}
                              style={{ animationDelay: `${i * 70}ms` }}
                            >
                              <div className="company-row">
                                <div
                                  className="company-avatar"
                                  style={{
                                    background:
                                      avatarGradients[i % avatarGradients.length],
                                  }}
                                >
                                  {c.company?.[0] || "?"}
                                </div>

                                <div className="company-info">
                                  <div className="company-title-row">
                                    <strong>{c.company}</strong>
                                    <span className={`fit-badge ${fitClass}`}>
                                      {fitLabel}
                                    </span>
                                  </div>
                                  <p>{c.role}</p>
                                </div>

                                <div className="company-match">
                                  <strong>{c.skill_match}%</strong>
                                  <span>Match</span>
                                </div>
                              </div>

                              <div className="match-track">
                                <div
                                  className="match-fill"
                                  style={{ width: `${matchVal}%` }}
                                />
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </LiquidGlassCard>
                  )}

                {/* Interactive Actionable Suggestions Checklist */}
                {Array.isArray(result.suggestions) &&
                  result.suggestions.length > 0 && (
                    <LiquidGlassCard className="section-panel" tiltStrength={2}>
                      <div className="section-head">
                        <div>
                          <h2 className="panel-title">Interactive Improvement Roadmap</h2>
                          <p className="panel-muted">
                            Click any suggestion to check it off your personal action plan.
                          </p>
                        </div>
                        <span className="count-pill">
                          {tipsDone}/{tipsTotal} planned
                        </span>
                      </div>

                      <div className="roadmap-progress-track" aria-hidden="true">
                        <div
                          className="roadmap-progress-fill"
                          style={{
                            width: `${
                              tipsTotal ? Math.round((tipsDone / tipsTotal) * 100) : 0
                            }%`,
                          }}
                        />
                      </div>

                      <div className="suggestions-list">
                        {result.suggestions.map((s, i) => {
                          const isChecked = !!checkedTips[i];
                          return (
                            <button
                              type="button"
                              className={`suggestion-glass-item ${
                                isChecked ? "is-checked" : ""
                              }`}
                              key={i}
                              onClick={() => toggleTip(i)}
                              style={{ animationDelay: `${i * 60}ms` }}
                            >
                              <div className="suggestion-check">
                                {isChecked ? (
                                  <CheckCircle2 size={18} />
                                ) : (
                                  <Circle size={18} />
                                )}
                              </div>
                              <p>{s}</p>
                              <div className="suggestion-badge" aria-hidden="true">
                                <Lightbulb size={14} />
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </LiquidGlassCard>
                  )}

                {result.disclaimer && (
                  <p className="glass-disclaimer">{result.disclaimer}</p>
                )}
              </div>
            )}
          </section>
        </div>
      </main>

      <footer className="glass-footer">
        <span>HireScope 2.0</span>
        <span className="footer-sep">·</span>
        <span>Foundation of Data Science Project</span>
      </footer>
    </div>
  );
}
