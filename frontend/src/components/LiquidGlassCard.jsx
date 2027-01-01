import { useRef } from "react";

export default function LiquidGlassCard({
  as: Component = "div",
  children,
  className = "",
  tiltStrength = 4,
  ...props
}) {
  const cardRef = useRef(null);

  function handlePointerMove(event) {
    const card = cardRef.current;
    if (!card) return;

    const rect = card.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width;
    const y = (event.clientY - rect.top) / rect.height;
    const rx = (0.5 - y) * tiltStrength * 2;
    const ry = (x - 0.5) * tiltStrength * 2;

    card.style.setProperty("--rx", `${rx.toFixed(2)}deg`);
    card.style.setProperty("--ry", `${ry.toFixed(2)}deg`);
    card.style.setProperty("--gx", `${(x * 100).toFixed(1)}%`);
    card.style.setProperty("--gy", `${(y * 100).toFixed(1)}%`);
    card.style.setProperty("--g-opacity", "1");
  }

  function handlePointerLeave() {
    const card = cardRef.current;
    if (!card) return;

    card.style.setProperty("--rx", "0deg");
    card.style.setProperty("--ry", "0deg");
    card.style.setProperty("--g-opacity", "0");
  }

  return (
    <Component
      ref={cardRef}
      className={`liquid-glass-card ${className}`}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      {...props}
    >
      <span className="liquid-specular" aria-hidden="true" />
      <span className="liquid-rim" aria-hidden="true" />
      {children}
    </Component>
  );
}
