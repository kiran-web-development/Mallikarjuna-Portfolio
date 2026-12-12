import { useEffect, useRef, useState } from "react";
import { Info } from "lucide-react";
import profileImageUrl from "../../../Gemini_Generated_Image_.png";
import type { Theme } from "./Navbar";

const GRID_COLS = 54;
const GRID_ROWS = 72;
const CANVAS_W = 324; // GRID_COLS * 6
const CANVAS_H = 432; // GRID_ROWS * 6

// Exact crop bounds matching CSS scale(1.38) with transformOrigin "43% 28%"
export const PORTRAIT_CROP = {
  left: 0.43 - 0.43 / 1.38,
  top: 0.28 - 0.28 / 1.38,
  width: 1 / 1.38,
  height: 1 / 1.38,
} as const;

interface BreakPixel {
  col: number;
  row: number;
  r: number;
  g: number;
  b: number;
  ox: number;
  oy: number;
  vx: number;
  vy: number;
  heat: number;
}

export default function HeroPortrait({
  theme,
  motionPaused,
}: {
  theme: Theme;
  motionPaused: boolean;
}) {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const themeRef = useRef(theme);
  const pausedRef = useRef(motionPaused);
  const cellsRef = useRef<BreakPixel[]>([]);
  const pointerRef = useRef({
    gridX: -99,
    gridY: -99,
    prevX: -99,
    prevY: -99,
    active: false,
  });
  const rippleRef = useRef({
    x: 0,
    y: 0,
    radius: 0,
    active: false,
  });
  const renderOnceRef = useRef<(() => void) | null>(null);
  const startAnimRef = useRef<(() => void) | null>(null);

  const [tilt, setTilt] = useState({
    rx: 0,
    ry: 0,
    gx: 50,
    gy: 50,
    hover: false,
  });

  useEffect(() => {
    themeRef.current = theme;
    renderOnceRef.current?.();
  }, [theme]);

  useEffect(() => {
    pausedRef.current = motionPaused;
    if (motionPaused) {
      for (const cell of cellsRef.current) {
        cell.ox = 0;
        cell.oy = 0;
        cell.vx = 0;
        cell.vy = 0;
        cell.heat = 0;
      }
      rippleRef.current.active = false;
      setTilt({ rx: 0, ry: 0, gx: 50, gy: 50, hover: false });
      renderOnceRef.current?.();
    } else {
      startAnimRef.current?.();
    }
  }, [motionPaused]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let cancelled = false;
    let rafId = 0;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(CANVAS_W * dpr);
    canvas.height = Math.floor(CANVAS_H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.imageSmoothingEnabled = false;

    const drawBrokenPixels = () => {
      ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
      const cells = cellsRef.current;
      if (cells.length === 0 || pausedRef.current) return;

      const cellW = CANVAS_W / GRID_COLS;
      const cellH = CANVAS_H / GRID_ROWS;
      const isDark = themeRef.current === "dark";
      const accent = isDark ? [255, 215, 0] : [56, 70, 100];
      const highlight = isDark ? [255, 127, 80] : [170, 136, 255];

      const broken: BreakPixel[] = [];
      for (let i = 0; i < cells.length; i++) {
        const c = cells[i];
        if (
          Math.abs(c.ox) > 0.08 ||
          Math.abs(c.oy) > 0.08 ||
          c.heat > 0.025
        ) {
          broken.push(c);
        }
      }
      if (broken.length === 0) return;

      // Pass 1: reveal dark-indigo/silver glass recess where pixels detached from the photo
      ctx.fillStyle = isDark
        ? "rgba(18, 12, 26, 0.84)"
        : "rgba(240, 244, 247, 0.86)";
      for (let i = 0; i < broken.length; i++) {
        const c = broken[i];
        ctx.fillRect(c.col * cellW, c.row * cellH, cellW, cellH);
      }

      // Pass 2: draw detached photo pixels floating above the gaps
      for (let i = 0; i < broken.length; i++) {
        const c = broken[i];
        const pop = c.heat * 1.6;
        const px = c.col * cellW + c.ox - pop * 0.5;
        const py = c.row * cellH + c.oy - pop * 0.5;
        const w = cellW - 0.4 + pop;
        const h = cellH - 0.4 + pop;

        let r = c.r;
        let g = c.g;
        let b = c.b;
        if (c.heat > 0.05) {
          const tint = (c.col + c.row) % 3 === 0 ? highlight : accent;
          const mixAmt = Math.min(0.45, c.heat * 0.42);
          r = Math.round(r + (tint[0] - r) * mixAmt);
          g = Math.round(g + (tint[1] - g) * mixAmt);
          b = Math.round(b + (tint[2] - b) * mixAmt);
        }

        ctx.fillStyle = `rgb(${r}, ${g}, ${b})`;
        ctx.fillRect(px, py, w, h);
      }
    };

    renderOnceRef.current = drawBrokenPixels;

    const stepPhysics = () => {
      const cells = cellsRef.current;
      if (cells.length === 0) return false;

      const ptr = pointerRef.current;
      const ripple = rippleRef.current;
      let anyActive = false;

      if (ripple.active) {
        ripple.radius += 1.5;
        if (ripple.radius > 78) {
          ripple.active = false;
        } else {
          anyActive = true;
        }
      }

      const vxMouse = ptr.active ? ptr.gridX - ptr.prevX : 0;
      const vyMouse = ptr.active ? ptr.gridY - ptr.prevY : 0;
      ptr.prevX = ptr.gridX;
      ptr.prevY = ptr.gridY;

      for (let i = 0; i < cells.length; i++) {
        const c = cells[i];

        if (ptr.active) {
          const dx = c.col + 0.5 - ptr.gridX;
          const dy = c.row + 0.5 - ptr.gridY;
          const dist = Math.hypot(dx, dy);
          const radius = 6.2;
          if (dist < radius && dist > 0.001) {
            const strength = 1 - dist / radius;
            const push = strength * 1.75;
            c.vx += (dx / dist) * push + vxMouse * strength * 0.28;
            c.vy += (dy / dist) * push + vyMouse * strength * 0.28;
            c.heat = Math.min(1, c.heat + strength * 0.48);
            anyActive = true;
          }
        }

        if (ripple.active) {
          const dx = c.col + 0.5 - ripple.x;
          const dy = c.row + 0.5 - ripple.y;
          const dist = Math.hypot(dx, dy);
          const ringDelta = Math.abs(dist - ripple.radius);
          if (ringDelta < 3.6 && dist > 0.001) {
            const pulse = (1 - ringDelta / 3.6) * 2.1;
            c.vx += (dx / dist) * pulse;
            c.vy += (dy / dist) * pulse;
            c.heat = Math.min(1, c.heat + pulse * 0.4);
          }
        }

        c.vx += -c.ox * 0.14;
        c.vy += -c.oy * 0.14;
        c.vx *= 0.78;
        c.vy *= 0.78;
        c.ox += c.vx;
        c.oy += c.vy;
        c.heat *= 0.9;

        if (
          Math.abs(c.ox) > 0.04 ||
          Math.abs(c.oy) > 0.04 ||
          Math.abs(c.vx) > 0.04 ||
          Math.abs(c.vy) > 0.04 ||
          c.heat > 0.015
        ) {
          anyActive = true;
        } else {
          c.ox = 0;
          c.oy = 0;
          c.vx = 0;
          c.vy = 0;
          c.heat = 0;
        }
      }

      return anyActive || ptr.active;
    };

    const tick = () => {
      if (cancelled || pausedRef.current) {
        rafId = 0;
        return;
      }
      const keepGoing = stepPhysics();
      drawBrokenPixels();
      if (keepGoing) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        rafId = 0;
      }
    };

    const ensureLoop = () => {
      if (!rafId && !pausedRef.current && !cancelled) {
        rafId = window.requestAnimationFrame(tick);
      }
    };
    startAnimRef.current = ensureLoop;

    const img = new Image();
    img.onload = () => {
      if (cancelled) return;
      const sampler = document.createElement("canvas");
      sampler.width = GRID_COLS;
      sampler.height = GRID_ROWS;
      const sctx = sampler.getContext("2d");
      if (!sctx) return;

      sctx.imageSmoothingEnabled = true;
      sctx.imageSmoothingQuality = "high";
      sctx.drawImage(
        img,
        img.width * PORTRAIT_CROP.left,
        img.height * PORTRAIT_CROP.top,
        img.width * PORTRAIT_CROP.width,
        img.height * PORTRAIT_CROP.height,
        0,
        0,
        GRID_COLS,
        GRID_ROWS
      );

      const { data } = sctx.getImageData(0, 0, GRID_COLS, GRID_ROWS);
      const cells: BreakPixel[] = [];
      for (let row = 0; row < GRID_ROWS; row++) {
        for (let col = 0; col < GRID_COLS; col++) {
          const p = (row * GRID_COLS + col) * 4;
          cells.push({
            col,
            row,
            r: data[p],
            g: data[p + 1],
            b: data[p + 2],
            ox: 0,
            oy: 0,
            vx: 0,
            vy: 0,
            heat: 0,
          });
        }
      }
      cellsRef.current = cells;
    };
    img.src = profileImageUrl;

    return () => {
      cancelled = true;
      if (rafId) window.cancelAnimationFrame(rafId);
      renderOnceRef.current = null;
      startAnimRef.current = null;
    };
  }, []);

  const updatePointer = (clientX: number, clientY: number) => {
    const card = cardRef.current;
    const canvas = canvasRef.current;
    if (!card || !canvas) return;

    const cardRect = card.getBoundingClientRect();
    const nx = Math.max(
      0,
      Math.min(1, (clientX - cardRect.left) / Math.max(cardRect.width, 1))
    );
    const ny = Math.max(
      0,
      Math.min(1, (clientY - cardRect.top) / Math.max(cardRect.height, 1))
    );

    if (!pausedRef.current) {
      setTilt({
        rx: (0.5 - ny) * 10,
        ry: (nx - 0.5) * 10,
        gx: nx * 100,
        gy: ny * 100,
        hover: true,
      });
    }

    const rect = canvas.getBoundingClientRect();
    const gx = ((clientX - rect.left) / Math.max(rect.width, 1)) * GRID_COLS;
    const gy = ((clientY - rect.top) / Math.max(rect.height, 1)) * GRID_ROWS;

    if (!pointerRef.current.active) {
      pointerRef.current.prevX = gx;
      pointerRef.current.prevY = gy;
    }
    pointerRef.current.gridX = gx;
    pointerRef.current.gridY = gy;
    pointerRef.current.active = true;
    startAnimRef.current?.();
  };

  const triggerRipple = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas || pausedRef.current) return;
    const rect = canvas.getBoundingClientRect();
    rippleRef.current = {
      x: ((clientX - rect.left) / Math.max(rect.width, 1)) * GRID_COLS,
      y: ((clientY - rect.top) / Math.max(rect.height, 1)) * GRID_ROWS,
      radius: 0.5,
      active: true,
    };
    startAnimRef.current?.();
  };

  return (
    <div
      ref={cardRef}
      onPointerMove={(e) => updatePointer(e.clientX, e.clientY)}
      onPointerLeave={() => {
        pointerRef.current.active = false;
        setTilt({ rx: 0, ry: 0, gx: 50, gy: 50, hover: false });
      }}
      onClick={(e) => triggerRipple(e.clientX, e.clientY)}
      onTouchMove={(e) => {
        const t = e.touches[0];
        if (t) updatePointer(t.clientX, t.clientY);
      }}
      onTouchEnd={() => {
        pointerRef.current.active = false;
      }}
      style={{
        transform: `perspective(900px) rotateX(${tilt.rx.toFixed(2)}deg) rotateY(${tilt.ry.toFixed(2)}deg)`,
        transition: tilt.hover
          ? "transform 120ms ease-out"
          : "transform 450ms ease-out",
      }}
      className="ios-glass-card relative p-2.5 sm:p-3 w-[220px] sm:w-[260px] md:w-[290px] cursor-crosshair select-none overflow-hidden"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-[26px] z-20 transition-opacity duration-300"
        style={{
          opacity: tilt.hover ? 1 : 0,
          background: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, rgba(255,255,255,0.22), transparent 55%)`,
        }}
      />

      <div className="relative w-full aspect-[3/4] overflow-hidden rounded-[18px]">
        <img
          src={profileImageUrl}
          alt="Portrait of Golla Mallikarjuna"
          draggable={false}
          className="w-full h-full object-cover object-center select-none pointer-events-none"
          style={{
            transform: "scale(1.38)",
            transformOrigin: "43% 28%",
          }}
        />
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="absolute inset-0 w-full h-full pointer-events-none z-10"
        />
      </div>

      <p className="mt-2 px-1 flex items-center justify-center gap-1.5 text-[10px] sm:text-[11px] font-medium tracking-wide text-[var(--text-secondary)] text-center">
        <Info className="w-3 h-3 text-[var(--accent)] shrink-0" aria-hidden="true" />
        <span>
          {motionPaused
            ? "Motion paused · Resume to interact"
            : "Hover to break pixels & tilt · Click to ripple"}
        </span>
      </p>
    </div>
  );
}
