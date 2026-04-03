import { Toaster } from "@/components/ui/sonner";
import { useActor } from "@/hooks/useActor";
import { AlertTriangle, Shield, Wifi, WifiOff } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import ArduinoPage from "./pages/ArduinoPage";
import Dashboard from "./pages/Dashboard";
import EmergencyPage from "./pages/EmergencyPage";
import SetupPage from "./pages/SetupPage";
import ViolationsPage from "./pages/ViolationsPage";
import {
  type AppState,
  DEMO_SIGNALS,
  DEMO_STATS,
  DEMO_VIOLATIONS,
  Density,
  Direction,
  Variant_red_green_yellow,
} from "./types";

type Tab = "dashboard" | "violations" | "emergency" | "arduino" | "setup";

const NAV_TABS: { id: Tab; label: string }[] = [
  { id: "dashboard", label: "Dashboard" },
  { id: "violations", label: "Violations" },
  { id: "emergency", label: "Emergency" },
  { id: "arduino", label: "Arduino" },
  { id: "setup", label: "Setup" },
];

export default function App() {
  const { actor, isFetching } = useActor();
  const [activeTab, setActiveTab] = useState<Tab>("dashboard");
  const [state, setState] = useState<AppState>({
    signals: DEMO_SIGNALS,
    stats: DEMO_STATS,
    violations: DEMO_VIOLATIONS,
    densities: {
      north: Density.medium,
      east: Density.high,
      west: Density.low,
    },
    emergencyActive: false,
    emergencyDirection: null,
    emergencySource: null,
    manualMode: false,
    connected: false,
  });

  const fetchData = useCallback(async () => {
    if (!actor || isFetching) return;
    try {
      const [signals, stats, violations, densities] = await Promise.all([
        actor.getSignalStates(),
        actor.getStats(),
        actor.getViolations(),
        actor.getDensities(),
      ]);

      setState((prev) => ({
        ...prev,
        signals: signals.length > 0 ? signals : DEMO_SIGNALS,
        stats: stats ?? DEMO_STATS,
        violations: violations.length > 0 ? violations : DEMO_VIOLATIONS,
        densities: {
          north: densities[0] ?? Density.medium,
          east: densities[1] ?? Density.high,
          west: densities[2] ?? Density.low,
        },
        connected: true,
      }));
    } catch {
      setState((prev) => ({ ...prev, connected: false }));
    }
  }, [actor, isFetching]);

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 2000);
    return () => clearInterval(interval);
  }, [fetchData]);

  const activateEmergency = useCallback(
    async (direction: Direction, source: "camera" | "sound") => {
      setState((prev) => ({
        ...prev,
        emergencyActive: true,
        emergencyDirection: direction,
        emergencySource: source,
        signals: DEMO_SIGNALS.map((s) => ({
          ...s,
          color:
            s.direction === direction
              ? Variant_red_green_yellow.green
              : Variant_red_green_yellow.red,
        })),
      }));

      toast.error(
        `🚑 Emergency Vehicle Detected – Priority Activated (${direction.toUpperCase()})`,
        { duration: 8000 },
      );

      try {
        if (actor) {
          const emergencySource =
            source === "camera"
              ? ({ __kind__: "camera", camera: BigInt(85) } as const)
              : ({
                  __kind__: "soundSensor",
                  soundSensor: BigInt(612),
                } as const);
          await actor.activateEmergency(direction, emergencySource);
        }
      } catch {
        // fallback demo mode
      }
    },
    [actor],
  );

  const deactivateEmergency = useCallback(async () => {
    setState((prev) => ({
      ...prev,
      emergencyActive: false,
      emergencyDirection: null,
      emergencySource: null,
      signals: DEMO_SIGNALS,
    }));
    try {
      await actor?.deactivateEmergency();
    } catch {
      // fallback
    }
  }, [actor]);

  const forceGreen = useCallback(
    async (direction: Direction) => {
      setState((prev) => ({
        ...prev,
        signals: prev.signals.map((s) => ({
          ...s,
          color:
            s.direction === direction
              ? Variant_red_green_yellow.green
              : Variant_red_green_yellow.red,
        })),
      }));
      toast.success(`${direction.toUpperCase()} set to GREEN`);
      try {
        await actor?.setDirectionState(
          direction,
          Variant_red_green_yellow.green,
          BigInt(30),
        );
      } catch {
        // fallback
      }
    },
    [actor],
  );

  const allRed = useCallback(async () => {
    setState((prev) => ({
      ...prev,
      signals: prev.signals.map((s) => ({
        ...s,
        color: Variant_red_green_yellow.red,
      })),
    }));
    toast.warning("ALL SIGNALS SET TO RED – STOP");
    try {
      if (actor) {
        await Promise.all(
          [Direction.north, Direction.east, Direction.west].map((d) =>
            actor.setDirectionState(
              d,
              Variant_red_green_yellow.red,
              BigInt(60),
            ),
          ),
        );
      }
    } catch {
      // fallback
    }
  }, [actor]);

  const resetCycle = useCallback(async () => {
    setState((prev) => ({ ...prev, signals: DEMO_SIGNALS }));
    toast.info("Signal cycle reset");
  }, []);

  const toggleManualMode = useCallback(
    async (mode: boolean) => {
      setState((prev) => ({ ...prev, manualMode: mode }));
      toast.info(mode ? "Manual mode ON" : "Auto mode ON");
      try {
        await actor?.setManualMode(mode);
      } catch {
        // fallback
      }
    },
    [actor],
  );

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      <Toaster position="top-right" richColors />

      {/* Header */}
      <header
        className="border-b border-border sticky top-0 z-50"
        style={{ backgroundColor: "oklch(0.14 0.006 240)" }}
      >
        <div className="max-w-screen-xl mx-auto px-4 py-3 flex items-center gap-4">
          <div className="flex items-center gap-3">
            <div
              className="w-10 h-10 rounded-lg flex items-center justify-center"
              style={{
                backgroundColor: "oklch(0.72 0.18 145 / 0.15)",
                border: "1px solid oklch(0.72 0.18 145 / 0.4)",
              }}
            >
              <Shield
                className="w-5 h-5"
                style={{ color: "oklch(0.72 0.18 145)" }}
              />
            </div>
            <div>
              <div
                className="font-bold text-sm tracking-widest"
                style={{ color: "oklch(0.72 0.18 145)" }}
              >
                AI-SMART TRAFFIC
              </div>
              <div
                className="text-xs"
                style={{ color: "oklch(0.55 0.01 240)" }}
              >
                AI-POWERED MANAGEMENT SYSTEM
              </div>
            </div>
          </div>

          <nav className="flex-1 flex items-center justify-center gap-1">
            {NAV_TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                data-ocid={`nav.${tab.id}.link`}
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${
                  activeTab === tab.id
                    ? "text-foreground"
                    : "text-muted-foreground hover:text-foreground"
                }`}
                style={
                  activeTab === tab.id
                    ? {
                        backgroundColor: "oklch(0.22 0.01 240)",
                        color: "oklch(0.72 0.18 145)",
                      }
                    : {}
                }
              >
                {tab.label}
                {tab.id === "emergency" && state.emergencyActive && (
                  <span
                    className="ml-1 w-2 h-2 rounded-full inline-block animate-pulse-red"
                    style={{ backgroundColor: "oklch(0.62 0.22 25)" }}
                  />
                )}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5 text-xs">
              {state.connected ? (
                <>
                  <Wifi
                    className="w-3.5 h-3.5"
                    style={{ color: "oklch(0.72 0.18 145)" }}
                  />
                  <span style={{ color: "oklch(0.72 0.18 145)" }}>LIVE</span>
                </>
              ) : (
                <>
                  <WifiOff
                    className="w-3.5 h-3.5"
                    style={{ color: "oklch(0.62 0.22 25)" }}
                  />
                  <span style={{ color: "oklch(0.62 0.22 25)" }}>DEMO</span>
                </>
              )}
            </div>
            <div
              className="px-3 py-1.5 rounded-md text-xs font-mono"
              style={{
                backgroundColor: "oklch(0.22 0.01 240)",
                color: "oklch(0.85 0.01 220)",
                border: "1px solid oklch(0.28 0.01 240)",
              }}
            >
              OFFICER #4721
            </div>
          </div>
        </div>

        {/* Emergency Banner */}
        {state.emergencyActive && (
          <div
            data-ocid="emergency.dialog"
            className="animate-emergency px-4 py-2 flex items-center justify-between"
          >
            <div className="flex items-center gap-3 font-bold text-white">
              <AlertTriangle className="w-5 h-5 animate-pulse" />🚑 EMERGENCY
              VEHICLE DETECTED – PRIORITY ACTIVATED –
              {state.emergencyDirection?.toUpperCase()} DIRECTION CLEARED
              {state.emergencySource && (
                <span className="text-xs font-normal opacity-80">
                  (via
                  {state.emergencySource === "camera"
                    ? " Camera"
                    : " Sound Sensor"}
                  )
                </span>
              )}
            </div>
            <button
              type="button"
              data-ocid="emergency.close_button"
              onClick={deactivateEmergency}
              className="text-white text-xs underline hover:no-underline"
            >
              Clear Emergency
            </button>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-screen-xl mx-auto w-full px-4 py-6">
        {activeTab === "dashboard" && (
          <Dashboard
            state={state}
            onForceGreen={forceGreen}
            onAllRed={allRed}
            onResetCycle={resetCycle}
            onToggleManualMode={toggleManualMode}
            onActivateEmergency={(dir) => activateEmergency(dir, "camera")}
          />
        )}
        {activeTab === "violations" && (
          <ViolationsPage violations={state.violations} />
        )}
        {activeTab === "emergency" && (
          <EmergencyPage
            emergencyActive={state.emergencyActive}
            emergencyDirection={state.emergencyDirection}
            onActivateEmergency={activateEmergency}
            onDeactivateEmergency={deactivateEmergency}
          />
        )}
        {activeTab === "arduino" && <ArduinoPage />}
        {activeTab === "setup" && <SetupPage />}
      </main>

      {/* Footer */}
      <footer
        className="border-t border-border py-3 text-center text-xs"
        style={{ color: "oklch(0.45 0.01 240)" }}
      >
        © {new Date().getFullYear()}. Built with love using{" "}
        <a
          href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(
            typeof window !== "undefined" ? window.location.hostname : "",
          )}`}
          target="_blank"
          rel="noopener noreferrer"
          className="underline hover:text-foreground transition-colors"
        >
          caffeine.ai
        </a>
      </footer>
    </div>
  );
}
