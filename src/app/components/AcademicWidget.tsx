import { useState } from "react";
import { GraduationCap } from "lucide-react";
import Gauge from "./Gauge";
import { EDUCATION } from "../resume";

const SHORT_LABELS = ["B.Tech", "Inter", "SSC"] as const;

export default function AcademicWidget() {
  const [selected, setSelected] = useState<0 | 1 | 2>(0);
  const current = EDUCATION[selected];

  return (
    <div className="ios-glass-card p-6 sm:p-8 flex flex-col justify-between">
      <div className="flex items-center justify-between gap-3">
        <div className="inline-flex items-center gap-2.5">
          <span className="w-9 h-9 rounded-xl bg-[var(--accent-soft)] text-[var(--accent)] flex items-center justify-center">
            <GraduationCap className="w-4 h-4" />
          </span>
          <div>
            <p className="text-sm font-semibold text-[var(--text-primary)] uppercase tracking-wider">
              Academic Score
            </p>
            <p className="text-xs text-[var(--text-muted)]">
              Verified qualification
            </p>
          </div>
        </div>

        <span className="ios-glass-pill rounded-full px-3 py-1 text-xs font-semibold text-[var(--accent)] tabular-nums">
          {current.scoreLabel}
        </span>
      </div>

      <div className="my-6">
        <Gauge
          value={current.gaugeValue}
          displayText={current.displayValue}
          showLabels
          min={current.min}
          max={current.max}
        />
      </div>

      <div className="border-t border-[var(--divider)] pt-4 mb-5">
        <p className="text-sm font-semibold text-[var(--text-primary)]">
          {current.degree}
        </p>
        <p className="text-xs text-[var(--text-secondary)] mt-1">
          {current.institution}, {current.location}
        </p>
      </div>

      <div
        role="tablist"
        aria-label="Education milestone"
        className="grid grid-cols-3 gap-2"
      >
        {SHORT_LABELS.map((label, index) => {
          const isActive = selected === index;
          return (
            <button
              key={label}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setSelected(index as 0 | 1 | 2)}
              className={`py-2 rounded-full text-xs font-semibold uppercase tracking-wider transition-all cursor-pointer ${
                isActive
                  ? "ios-cta"
                  : "ios-glass-pill text-[var(--text-secondary)]"
              }`}
            >
              {label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

