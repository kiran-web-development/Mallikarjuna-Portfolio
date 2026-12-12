export interface GaugeProps {
  value: number;
  displayText?: string;
  color?: string;
  showLabels?: boolean;
  min?: string;
  max?: string;
}

const TOTAL_TICKS = 40;
const CX = 100;
const CY = 100;
const RADIUS = 80;
const TICK_LEN = 10;

export function buildGaugeTicks(value: number) {
  const clamped = Math.max(0, Math.min(100, value));
  const activeCount = Math.round((clamped / 100) * TOTAL_TICKS);

  return Array.from({ length: TOTAL_TICKS }, (_, i) => {
    const angle = Math.PI + (i / (TOTAL_TICKS - 1)) * Math.PI;
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    return {
      x1: +(CX + (RADIUS - TICK_LEN) * cos).toFixed(2),
      y1: +(CY + (RADIUS - TICK_LEN) * sin).toFixed(2),
      x2: +(CX + RADIUS * cos).toFixed(2),
      y2: +(CY + RADIUS * sin).toFixed(2),
      active: i < activeCount,
    };
  });
}

export default function Gauge({
  value,
  displayText,
  color,
  showLabels = false,
  min,
  max,
}: GaugeProps) {
  const ticks = buildGaugeTicks(value);
  const centerLabel = displayText ?? `${value}%`;

  return (
    <div className="w-full max-w-[260px] mx-auto">
      <svg
        viewBox="0 0 200 120"
        className="w-full block"
        role="img"
        aria-label={centerLabel}
      >
        {ticks.map((tick, i) => (
          <line
            key={i}
            x1={tick.x1}
            y1={tick.y1}
            x2={tick.x2}
            y2={tick.y2}
            stroke={
              tick.active ? (color ?? "var(--accent)") : "var(--divider)"
            }
            strokeWidth={2.75}
            strokeLinecap="round"
          />
        ))}
        <text
          x={100}
          y={104}
          textAnchor="middle"
          fontSize={24}
          fontWeight={700}
          fill="var(--text-primary)"
          className="tabular-nums"
        >
          {centerLabel}
        </text>
      </svg>
      {showLabels && (
        <div className="flex justify-between text-[11px] font-medium text-[var(--text-muted)] px-2 tabular-nums">
          <span>{min}</span>
          <span>{max}</span>
        </div>
      )}
    </div>
  );
}

