import { useEffect, useRef } from "react";
import type { Theme } from "./Navbar";

const BACKGROUND_LINES = [
  "Non-Voice Support (Email, Chat, Web);",
  "Incident & Service Request Logging // SLA Compliance;",
  "new THREE.MeshPhysicalMaterial({ transmission: 0.95, ior: 1.45 });",
  "const observer = new IntersectionObserver(decodeOnReveal);",
  "B.Tech Computer Science and Engineering · CGPA 8.54;",
  "Query & Escalation Resolution // Basic Troubleshooting;",
  "linear-gradient(45deg, #4B0082, #FF7F50, #FFD700);",
  "linear-gradient(45deg, #B0B8C6, #D8D8DA, #F0F4F7, #fafafa);",
  "Kurnool, Andhra Pradesh // Adaptable to Rotational Shifts;",
];

const GRID_GLYPHS = "*%#$=/10[]{}<>+@";

export function getScrambleTextFill(intensity: number): string {
  const alpha = intensity <= 0.04 ? 0.12 : 0.18 + Math.min(1, intensity) * 0.68;
  return `rgba(0, 0, 0, ${alpha.toFixed(3)})`;
}

interface GridCell {
  x: number;
  y: number;
  char: string;
}

export default function ScrambleGridCanvas({
  theme,
  motionPaused,
}: {
  theme: Theme;
  motionPaused: boolean;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const themeRef = useRef(theme);
  const pausedRef = useRef(motionPaused);
  const syncLoopRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    themeRef.current = theme;
    syncLoopRef.current?.();
  }, [theme]);

  useEffect(() => {
    pausedRef.current = motionPaused;
    syncLoopRef.current?.();
  }, [motionPaused]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let cells: GridCell[] = [];
    const pointer = { x: -9999, y: -9999, active: false };

    const buildGrid = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      cells = [];
      const cols = Math.ceil(width / 15);
      const rows = Math.ceil(height / 26);

      for (let r = 0; r < rows; r++) {
        const line =
          BACKGROUND_LINES[r % BACKGROUND_LINES.length] +
          "   //   " +
          BACKGROUND_LINES[(r + 3) % BACKGROUND_LINES.length] +
          "   ";
        const offset = (r * 7) % line.length;
        for (let c = 0; c < cols; c++) {
          const ch = line[(c + offset) % line.length];
          if (ch !== " ") {
            cells.push({ x: c * 15 + 8, y: r * 26 + 18, char: ch });
          }
        }
      }
    };

    buildGrid();

    let simTime = 0;
    let lastNow = performance.now();
    let rafId = 0;

    const draw = (t: number) => {
      ctx.clearRect(0, 0, width, height);
      const isDark = themeRef.current === "dark";
      const bandWidth = Math.max(95, Math.min(180, width * 0.14));

      if (pointer.active) {
        const glow = ctx.createRadialGradient(
          pointer.x,
          pointer.y,
          4,
          pointer.x,
          pointer.y,
          155
        );
        if (isDark) {
          glow.addColorStop(0, "rgba(255, 215, 0, 0.18)");
          glow.addColorStop(0.5, "rgba(255, 127, 80, 0.12)");
          glow.addColorStop(1, "rgba(75, 0, 130, 0)");
        } else {
          glow.addColorStop(0, "rgba(56, 70, 100, 0.12)");
          glow.addColorStop(0.55, "rgba(176, 184, 198, 0.14)");
          glow.addColorStop(1, "rgba(250, 250, 250, 0)");
        }
        ctx.fillStyle = glow;
        ctx.fillRect(0, 0, width, height);
      }

      ctx.font =
        '500 12px "SF Mono", ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace';
      ctx.textBaseline = "middle";

      const tickBucket = Math.floor(t * 9);
      for (let i = 0; i < cells.length; i++) {
        const cell = cells[i];
        const waveX =
          width *
          (0.5 +
            0.24 * Math.sin(cell.y * 0.0042 + t * 0.55) +
            0.09 * Math.cos(cell.y * 0.0095 - t * 0.35));
        const waveIntensity = Math.max(0, 1 - Math.abs(cell.x - waveX) / bandWidth);

        let pointerIntensity = 0;
        if (pointer.active) {
          pointerIntensity = Math.max(
            0,
            1 - Math.hypot(cell.x - pointer.x, cell.y - pointer.y) / 155
          );
        }

        const intensity = Math.min(1, Math.max(waveIntensity, pointerIntensity * 0.95));
        let glyph = cell.char;
        if (
          intensity > 0.2 &&
          !pausedRef.current &&
          (i * 31 + tickBucket * 17) % 19 < intensity * 9
        ) {
          glyph = GRID_GLYPHS[(i + tickBucket) % GRID_GLYPHS.length];
        }

        ctx.fillStyle = getScrambleTextFill(intensity);

        ctx.fillText(glyph, cell.x, cell.y);
      }
    };

    const frame = (now: number) => {
      const dt = Math.min((now - lastNow) / 1000, 0.05);
      lastNow = now;
      if (pausedRef.current) {
        rafId = 0;
        return;
      }
      simTime += dt;
      draw(simTime);
      rafId = window.requestAnimationFrame(frame);
    };

    const syncLoop = () => {
      if (pausedRef.current) {
        if (rafId) {
          window.cancelAnimationFrame(rafId);
          rafId = 0;
        }
        draw(simTime);
      } else {
        draw(simTime);
        if (!rafId) {
          lastNow = performance.now();
          rafId = window.requestAnimationFrame(frame);
        }
      }
    };

    syncLoopRef.current = syncLoop;
    syncLoop();

    const onPointerMove = (e: PointerEvent) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.active = true;
      if (pausedRef.current) draw(simTime);
    };

    const onPointerLeave = () => {
      pointer.active = false;
      if (pausedRef.current) draw(simTime);
    };

    const onResize = () => {
      buildGrid();
      draw(simTime);
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerleave", onPointerLeave);
    window.addEventListener("resize", onResize);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerleave", onPointerLeave);
      window.removeEventListener("resize", onResize);
      syncLoopRef.current = null;
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none"
      style={{ zIndex: 2 }}
    />
  );
}

