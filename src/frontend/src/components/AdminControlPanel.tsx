import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { OctagonX, RotateCcw, Siren, Zap } from "lucide-react";
import { useState } from "react";
import { Direction } from "../types";

interface AdminControlPanelProps {
  manualMode: boolean;
  onForceGreen: (direction: Direction) => void;
  onAllRed: () => void;
  onResetCycle: () => void;
  onToggleManualMode: (mode: boolean) => void;
  onActivateEmergency: (direction: Direction) => void;
}

export default function AdminControlPanel({
  manualMode,
  onForceGreen,
  onAllRed,
  onResetCycle,
  onToggleManualMode,
  onActivateEmergency,
}: AdminControlPanelProps) {
  const [emergencyDir, setEmergencyDir] = useState<Direction>(Direction.north);

  return (
    <div
      className="rounded-xl p-5"
      style={{
        backgroundColor: "oklch(0.16 0.008 240)",
        border: "1px solid oklch(0.28 0.01 240)",
      }}
    >
      <div className="flex items-center justify-between mb-5">
        <h3
          className="text-sm font-semibold tracking-wider"
          style={{ color: "oklch(0.72 0.18 145)" }}
        >
          ADMIN CONTROL PANEL
        </h3>
        <div className="flex items-center gap-2">
          <Switch
            data-ocid="admin.manual_mode.switch"
            id="manual-mode"
            checked={manualMode}
            onCheckedChange={onToggleManualMode}
          />
          <Label
            htmlFor="manual-mode"
            className="text-xs cursor-pointer"
            style={{ color: "oklch(0.75 0.01 220)" }}
          >
            {manualMode ? "MANUAL" : "AUTO"}
          </Label>
        </div>
      </div>

      <div className="mb-4">
        <p className="text-xs mb-2" style={{ color: "oklch(0.55 0.01 240)" }}>
          FORCE DIRECTION GREEN
        </p>
        <div className="flex gap-2">
          {([Direction.north, Direction.east, Direction.west] as const).map(
            (dir, i) => (
              <Button
                key={dir}
                data-ocid={`admin.force_green.${["north", "east", "west"][i]}.button`}
                onClick={() => onForceGreen(dir)}
                size="sm"
                className="flex-1 text-xs font-bold"
                style={{
                  backgroundColor: "transparent",
                  color: "#2ECC71",
                  border: "1px solid #2ECC71",
                }}
              >
                {dir.toUpperCase()}
              </Button>
            ),
          )}
        </div>
      </div>

      <div
        className="mb-4 p-3 rounded-lg"
        style={{
          backgroundColor: "oklch(0.62 0.22 25 / 0.08)",
          border: "1px solid oklch(0.62 0.22 25 / 0.3)",
        }}
      >
        <p className="text-xs mb-2" style={{ color: "oklch(0.55 0.01 240)" }}>
          AMBULANCE PRIORITY DIRECTION
        </p>
        <div className="flex gap-2 mb-3">
          {([Direction.north, Direction.east, Direction.west] as const).map(
            (dir) => (
              <button
                key={dir}
                type="button"
                data-ocid={`admin.emergency_dir.${dir}.toggle`}
                onClick={() => setEmergencyDir(dir)}
                className="flex-1 py-1 rounded text-xs font-bold transition-all"
                style={{
                  backgroundColor:
                    emergencyDir === dir
                      ? "oklch(0.62 0.22 25 / 0.5)"
                      : "oklch(0.22 0.01 240)",
                  color: emergencyDir === dir ? "#fff" : "oklch(0.55 0.01 240)",
                  border:
                    emergencyDir === dir
                      ? "1px solid oklch(0.62 0.22 25)"
                      : "1px solid oklch(0.28 0.01 240)",
                }}
              >
                {dir.toUpperCase()}
              </button>
            ),
          )}
        </div>
        <Button
          data-ocid="admin.emergency.button"
          onClick={() => onActivateEmergency(emergencyDir)}
          className="w-full text-xs font-bold"
          style={{ backgroundColor: "oklch(0.62 0.22 25)", color: "white" }}
        >
          <Siren className="w-4 h-4 mr-2" />
          ACTIVATE AMBULANCE PRIORITY
        </Button>
      </div>

      <div className="flex gap-2">
        <Button
          data-ocid="admin.all_red.button"
          onClick={onAllRed}
          size="sm"
          className="flex-1 text-xs"
          style={{ backgroundColor: "oklch(0.62 0.22 25)", color: "white" }}
        >
          <OctagonX className="w-3.5 h-3.5 mr-1" />
          ALL RED
        </Button>
        <Button
          data-ocid="admin.reset.button"
          onClick={onResetCycle}
          size="sm"
          variant="secondary"
          className="flex-1 text-xs"
        >
          <RotateCcw className="w-3.5 h-3.5 mr-1" />
          RESET
        </Button>
        <Button
          data-ocid="admin.auto_cycle.button"
          size="sm"
          variant="outline"
          className="flex-1 text-xs"
        >
          <Zap className="w-3.5 h-3.5 mr-1" />
          AUTO
        </Button>
      </div>
    </div>
  );
}
