import { Activity, AlertCircle, Car, Clock } from "lucide-react";
import AdminControlPanel from "../components/AdminControlPanel";
import TrafficJunction from "../components/TrafficJunction";
import {
  type AppState,
  type Direction,
  Variant_verified_pending_dismissed,
  Variant_wrong_way_red_light_no_stop_speeding,
} from "../types";

interface DashboardProps {
  state: AppState;
  onForceGreen: (direction: Direction) => void;
  onAllRed: () => void;
  onResetCycle: () => void;
  onToggleManualMode: (mode: boolean) => void;
  onActivateEmergency: (direction: Direction) => void;
}

const VIOLATION_LABELS: Record<string, string> = {
  [Variant_wrong_way_red_light_no_stop_speeding.speeding]: "Speeding",
  [Variant_wrong_way_red_light_no_stop_speeding.red_light]: "Red Light",
  [Variant_wrong_way_red_light_no_stop_speeding.wrong_way]: "Wrong Way",
  [Variant_wrong_way_red_light_no_stop_speeding.no_stop]: "No Stop",
};

const STATUS_STYLES: Record<string, { bg: string; color: string }> = {
  [Variant_verified_pending_dismissed.verified]: {
    bg: "oklch(0.72 0.18 145 / 0.15)",
    color: "oklch(0.72 0.18 145)",
  },
  [Variant_verified_pending_dismissed.pending]: {
    bg: "oklch(0.78 0.20 75 / 0.15)",
    color: "oklch(0.78 0.20 75)",
  },
  [Variant_verified_pending_dismissed.dismissed]: {
    bg: "oklch(0.35 0.01 240 / 0.5)",
    color: "oklch(0.55 0.01 240)",
  },
};

export default function Dashboard({
  state,
  onForceGreen,
  onAllRed,
  onResetCycle,
  onToggleManualMode,
  onActivateEmergency,
}: DashboardProps) {
  const { signals, stats, violations, densities, emergencyActive, manualMode } =
    state;

  const recentViolations = violations.slice(0, 5);

  return (
    <div data-ocid="dashboard.page" className="flex gap-6">
      {/* Left Column - 70% */}
      <div className="flex flex-col gap-5" style={{ flex: "0 0 68%" }}>
        <TrafficJunction
          signals={signals}
          densities={densities}
          emergencyActive={emergencyActive}
        />
        <AdminControlPanel
          manualMode={manualMode}
          onForceGreen={onForceGreen}
          onAllRed={onAllRed}
          onResetCycle={onResetCycle}
          onToggleManualMode={onToggleManualMode}
          onActivateEmergency={onActivateEmergency}
        />
      </div>

      {/* Right Column - 30% */}
      <div className="flex flex-col gap-4" style={{ flex: "1" }}>
        {/* Stats Cards */}
        <div
          data-ocid="dashboard.stats.card"
          className="rounded-xl p-4"
          style={{
            backgroundColor: "oklch(0.16 0.008 240)",
            border: "1px solid oklch(0.28 0.01 240)",
          }}
        >
          <div className="flex items-center gap-2 mb-2">
            <AlertCircle
              className="w-4 h-4"
              style={{ color: "oklch(0.62 0.22 25)" }}
            />
            <span className="text-xs" style={{ color: "oklch(0.55 0.01 240)" }}>
              LIVE VIOLATIONS
            </span>
          </div>
          <div
            className="text-3xl font-bold"
            style={{ color: "oklch(0.62 0.22 25)" }}
          >
            {Number(stats?.liveViolations ?? 0)}
          </div>
          <div
            className="text-xs mt-1"
            style={{ color: "oklch(0.45 0.01 240)" }}
          >
            Active incidents
          </div>
        </div>

        <div
          data-ocid="dashboard.vehicles.card"
          className="rounded-xl p-4"
          style={{
            backgroundColor: "oklch(0.16 0.008 240)",
            border: "1px solid oklch(0.28 0.01 240)",
          }}
        >
          <div className="flex items-center gap-2 mb-2">
            <Car
              className="w-4 h-4"
              style={{ color: "oklch(0.72 0.18 145)" }}
            />
            <span className="text-xs" style={{ color: "oklch(0.55 0.01 240)" }}>
              TOTAL VEHICLES
            </span>
          </div>
          <div
            className="text-3xl font-bold"
            style={{ color: "oklch(0.72 0.18 145)" }}
          >
            {Number(stats?.totalVehicles ?? 0).toLocaleString()}
          </div>
          <div
            className="text-xs mt-1"
            style={{ color: "oklch(0.45 0.01 240)" }}
          >
            Detected today
          </div>
        </div>

        <div
          data-ocid="dashboard.uptime.card"
          className="rounded-xl p-4"
          style={{
            backgroundColor: "oklch(0.16 0.008 240)",
            border: "1px solid oklch(0.28 0.01 240)",
          }}
        >
          <div className="flex items-center gap-2 mb-2">
            <Activity
              className="w-4 h-4"
              style={{ color: "oklch(0.55 0.18 260)" }}
            />
            <span className="text-xs" style={{ color: "oklch(0.55 0.01 240)" }}>
              SYSTEM UPTIME
            </span>
          </div>
          <div
            className="text-3xl font-bold"
            style={{ color: "oklch(0.55 0.18 260)" }}
          >
            {Number(stats?.uptime ?? 98)}%
          </div>
          <div
            className="text-xs mt-1"
            style={{ color: "oklch(0.45 0.01 240)" }}
          >
            Operational
          </div>
        </div>

        {/* Recent Violations */}
        <div
          data-ocid="dashboard.violations.card"
          className="rounded-xl p-4 flex-1"
          style={{
            backgroundColor: "oklch(0.16 0.008 240)",
            border: "1px solid oklch(0.28 0.01 240)",
          }}
        >
          <div className="flex items-center gap-2 mb-3">
            <Clock
              className="w-4 h-4"
              style={{ color: "oklch(0.78 0.20 75)" }}
            />
            <span
              className="text-xs font-semibold"
              style={{ color: "oklch(0.72 0.18 145)" }}
            >
              RECENT VIOLATIONS
            </span>
          </div>

          {recentViolations.length === 0 ? (
            <div
              data-ocid="dashboard.violations.empty_state"
              className="text-center py-6 text-xs"
              style={{ color: "oklch(0.45 0.01 240)" }}
            >
              No violations recorded
            </div>
          ) : (
            <div className="space-y-2">
              {recentViolations.map((v, idx) => {
                const statusStyle =
                  STATUS_STYLES[v.status] ??
                  STATUS_STYLES[Variant_verified_pending_dismissed.pending];
                return (
                  <div
                    key={Number(v.id)}
                    data-ocid={`dashboard.violations.item.${idx + 1}`}
                    className="flex items-center justify-between py-1.5 px-2 rounded"
                    style={{ backgroundColor: "oklch(0.19 0.008 240)" }}
                  >
                    <div>
                      <div
                        className="text-xs font-mono"
                        style={{ color: "oklch(0.85 0.01 220)" }}
                      >
                        {v.vehiclePlate}
                      </div>
                      <div
                        className="text-xs"
                        style={{ color: "oklch(0.45 0.01 240)" }}
                      >
                        {VIOLATION_LABELS[v.violationType] ?? v.violationType} ·{" "}
                        {v.location.toUpperCase()}
                      </div>
                    </div>
                    <span
                      className="text-xs px-1.5 py-0.5 rounded"
                      style={{
                        backgroundColor: statusStyle.bg,
                        color: statusStyle.color,
                      }}
                    >
                      {v.status}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
