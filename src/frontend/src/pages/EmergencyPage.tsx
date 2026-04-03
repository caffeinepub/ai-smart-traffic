import { useCamera } from "@/components/camera";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { AlertTriangle, Camera, CameraOff, Volume2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Direction } from "../types";

interface EmergencyPageProps {
  emergencyActive: boolean;
  emergencyDirection: Direction | null;
  onActivateEmergency: (
    direction: Direction,
    source: "camera" | "sound",
  ) => void;
  onDeactivateEmergency: () => void;
}

const DIRECTIONS = [Direction.north, Direction.east, Direction.west] as const;

export default function EmergencyPage({
  emergencyActive,
  emergencyDirection,
  onActivateEmergency,
  onDeactivateEmergency,
}: EmergencyPageProps) {
  const [selectedDir, setSelectedDir] = useState<Direction>(Direction.north);
  const [cameraConfidence, setCameraConfidence] = useState(0);
  const [cameraDetecting, setCameraDetecting] = useState(false);
  const [ambulanceDetected, setAmbulanceDetected] = useState(false);
  const [dbLevel, setDbLevel] = useState(42);
  const [sirenDetected, setSirenDetected] = useState(false);
  const [sirenTesting, setSirenTesting] = useState(false);
  const [eqHeights] = useState(() =>
    Array.from({ length: 8 }, (_, i) => 20 + ((i * 37) % 60)),
  );
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const {
    videoRef,
    isActive,
    error: cameraError,
    startCamera,
    stopCamera,
  } = useCamera();

  useEffect(() => {
    const tick = setInterval(() => {
      if (!sirenTesting) {
        setDbLevel((prev) =>
          Math.min(75, Math.max(30, prev + (Math.random() - 0.5) * 8)),
        );
      }
    }, 400);
    return () => clearInterval(tick);
  }, [sirenTesting]);

  const handleDetectAmbulance = () => {
    if (cameraDetecting) return;
    setCameraDetecting(true);
    setCameraConfidence(0);
    setAmbulanceDetected(false);

    let conf = 0;
    const target = 72 + Math.random() * 18;
    intervalRef.current = setInterval(() => {
      conf += Math.random() * 10 + 3;
      if (conf >= target) {
        conf = target;
        setCameraConfidence(Math.round(conf));
        setCameraDetecting(false);
        setAmbulanceDetected(true);
        if (intervalRef.current) clearInterval(intervalRef.current);
        onActivateEmergency(selectedDir, "camera");
      } else {
        setCameraConfidence(Math.round(conf));
      }
    }, 180);
  };

  const handleTestSiren = () => {
    setSirenTesting(true);
    setSirenDetected(false);
    let db = 40;
    const sirenInterval = setInterval(() => {
      db += 8 + Math.random() * 10;
      setDbLevel(Math.round(db));
      if (db >= 85) {
        setDbLevel(Math.round(db));
        clearInterval(sirenInterval);
        setSirenTesting(false);
        setSirenDetected(true);
        onActivateEmergency(selectedDir, "sound");
      }
    }, 200);
  };

  useEffect(() => {
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
      stopCamera();
    };
  }, [stopCamera]);

  return (
    <div data-ocid="emergency.page" className="space-y-5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <AlertTriangle
            className="w-5 h-5"
            style={{ color: "oklch(0.62 0.22 25)" }}
          />
          <h2 className="text-lg font-bold tracking-wider">
            EMERGENCY DETECTION SYSTEM
          </h2>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs" style={{ color: "oklch(0.55 0.01 240)" }}>
            PRIORITY DIR:
          </span>
          {DIRECTIONS.map((dir) => (
            <button
              key={dir}
              type="button"
              data-ocid={`emergency.direction.${dir}.toggle`}
              onClick={() => setSelectedDir(dir)}
              className="px-3 py-1 rounded text-xs font-bold transition-all"
              style={{
                backgroundColor:
                  selectedDir === dir
                    ? "oklch(0.62 0.22 25 / 0.3)"
                    : "oklch(0.22 0.01 240)",
                color: selectedDir === dir ? "#fff" : "oklch(0.55 0.01 240)",
                border:
                  selectedDir === dir
                    ? "1px solid oklch(0.62 0.22 25)"
                    : "1px solid oklch(0.28 0.01 240)",
              }}
            >
              {dir.toUpperCase()}
            </button>
          ))}
        </div>
      </div>

      {emergencyActive && (
        <div
          data-ocid="emergency.active.card"
          className="rounded-xl p-4 flex items-center justify-between animate-emergency"
        >
          <div className="flex items-center gap-3 font-bold">
            <AlertTriangle className="w-6 h-6 animate-pulse" />🚑 EMERGENCY
            VEHICLE DETECTED – {emergencyDirection?.toUpperCase()} DIRECTION
            CLEARED
          </div>
          <Button
            data-ocid="emergency.clear.button"
            onClick={onDeactivateEmergency}
            size="sm"
            style={{ backgroundColor: "oklch(0.62 0.22 25)", color: "white" }}
          >
            Clear Emergency
          </Button>
        </div>
      )}

      <div className="grid grid-cols-2 gap-5">
        {/* Camera Detection Panel */}
        <div
          className="rounded-xl p-5"
          style={{
            backgroundColor: "oklch(0.16 0.008 240)",
            border: "1px solid oklch(0.28 0.01 240)",
          }}
        >
          <div className="flex items-center gap-2 mb-4">
            <Camera
              className="w-4 h-4"
              style={{ color: "oklch(0.72 0.18 145)" }}
            />
            <h3
              className="text-sm font-semibold tracking-wider"
              style={{ color: "oklch(0.72 0.18 145)" }}
            >
              CAMERA AI DETECTION
            </h3>
          </div>

          <div
            data-ocid="emergency.camera.canvas_target"
            className="relative rounded-lg overflow-hidden mb-4"
            style={{
              height: "200px",
              backgroundColor: "oklch(0.12 0.005 240)",
              border: "1px solid oklch(0.22 0.01 240)",
            }}
          >
            {isActive ? (
              <video
                ref={videoRef}
                autoPlay
                muted
                playsInline
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center gap-2">
                <CameraOff
                  className="w-10 h-10"
                  style={{ color: "oklch(0.35 0.01 240)" }}
                />
                <span
                  className="text-xs"
                  style={{ color: "oklch(0.45 0.01 240)" }}
                >
                  {cameraError
                    ? `Camera Error: ${cameraError}`
                    : "Camera Offline"}
                </span>
              </div>
            )}

            {isActive && (
              <div
                className="absolute inset-x-0 h-1 animate-scan pointer-events-none"
                style={{
                  backgroundColor: "oklch(0.72 0.18 145 / 0.5)",
                  top: "0",
                }}
              />
            )}

            {ambulanceDetected && (
              <div
                className="absolute inset-0 flex items-center justify-center"
                style={{ backgroundColor: "oklch(0.62 0.22 25 / 0.2)" }}
              >
                <div className="text-center">
                  <div
                    className="text-2xl font-bold"
                    style={{ color: "oklch(0.62 0.22 25)" }}
                  >
                    🚑
                  </div>
                  <div className="text-xs font-bold" style={{ color: "#fff" }}>
                    AMBULANCE DETECTED
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="flex gap-2 mb-4">
            <Button
              data-ocid="emergency.camera.toggle.button"
              size="sm"
              onClick={isActive ? stopCamera : startCamera}
              className="flex-1 text-xs"
              style={{
                backgroundColor: isActive
                  ? "oklch(0.62 0.22 25 / 0.3)"
                  : "oklch(0.72 0.18 145 / 0.2)",
                color: isActive
                  ? "oklch(0.62 0.22 25)"
                  : "oklch(0.72 0.18 145)",
                border: `1px solid ${
                  isActive
                    ? "oklch(0.62 0.22 25 / 0.6)"
                    : "oklch(0.72 0.18 145 / 0.4)"
                }`,
              }}
            >
              {isActive ? "Stop Camera" : "Start Camera"}
            </Button>
            <Button
              data-ocid="emergency.detect_ambulance.button"
              size="sm"
              onClick={handleDetectAmbulance}
              disabled={cameraDetecting}
              className="flex-1 text-xs"
              style={{ backgroundColor: "oklch(0.62 0.22 25)", color: "white" }}
            >
              {cameraDetecting ? "Scanning..." : "Detect Ambulance"}
            </Button>
          </div>

          <div className="space-y-1.5">
            <div
              className="flex justify-between text-xs"
              style={{ color: "oklch(0.55 0.01 240)" }}
            >
              <span>AI Confidence</span>
              <span className="font-mono">{cameraConfidence}%</span>
            </div>
            <Progress
              value={cameraConfidence}
              data-ocid="emergency.camera.confidence.loading_state"
              className="h-2"
              style={{ backgroundColor: "oklch(0.22 0.01 240)" }}
            />
          </div>

          {ambulanceDetected && (
            <div
              data-ocid="emergency.camera.success_state"
              className="mt-3 py-2 px-3 rounded-lg text-center text-sm font-bold animate-pulse-red"
              style={{
                backgroundColor: "oklch(0.62 0.22 25 / 0.2)",
                color: "oklch(0.62 0.22 25)",
                border: "1px solid oklch(0.62 0.22 25 / 0.5)",
              }}
            >
              🚑 AMBULANCE DETECTED – PRIORITY ACTIVATED
            </div>
          )}
        </div>

        {/* Sound Sensor Panel */}
        <div
          className="rounded-xl p-5"
          style={{
            backgroundColor: "oklch(0.16 0.008 240)",
            border: "1px solid oklch(0.28 0.01 240)",
          }}
        >
          <div className="flex items-center gap-2 mb-4">
            <Volume2
              className="w-4 h-4"
              style={{ color: "oklch(0.55 0.18 260)" }}
            />
            <h3
              className="text-sm font-semibold tracking-wider"
              style={{ color: "oklch(0.55 0.18 260)" }}
            >
              SOUND SENSOR DETECTION
            </h3>
          </div>

          <div
            data-ocid="emergency.sound.canvas_target"
            className="flex items-end justify-center gap-1.5 mb-5 rounded-lg"
            style={{
              height: "120px",
              backgroundColor: "oklch(0.12 0.005 240)",
              border: "1px solid oklch(0.22 0.01 240)",
              padding: "16px",
            }}
          >
            {eqHeights.map((h) => (
              <div
                key={h}
                className="rounded-t flex-1 animate-eq"
                style={{
                  height: `${h}%`,
                  backgroundColor:
                    dbLevel > 80
                      ? "oklch(0.62 0.22 25)"
                      : dbLevel > 60
                        ? "oklch(0.78 0.20 75)"
                        : "oklch(0.55 0.18 260)",
                  animationDelay: "0s",
                  animationDuration: "0.6s",
                  maxHeight: "100%",
                }}
              />
            ))}
          </div>

          <div className="mb-5">
            <div
              className="flex justify-between text-xs mb-1.5"
              style={{ color: "oklch(0.55 0.01 240)" }}
            >
              <span>Sound Level</span>
              <span
                className="font-mono font-bold"
                style={{
                  color:
                    dbLevel > 80
                      ? "oklch(0.62 0.22 25)"
                      : "oklch(0.85 0.01 220)",
                }}
              >
                {Math.round(dbLevel)} dB
              </span>
            </div>
            <div
              className="h-3 rounded-full overflow-hidden"
              style={{ backgroundColor: "oklch(0.22 0.01 240)" }}
            >
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{
                  width: `${Math.min(100, (dbLevel / 110) * 100)}%`,
                  backgroundColor:
                    dbLevel > 80
                      ? "oklch(0.62 0.22 25)"
                      : dbLevel > 60
                        ? "oklch(0.78 0.20 75)"
                        : "oklch(0.55 0.18 260)",
                }}
              />
            </div>
            <div
              className="flex justify-between text-xs mt-1"
              style={{ color: "oklch(0.35 0.01 240)" }}
            >
              <span>0 dB</span>
              <span style={{ color: "oklch(0.62 0.22 25)" }}>
                Threshold: 80 dB
              </span>
              <span>110 dB</span>
            </div>
          </div>

          <Button
            data-ocid="emergency.sound.test.button"
            onClick={handleTestSiren}
            disabled={sirenTesting}
            className="w-full text-xs font-bold mb-3"
            style={{ backgroundColor: "oklch(0.55 0.18 260)", color: "white" }}
          >
            {sirenTesting ? "Simulating Siren..." : "Test Siren Detection"}
          </Button>

          <div className="space-y-2">
            <div
              className="flex items-center gap-2 text-xs"
              style={{ color: "oklch(0.55 0.01 240)" }}
            >
              <div
                className="w-2 h-2 rounded-full"
                style={{
                  backgroundColor:
                    dbLevel > 80
                      ? "oklch(0.62 0.22 25)"
                      : "oklch(0.35 0.01 240)",
                }}
              />
              Arduino Pin A0 (Analog Sound Sensor)
            </div>
            <div
              className="flex items-center gap-2 text-xs"
              style={{ color: "oklch(0.55 0.01 240)" }}
            >
              <div
                className="w-2 h-2 rounded-full"
                style={{ backgroundColor: "oklch(0.72 0.18 145)" }}
              />
              Threshold: 512 (analog) / 80 dB
            </div>
          </div>

          {sirenDetected && (
            <div
              data-ocid="emergency.sound.success_state"
              className="mt-3 py-2 px-3 rounded-lg text-center text-sm font-bold animate-pulse-red"
              style={{
                backgroundColor: "oklch(0.62 0.22 25 / 0.2)",
                color: "oklch(0.62 0.22 25)",
                border: "1px solid oklch(0.62 0.22 25 / 0.5)",
              }}
            >
              🔊 SIREN DETECTED – PRIORITY ACTIVATED
            </div>
          )}
        </div>
      </div>

      <div
        className="rounded-xl p-4"
        style={{
          backgroundColor: "oklch(0.16 0.008 240)",
          border: "1px solid oklch(0.28 0.01 240)",
        }}
      >
        <h4
          className="text-xs font-semibold mb-3 tracking-wider"
          style={{ color: "oklch(0.72 0.18 145)" }}
        >
          DUAL DETECTION SYSTEM INFO
        </h4>
        <div
          className="grid grid-cols-2 gap-4 text-xs"
          style={{ color: "oklch(0.55 0.01 240)" }}
        >
          <div>
            <p
              className="font-medium mb-1"
              style={{ color: "oklch(0.75 0.01 220)" }}
            >
              Camera Module (OpenCV AI)
            </p>
            <p>• Vehicle detection via image classification</p>
            <p>• Number plate OCR (simulated)</p>
            <p>• Confidence threshold: 70%</p>
            <p>• Detection range: 50m</p>
          </div>
          <div>
            <p
              className="font-medium mb-1"
              style={{ color: "oklch(0.75 0.01 220)" }}
            >
              Sound Sensor (Arduino A0)
            </p>
            <p>• Analog microphone / noise sensor</p>
            <p>• Real-time dB monitoring</p>
            <p>• Siren frequency analysis</p>
            <p>• Analog threshold: 512 (≈80 dB)</p>
          </div>
        </div>
      </div>
    </div>
  );
}
