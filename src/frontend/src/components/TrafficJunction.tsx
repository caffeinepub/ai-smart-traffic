import type { DensityMap, SignalState } from "../types";
import { Density, Direction, Variant_red_green_yellow } from "../types";

interface TrafficJunctionProps {
  signals: SignalState[];
  densities: DensityMap;
  emergencyActive: boolean;
}

const SIGNAL_COLORS = {
  [Variant_red_green_yellow.red]: "#E74C3C",
  [Variant_red_green_yellow.green]: "#2ECC71",
  [Variant_red_green_yellow.yellow]: "#F39C12",
};

const INACTIVE = "#1a1a2e";

function getSignalColor(
  signals: SignalState[],
  dir: Direction,
): Variant_red_green_yellow {
  return (
    signals.find((s) => s.direction === dir)?.color ??
    Variant_red_green_yellow.red
  );
}

function getTimer(signals: SignalState[], dir: Direction): number {
  return Number(signals.find((s) => s.direction === dir)?.timer ?? 0);
}

function getDensityCount(density: Density): number {
  if (density === Density.high) return 4;
  if (density === Density.medium) return 2;
  return 1;
}

interface SignalPostProps {
  x: number;
  y: number;
  color: Variant_red_green_yellow;
}

function SignalPost({ x, y, color }: SignalPostProps) {
  const isRed = color === Variant_red_green_yellow.red;
  const isYellow = color === Variant_red_green_yellow.yellow;
  const isGreen = color === Variant_red_green_yellow.green;

  return (
    <g>
      <rect x={x - 3} y={y + 30} width={6} height={20} fill="#555" rx={2} />
      <rect
        x={x - 12}
        y={y}
        width={24}
        height={32}
        rx={4}
        fill="#1a1a1a"
        stroke="#444"
        strokeWidth={1}
      />
      <circle
        cx={x}
        cy={y + 7}
        r={5}
        fill={isRed ? SIGNAL_COLORS[Variant_red_green_yellow.red] : INACTIVE}
        filter={isRed ? "url(#glow-red)" : undefined}
      />
      <circle
        cx={x}
        cy={y + 16}
        r={5}
        fill={
          isYellow ? SIGNAL_COLORS[Variant_red_green_yellow.yellow] : INACTIVE
        }
        filter={isYellow ? "url(#glow-yellow)" : undefined}
      />
      <circle
        cx={x}
        cy={y + 25}
        r={5}
        fill={
          isGreen ? SIGNAL_COLORS[Variant_red_green_yellow.green] : INACTIVE
        }
        filter={isGreen ? "url(#glow-green)" : undefined}
      />
    </g>
  );
}

function CarRect({
  x,
  y,
  w = 16,
  h = 9,
}: {
  x: number;
  y: number;
  w?: number;
  h?: number;
}) {
  return (
    <g>
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        rx={2}
        fill="#4a9eff"
        opacity={0.7}
      />
      <rect
        x={x + 2}
        y={y + 1}
        width={4}
        height={3}
        rx={1}
        fill="#aaddff"
        opacity={0.8}
      />
      <rect
        x={x + 10}
        y={y + 1}
        width={4}
        height={3}
        rx={1}
        fill="#aaddff"
        opacity={0.8}
      />
    </g>
  );
}

const NORTH_DASHES = [40, 90, 140, 190];
const H_DASHES = [30, 80, 130, 370, 420, 470];

export default function TrafficJunction({
  signals,
  densities,
  emergencyActive,
}: TrafficJunctionProps) {
  const northColor = getSignalColor(signals, Direction.north);
  const eastColor = getSignalColor(signals, Direction.east);
  const westColor = getSignalColor(signals, Direction.west);

  const northTimer = getTimer(signals, Direction.north);
  const eastTimer = getTimer(signals, Direction.east);
  const westTimer = getTimer(signals, Direction.west);

  const northCars = getDensityCount(densities.north);
  const eastCars = getDensityCount(densities.east);
  const westCars = getDensityCount(densities.west);

  const timerColor = (c: Variant_red_green_yellow) =>
    c === Variant_red_green_yellow.green
      ? "#2ECC71"
      : c === Variant_red_green_yellow.yellow
        ? "#F39C12"
        : "#E74C3C";

  const densityBg = (d: Density) =>
    d === Density.high
      ? "#7B2D2D"
      : d === Density.medium
        ? "#5C4A1E"
        : "#1A3A2A";

  return (
    <div
      className="rounded-xl overflow-hidden"
      style={{
        backgroundColor: "oklch(0.16 0.008 240)",
        border: "1px solid oklch(0.28 0.01 240)",
      }}
    >
      <div
        className="px-4 py-3 flex items-center justify-between"
        style={{ borderBottom: "1px solid oklch(0.22 0.01 240)" }}
      >
        <span
          className="text-sm font-semibold tracking-wider"
          style={{ color: "oklch(0.72 0.18 145)" }}
        >
          T-JUNCTION LIVE VIEW
        </span>
        {emergencyActive && (
          <span
            className="text-xs font-bold animate-pulse-red px-2 py-1 rounded"
            style={{
              backgroundColor: "oklch(0.62 0.22 25 / 0.2)",
              color: "oklch(0.62 0.22 25)",
              border: "1px solid oklch(0.62 0.22 25 / 0.5)",
            }}
          >
            ⚠ EMERGENCY OVERRIDE
          </span>
        )}
      </div>
      <svg
        viewBox="0 0 500 380"
        className="w-full"
        style={{ backgroundColor: "#111318" }}
        aria-label="T-Junction traffic signal visualization"
        role="img"
      >
        <title>T-Junction Live Traffic Signal View</title>
        <defs>
          <filter id="glow-red" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <filter id="glow-green" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <filter id="glow-yellow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        <rect x={0} y={0} width={500} height={380} fill="#0d1117" />
        <rect x={0} y={240} width={500} height={80} fill="#2a2a2a" />
        <rect x={220} y={0} width={60} height={280} fill="#2a2a2a" />
        <rect x={220} y={240} width={60} height={80} fill="#333" />

        {H_DASHES.map((x) => (
          <rect
            key={`hd-${x}`}
            x={x}
            y={278}
            width={30}
            height={4}
            fill="#fff"
            opacity={0.3}
            rx={1}
          />
        ))}
        {NORTH_DASHES.map((y) => (
          <rect
            key={`vd-${y}`}
            x={248}
            y={y}
            width={4}
            height={24}
            fill="#fff"
            opacity={0.3}
            rx={1}
          />
        ))}

        <rect x={220} y={238} width={60} height={3} fill="#fff" opacity={0.6} />
        <rect x={218} y={240} width={3} height={80} fill="#fff" opacity={0.6} />
        <rect x={279} y={240} width={3} height={80} fill="#fff" opacity={0.6} />

        {Array.from({ length: northCars }).map((_, i) => (
          <CarRect
            key={`north-car-${i + 1}`}
            x={232}
            y={120 - i * 28}
            w={16}
            h={24}
          />
        ))}
        {Array.from({ length: eastCars }).map((_, i) => (
          <CarRect
            key={`east-car-${i + 1}`}
            x={310 + i * 28}
            y={256}
            w={24}
            h={16}
          />
        ))}
        {Array.from({ length: westCars }).map((_, i) => (
          <CarRect
            key={`west-car-${i + 1}`}
            x={160 - i * 28}
            y={286}
            w={24}
            h={16}
          />
        ))}

        <SignalPost x={210} y={205} color={northColor} />
        <SignalPost x={290} y={250} color={eastColor} />
        <SignalPost x={200} y={275} color={westColor} />

        <text
          x={250}
          y={25}
          textAnchor="middle"
          fill="#888"
          fontSize={12}
          fontFamily="monospace"
          letterSpacing={2}
        >
          NORTH
        </text>
        <text
          x={460}
          y={285}
          textAnchor="middle"
          fill="#888"
          fontSize={12}
          fontFamily="monospace"
          letterSpacing={2}
        >
          EAST
        </text>
        <text
          x={40}
          y={285}
          textAnchor="middle"
          fill="#888"
          fontSize={12}
          fontFamily="monospace"
          letterSpacing={2}
        >
          WEST
        </text>

        <g>
          <rect
            x={225}
            y={35}
            width={50}
            height={22}
            rx={4}
            fill="#1a1a2e"
            stroke="#333"
            strokeWidth={1}
          />
          <text
            x={250}
            y={51}
            textAnchor="middle"
            fill={timerColor(northColor)}
            fontSize={13}
            fontWeight="bold"
            fontFamily="monospace"
          >
            {northTimer}s
          </text>
        </g>
        <g>
          <rect
            x={390}
            y={258}
            width={50}
            height={22}
            rx={4}
            fill="#1a1a2e"
            stroke="#333"
            strokeWidth={1}
          />
          <text
            x={415}
            y={274}
            textAnchor="middle"
            fill={timerColor(eastColor)}
            fontSize={13}
            fontWeight="bold"
            fontFamily="monospace"
          >
            {eastTimer}s
          </text>
        </g>
        <g>
          <rect
            x={60}
            y={295}
            width={50}
            height={22}
            rx={4}
            fill="#1a1a2e"
            stroke="#333"
            strokeWidth={1}
          />
          <text
            x={85}
            y={311}
            textAnchor="middle"
            fill={timerColor(westColor)}
            fontSize={13}
            fontWeight="bold"
            fontFamily="monospace"
          >
            {westTimer}s
          </text>
        </g>

        <g>
          <rect
            x={168}
            y={123}
            width={50}
            height={18}
            rx={3}
            fill={densityBg(densities.north)}
          />
          <text
            x={193}
            y={136}
            textAnchor="middle"
            fill="#fff"
            fontSize={10}
            fontFamily="monospace"
          >
            {densities.north.toUpperCase()}
          </text>
        </g>
        <g>
          <rect
            x={340}
            y={260}
            width={50}
            height={18}
            rx={3}
            fill={densityBg(densities.east)}
          />
          <text
            x={365}
            y={273}
            textAnchor="middle"
            fill="#fff"
            fontSize={10}
            fontFamily="monospace"
          >
            {densities.east.toUpperCase()}
          </text>
        </g>
        <g>
          <rect
            x={110}
            y={290}
            width={50}
            height={18}
            rx={3}
            fill={densityBg(densities.west)}
          />
          <text
            x={135}
            y={303}
            textAnchor="middle"
            fill="#fff"
            fontSize={10}
            fontFamily="monospace"
          >
            {densities.west.toUpperCase()}
          </text>
        </g>
      </svg>

      <div
        className="px-4 py-3 flex items-center justify-center gap-6 text-xs"
        style={{
          borderTop: "1px solid oklch(0.22 0.01 240)",
          color: "oklch(0.55 0.01 240)",
        }}
      >
        {(
          [
            { color: "#E74C3C", label: "RED – STOP" },
            { color: "#F39C12", label: "YELLOW – READY" },
            { color: "#2ECC71", label: "GREEN – GO" },
          ] as const
        ).map(({ color, label }) => (
          <div key={label} className="flex items-center gap-1.5">
            <div
              className="w-3 h-3 rounded-full"
              style={{ backgroundColor: color }}
            />
            <span>{label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
