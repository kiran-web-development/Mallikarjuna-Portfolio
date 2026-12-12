import { Moon, Pause, Play, Sun } from "lucide-react";

export type Theme = "light" | "dark";

const NAV_ITEMS = [
  { label: "About", href: "#about" },
  { label: "Skills", href: "#skills" },
  { label: "Education", href: "#education" },
  { label: "Links", href: "#links" },
  { label: "Contact", href: "#contact" },
] as const;

export function FloatingControls({
  theme,
  onToggleTheme,
  motionPaused,
  onToggleMotion,
}: {
  theme: Theme;
  onToggleTheme: () => void;
  motionPaused: boolean;
  onToggleMotion: () => void;
}) {
  const isDark = theme === "dark";

  return (
    <div
      data-no-scramble="true"
      className="fixed top-3 right-[clamp(14px,2vw,28px)] z-50 flex items-center gap-2 select-none"
    >
      <button
        type="button"
        onClick={onToggleMotion}
        aria-pressed={motionPaused}
        aria-label={
          motionPaused ? "Resume motion animations" : "Pause motion animations"
        }
        className="ios-glass-pill flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold tracking-wide cursor-pointer"
      >
        {motionPaused ? (
          <>
            <Play size={12} aria-hidden="true" className="fill-current" />
            <span>Resume motion</span>
          </>
        ) : (
          <>
            <Pause size={12} aria-hidden="true" />
            <span>Pause motion</span>
          </>
        )}
      </button>

      <button
        type="button"
        role="switch"
        aria-checked={isDark}
        aria-label={`Color theme switch, currently ${isDark ? "Dark" : "Light"} mode`}
        onClick={onToggleTheme}
        className="ios-glass-pill flex items-center gap-2 rounded-full px-3.5 py-2 text-xs font-semibold tracking-wide cursor-pointer"
      >
        {isDark ? (
          <>
            <Sun
              size={14}
              aria-hidden="true"
              className="text-[var(--accent)]"
            />
            <span>Light</span>
          </>
        ) : (
          <>
            <Moon
              size={14}
              aria-hidden="true"
              className="text-[var(--accent)]"
            />
            <span>Dark</span>
          </>
        )}
      </button>
    </div>
  );
}

export default function Navbar() {
  return (
    <nav aria-label="Primary" className="w-full z-20">
      <div className="w-full flex flex-wrap justify-between items-center gap-3 px-[clamp(14px,2vw,28px)] pt-16 md:pt-[72px]">
        {NAV_ITEMS.map((item) => (
          <a
            key={item.href}
            href={item.href}
            className="text-[var(--text-primary)] font-medium uppercase tracking-wider text-xs sm:text-sm md:text-lg lg:text-[1.4rem] hover:text-[var(--accent)] transition-colors duration-200"
          >
            {item.label}
          </a>
        ))}
      </div>
    </nav>
  );
}

