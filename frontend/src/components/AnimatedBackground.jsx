import { useEffect, useRef } from "react";

const THEME_PALETTES = {
  aurora: [
    [56, 189, 248],  // cyan
    [129, 140, 248], // indigo
    [192, 132, 252], // violet
    [45, 212, 191],  // teal
  ],
  solaris: [
    [251, 113, 133], // rose
    [251, 191, 36],  // amber
    [232, 121, 249], // fuchsia
    [129, 140, 248], // indigo
  ],
  nebula: [
    [52, 211, 153],  // emerald
    [34, 211, 238],  // cyan
    [96, 165, 250],  // blue
    [163, 230, 53],  // lime
  ],
};

export default function AnimatedBackground({ theme = "aurora", mood = "idle" }) {
  const canvasRef = useRef(null);
  const spotlightRef = useRef(null);
  const stateRef = useRef({ theme, mood });

  useEffect(() => {
    stateRef.current = { theme, mood };
  }, [theme, mood]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReduced =
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let animId = 0;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let width = window.innerWidth;
    let height = window.innerHeight;

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();

    const pointer = {
      x: width * 0.5,
      y: height * 0.4,
      targetX: 0,
      targetY: 0,
      camX: 0,
      camY: 0,
      active: false,
    };

    // 3D depth star/node field
    const NODE_COUNT = Math.min(95, Math.max(48, Math.floor((width * height) / 17000)));
    const DEPTH = 1000;

    const nodes = Array.from({ length: NODE_COUNT }, (_, idx) => ({
      x: (Math.random() - 0.5) * width * 1.9,
      y: (Math.random() - 0.5) * height * 1.9,
      z: Math.random() * DEPTH + 60,
      vx: (Math.random() - 0.5) * 0.28,
      vy: (Math.random() - 0.5) * 0.28,
      size: Math.random() * 2.1 + 1.1,
      colorIdx: idx % 4,
      phase: Math.random() * Math.PI * 2,
    }));

    // Click-triggered glass shockwave ripples
    const ripples = [];

    const onMouseMove = (e) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.active = true;
      pointer.targetX = (e.clientX / width - 0.5) * 70;
      pointer.targetY = (e.clientY / height - 0.5) * 50;

      if (spotlightRef.current) {
        spotlightRef.current.style.setProperty("--mx", `${e.clientX}px`);
        spotlightRef.current.style.setProperty("--my", `${e.clientY}px`);
      }
    };

    const onMouseLeave = () => {
      pointer.active = false;
      pointer.targetX = 0;
      pointer.targetY = 0;
    };

    const onClick = (e) => {
      if (prefersReduced) return;
      ripples.push({
        x: e.clientX,
        y: e.clientY,
        radius: 10,
        maxRadius: 240,
        alpha: 0.42,
      });
      if (ripples.length > 5) ripples.shift();
    };

    window.addEventListener("resize", resize);
    window.addEventListener("mousemove", onMouseMove, { passive: true });
    window.addEventListener("mouseleave", onMouseLeave);
    window.addEventListener("click", onClick, { passive: true });

    let tick = 0;
    let warpSpeed = 0.85;

    const render = () => {
      tick += 0.015;
      const { theme: activeTheme, mood: activeMood } = stateRef.current;
      const palette = THEME_PALETTES[activeTheme] || THEME_PALETTES.aurora;

      // Smooth camera parallax lerp
      pointer.camX += (pointer.targetX - pointer.camX) * 0.05;
      pointer.camY += (pointer.targetY - pointer.camY) * 0.05;

      // Smooth warp speed transition when analyzing
      const targetSpeed = activeMood === "loading" ? 9.5 : activeMood === "eligible" ? 1.45 : 0.85;
      warpSpeed += (targetSpeed - warpSpeed) * 0.06;

      ctx.clearRect(0, 0, width, height);

      const focal = 460;
      const projected = [];

      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        const prevZ = n.z;

        if (!prefersReduced) {
          n.z -= warpSpeed;
          n.x += n.vx;
          n.y += n.vy;

          if (n.z <= 25) {
            n.z = DEPTH;
            n.x = (Math.random() - 0.5) * width * 1.9;
            n.y = (Math.random() - 0.5) * height * 1.9;
          }
        }

        const scale = focal / n.z;
        const sx = width * 0.5 + (n.x - pointer.camX) * scale;
        const sy = height * 0.5 + (n.y - pointer.camY) * scale;

        if (sx < -60 || sx > width + 60 || sy < -60 || sy > height + 60) continue;

        const depthAlpha = Math.max(0.08, Math.min(0.95, 1 - n.z / DEPTH));
        const rgb =
          activeMood === "eligible" && i % 3 === 0
            ? [52, 211, 153]
            : activeMood === "ineligible" && i % 3 === 0
            ? [251, 191, 36]
            : palette[n.colorIdx];

        const pulse = 0.78 + 0.22 * Math.sin(tick * 2.1 + n.phase);
        const r = Math.max(0.7, n.size * scale * 0.9 * pulse);

        // Draw warp streak during loading / fast motion
        if (warpSpeed > 2.2) {
          const prevScale = focal / Math.min(DEPTH, prevZ + warpSpeed * 2.6);
          const px = width * 0.5 + (n.x - pointer.camX) * prevScale;
          const py = height * 0.5 + (n.y - pointer.camY) * prevScale;
          ctx.beginPath();
          ctx.moveTo(px, py);
          ctx.lineTo(sx, sy);
          ctx.strokeStyle = `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${(depthAlpha * 0.55).toFixed(3)})`;
          ctx.lineWidth = Math.max(1, r * 0.85);
          ctx.stroke();
        }

        // Glow halo for close foreground particles
        if (depthAlpha > 0.55) {
          const halo = ctx.createRadialGradient(sx, sy, 0, sx, sy, r * 4.2);
          halo.addColorStop(0, `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${(depthAlpha * 0.35).toFixed(3)})`);
          halo.addColorStop(1, `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, 0)`);
          ctx.fillStyle = halo;
          ctx.beginPath();
          ctx.arc(sx, sy, r * 4.2, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.beginPath();
        ctx.arc(sx, sy, r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${(depthAlpha * 0.85).toFixed(3)})`;
        ctx.fill();

        if (depthAlpha > 0.36) {
          projected.push({ sx, sy, depthAlpha, rgb });
        }
      }

      // Neural constellation links between foreground 3D nodes
      for (let i = 0; i < projected.length; i++) {
        const a = projected[i];
        for (let j = i + 1; j < projected.length; j++) {
          const b = projected[j];
          const dx = a.sx - b.sx;
          const dy = a.sy - b.sy;
          const dist = Math.hypot(dx, dy);
          if (dist < 138) {
            const lineAlpha = (1 - dist / 138) * 0.19 * Math.min(a.depthAlpha, b.depthAlpha);
            ctx.beginPath();
            ctx.moveTo(a.sx, a.sy);
            ctx.lineTo(b.sx, b.sy);
            ctx.strokeStyle = `rgba(${a.rgb[0]}, ${a.rgb[1]}, ${a.rgb[2]}, ${lineAlpha.toFixed(3)})`;
            ctx.lineWidth = 0.85;
            ctx.stroke();
          }
        }

        // Interactive pointer tether
        if (pointer.active) {
          const md = Math.hypot(a.sx - pointer.x, a.sy - pointer.y);
          if (md < 165) {
            const ma = (1 - md / 165) * 0.28;
            ctx.beginPath();
            ctx.moveTo(a.sx, a.sy);
            ctx.lineTo(pointer.x, pointer.y);
            ctx.strokeStyle = `rgba(${a.rgb[0]}, ${a.rgb[1]}, ${a.rgb[2]}, ${ma.toFixed(3)})`;
            ctx.lineWidth = 0.9;
            ctx.stroke();
          }
        }
      }

      // Click shockwave glass ripples
      for (let i = ripples.length - 1; i >= 0; i--) {
        const rp = ripples[i];
        rp.radius += 5.2;
        rp.alpha *= 0.955;
        if (rp.alpha < 0.01 || rp.radius > rp.maxRadius) {
          ripples.splice(i, 1);
          continue;
        }
        const rgb = palette[0];
        ctx.beginPath();
        ctx.arc(rp.x, rp.y, rp.radius, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${rp.alpha.toFixed(3)})`;
        ctx.lineWidth = 1.4;
        ctx.stroke();
      }

      if (!prefersReduced) {
        animId = window.requestAnimationFrame(render);
      }
    };

    render();

    return () => {
      window.cancelAnimationFrame(animId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mouseleave", onMouseLeave);
      window.removeEventListener("click", onClick);
    };
  }, []);

  return (
    <div className={`bg-stage mood-${mood}`} aria-hidden="true">
      {/* Conic rotating holographic light field */}
      <div className="aurora-conic" />

      {/* 4 liquid morphing aurora orbs */}
      <div className="aurora-orb orb-1" />
      <div className="aurora-orb orb-2" />
      <div className="aurora-orb orb-3" />
      <div className="aurora-orb orb-4" />

      {/* 3D Perspective floor horizon grid */}
      <div className="bg-perspective-grid" />

      {/* 3D Warp-Field + Neural Constellation + Shockwave Canvas */}
      <canvas ref={canvasRef} className="bg-canvas" />

      {/* Cursor-tracking glass ambient spotlight */}
      <div ref={spotlightRef} className="bg-spotlight" />

      {/* Fine glass grain texture */}
      <div className="bg-noise" />
    </div>
  );
}
