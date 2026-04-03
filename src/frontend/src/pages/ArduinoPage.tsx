import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Check, Copy, Cpu, Terminal, Zap } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

const ARDUINO_CODE = `// ====================================================
// AI Smart Traffic Police Management System
// Arduino Uno - Traffic Signal & Sound Sensor Control
// Directions: North, East, West (T-Junction)
// ====================================================

const int NORTH_RED    = 2;
const int NORTH_YELLOW = 3;
const int NORTH_GREEN  = 4;
const int EAST_RED     = 5;
const int EAST_YELLOW  = 6;
const int EAST_GREEN   = 7;
const int WEST_RED     = 8;
const int WEST_YELLOW  = 9;
const int WEST_GREEN   = 10;

// Sound Sensor (Noise Sensor)
const int SOUND_SENSOR  = A0;
const int SOUND_THRESH  = 512;  // Analog threshold (~80 dB)

bool emergencyActive = false;
unsigned long lastCmd = 0;

void setup() {
  Serial.begin(9600);
  int pins[] = {2, 3, 4, 5, 6, 7, 8, 9, 10};
  for (int i = 0; i < 9; i++) pinMode(pins[i], OUTPUT);
  pinMode(A0, INPUT);
  setAllRed();
  Serial.println("SYSTEM_READY");
}

void loop() {
  // --- Sound Sensor: Ambulance Siren Detection ---
  int noise = analogRead(SOUND_SENSOR);
  if (noise > SOUND_THRESH && !emergencyActive) {
    Serial.print("SIREN_DETECTED:");
    Serial.println(noise);
    emergencyOverride("NORTH");  // Default: clear NORTH
    emergencyActive = true;
  }

  // --- Serial Command Processing ---
  if (Serial.available() > 0) {
    String cmd = Serial.readStringUntil('\\n');
    cmd.trim();
    processCommand(cmd);
    lastCmd = millis();
  }

  // Watchdog: all RED if no command for 10s
  if (millis() - lastCmd > 10000 && !emergencyActive) setAllRed();

  delay(100);
}

void processCommand(String cmd) {
  if (cmd == "PING") {
    Serial.println("PONG");
  } else if (cmd.startsWith("EMERGENCY:")) {
    String dir = cmd.substring(10);
    emergencyOverride(dir);
    emergencyActive = true;
    Serial.println("EMERGENCY_ACK:" + dir);
  } else if (cmd == "CLEAR_EMERGENCY") {
    emergencyActive = false;
    setAllRed();
    Serial.println("EMERGENCY_CLEARED");
  } else {
    parseSignals(cmd);
    emergencyActive = false;
  }
}

void parseSignals(String cmd) {
  int s = 0;
  while (s < cmd.length()) {
    int c = cmd.indexOf(',', s);
    if (c == -1) c = cmd.length();
    String pair = cmd.substring(s, c);
    int col = pair.indexOf(':');
    if (col != -1)
      setSignal(pair.substring(0, col), pair.substring(col + 1));
    s = c + 1;
  }
}

void setSignal(String dir, String state) {
  int r, y, g;
  if      (dir == "NORTH") { r=NORTH_RED; y=NORTH_YELLOW; g=NORTH_GREEN; }
  else if (dir == "EAST")  { r=EAST_RED;  y=EAST_YELLOW;  g=EAST_GREEN;  }
  else if (dir == "WEST")  { r=WEST_RED;  y=WEST_YELLOW;  g=WEST_GREEN;  }
  else return;

  digitalWrite(r, state == "RED"    ? HIGH : LOW);
  digitalWrite(y, state == "YELLOW" ? HIGH : LOW);
  digitalWrite(g, state == "GREEN"  ? HIGH : LOW);
}

void emergencyOverride(String dir) {
  setAllRed();
  if      (dir == "NORTH") { digitalWrite(NORTH_RED, LOW); digitalWrite(NORTH_GREEN, HIGH); }
  else if (dir == "EAST")  { digitalWrite(EAST_RED,  LOW); digitalWrite(EAST_GREEN,  HIGH); }
  else if (dir == "WEST")  { digitalWrite(WEST_RED,  LOW); digitalWrite(WEST_GREEN,  HIGH); }
}

void setAllRed() {
  digitalWrite(NORTH_RED, HIGH); digitalWrite(NORTH_YELLOW, LOW); digitalWrite(NORTH_GREEN, LOW);
  digitalWrite(EAST_RED,  HIGH); digitalWrite(EAST_YELLOW,  LOW); digitalWrite(EAST_GREEN,  LOW);
  digitalWrite(WEST_RED,  HIGH); digitalWrite(WEST_YELLOW,  LOW); digitalWrite(WEST_GREEN,  LOW);
}`;

const PIN_CONFIG = [
  { pin: "2", direction: "North", color: "RED", led: "🔴" },
  { pin: "3", direction: "North", color: "YELLOW", led: "🟡" },
  { pin: "4", direction: "North", color: "GREEN", led: "🟢" },
  { pin: "5", direction: "East", color: "RED", led: "🔴" },
  { pin: "6", direction: "East", color: "YELLOW", led: "🟡" },
  { pin: "7", direction: "East", color: "GREEN", led: "🟢" },
  { pin: "8", direction: "West", color: "RED", led: "🔴" },
  { pin: "9", direction: "West", color: "YELLOW", led: "🟡" },
  { pin: "10", direction: "West", color: "GREEN", led: "🟢" },
  { pin: "A0", direction: "All", color: "SOUND SENSOR", led: "🎤" },
];

const SERIAL_COMMANDS = [
  {
    command: "PING",
    response: "PONG",
    description: "Connectivity check",
  },
  {
    command: "NORTH:GREEN,EAST:RED,WEST:RED",
    response: "—",
    description: "Set North GREEN, others RED",
  },
  {
    command: "EMERGENCY:NORTH",
    response: "EMERGENCY_ACK:NORTH",
    description: "Activate emergency – North",
  },
  {
    command: "EMERGENCY:EAST",
    response: "EMERGENCY_ACK:EAST",
    description: "Activate emergency – East",
  },
  {
    command: "EMERGENCY:WEST",
    response: "EMERGENCY_ACK:WEST",
    description: "Activate emergency – West",
  },
  {
    command: "CLEAR_EMERGENCY",
    response: "EMERGENCY_CLEARED",
    description: "Deactivate emergency mode",
  },
  {
    command: "NORTH:RED,EAST:GREEN,WEST:RED",
    response: "—",
    description: "Set East GREEN, others RED",
  },
];

export default function ArduinoPage() {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(ARDUINO_CODE).then(() => {
      setCopied(true);
      toast.success("Arduino code copied to clipboard!");
      setTimeout(() => setCopied(false), 2000);
    });
  };

  return (
    <div data-ocid="arduino.page" className="space-y-6">
      <div className="flex items-center gap-3">
        <Cpu className="w-5 h-5" style={{ color: "oklch(0.72 0.18 145)" }} />
        <h2 className="text-lg font-bold tracking-wider">
          ARDUINO UNO INTEGRATION
        </h2>
      </div>

      {/* Pin Configuration */}
      <div
        className="rounded-xl overflow-hidden"
        style={{
          backgroundColor: "oklch(0.16 0.008 240)",
          border: "1px solid oklch(0.28 0.01 240)",
        }}
      >
        <div
          className="px-5 py-3"
          style={{ borderBottom: "1px solid oklch(0.22 0.01 240)" }}
        >
          <h3
            className="text-sm font-semibold tracking-wider"
            style={{ color: "oklch(0.72 0.18 145)" }}
          >
            📌 PIN CONFIGURATION
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs" data-ocid="arduino.pins.table">
            <thead>
              <tr style={{ backgroundColor: "oklch(0.19 0.008 240)" }}>
                {["Pin", "Direction", "Signal Color", "Component"].map((h) => (
                  <th
                    key={h}
                    className="px-4 py-2 text-left font-semibold"
                    style={{ color: "oklch(0.55 0.01 240)" }}
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {PIN_CONFIG.map((row) => (
                <tr
                  key={`${row.direction}-${row.color}`}
                  style={{ borderTop: "1px solid oklch(0.20 0.008 240)" }}
                >
                  <td
                    className="px-4 py-2 font-mono font-bold"
                    style={{ color: "oklch(0.72 0.18 145)" }}
                  >
                    {row.pin}
                  </td>
                  <td
                    className="px-4 py-2"
                    style={{ color: "oklch(0.85 0.01 220)" }}
                  >
                    {row.direction}
                  </td>
                  <td className="px-4 py-2">
                    <span
                      className="px-2 py-0.5 rounded text-xs font-bold"
                      style={{
                        backgroundColor:
                          row.color === "RED"
                            ? "oklch(0.62 0.22 25 / 0.2)"
                            : row.color === "GREEN"
                              ? "oklch(0.72 0.18 145 / 0.2)"
                              : row.color === "YELLOW"
                                ? "oklch(0.78 0.20 75 / 0.2)"
                                : "oklch(0.55 0.18 260 / 0.2)",
                        color:
                          row.color === "RED"
                            ? "oklch(0.62 0.22 25)"
                            : row.color === "GREEN"
                              ? "oklch(0.72 0.18 145)"
                              : row.color === "YELLOW"
                                ? "oklch(0.78 0.20 75)"
                                : "oklch(0.65 0.15 260)",
                      }}
                    >
                      {row.color}
                    </span>
                  </td>
                  <td
                    className="px-4 py-2"
                    style={{ color: "oklch(0.55 0.01 240)" }}
                  >
                    {row.led} LED / Sensor
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Arduino Code */}
      <div
        className="rounded-xl overflow-hidden"
        style={{
          backgroundColor: "oklch(0.16 0.008 240)",
          border: "1px solid oklch(0.28 0.01 240)",
        }}
      >
        <div
          className="px-5 py-3 flex items-center justify-between"
          style={{ borderBottom: "1px solid oklch(0.22 0.01 240)" }}
        >
          <h3
            className="text-sm font-semibold tracking-wider"
            style={{ color: "oklch(0.72 0.18 145)" }}
          >
            ⚡ ARDUINO SOURCE CODE
          </h3>
          <Button
            data-ocid="arduino.code.copy.button"
            size="sm"
            onClick={handleCopy}
            className="text-xs"
            style={{
              backgroundColor: copied
                ? "oklch(0.72 0.18 145 / 0.2)"
                : "oklch(0.22 0.01 240)",
              color: copied ? "oklch(0.72 0.18 145)" : "oklch(0.75 0.01 220)",
              border: "1px solid oklch(0.28 0.01 240)",
            }}
          >
            {copied ? (
              <>
                <Check className="w-3 h-3 mr-1" />
                Copied!
              </>
            ) : (
              <>
                <Copy className="w-3 h-3 mr-1" />
                Copy Code
              </>
            )}
          </Button>
        </div>
        <ScrollArea className="h-80">
          <pre
            data-ocid="arduino.code.editor"
            className="p-5 text-xs leading-relaxed overflow-x-auto"
            style={{
              fontFamily: "JetBrains Mono, monospace",
              color: "oklch(0.80 0.01 220)",
              whiteSpace: "pre",
            }}
          >
            <code>{ARDUINO_CODE}</code>
          </pre>
        </ScrollArea>
      </div>

      {/* Serial Commands */}
      <div
        className="rounded-xl overflow-hidden"
        style={{
          backgroundColor: "oklch(0.16 0.008 240)",
          border: "1px solid oklch(0.28 0.01 240)",
        }}
      >
        <div
          className="px-5 py-3"
          style={{ borderBottom: "1px solid oklch(0.22 0.01 240)" }}
        >
          <div className="flex items-center gap-2">
            <Terminal
              className="w-4 h-4"
              style={{ color: "oklch(0.78 0.20 75)" }}
            />
            <h3
              className="text-sm font-semibold tracking-wider"
              style={{ color: "oklch(0.72 0.18 145)" }}
            >
              SERIAL COMMAND REFERENCE
            </h3>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs" data-ocid="arduino.commands.table">
            <thead>
              <tr style={{ backgroundColor: "oklch(0.19 0.008 240)" }}>
                {["Command", "Response", "Description"].map((h) => (
                  <th
                    key={h}
                    className="px-4 py-2 text-left font-semibold"
                    style={{ color: "oklch(0.55 0.01 240)" }}
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {SERIAL_COMMANDS.map((cmd) => (
                <tr
                  key={cmd.command}
                  style={{ borderTop: "1px solid oklch(0.20 0.008 240)" }}
                >
                  <td className="px-4 py-2">
                    <code
                      className="px-1.5 py-0.5 rounded"
                      style={{
                        backgroundColor: "oklch(0.19 0.008 240)",
                        color: "oklch(0.72 0.18 145)",
                        fontFamily: "monospace",
                      }}
                    >
                      {cmd.command}
                    </code>
                  </td>
                  <td
                    className="px-4 py-2 font-mono"
                    style={{ color: "oklch(0.78 0.20 75)" }}
                  >
                    {cmd.response}
                  </td>
                  <td
                    className="px-4 py-2"
                    style={{ color: "oklch(0.65 0.01 240)" }}
                  >
                    {cmd.description}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Wiring Note */}
      <div
        className="rounded-xl p-4"
        style={{
          backgroundColor: "oklch(0.55 0.18 260 / 0.08)",
          border: "1px solid oklch(0.55 0.18 260 / 0.3)",
        }}
      >
        <div className="flex items-center gap-2 mb-2">
          <Zap className="w-4 h-4" style={{ color: "oklch(0.55 0.18 260)" }} />
          <span
            className="text-sm font-semibold"
            style={{ color: "oklch(0.65 0.15 260)" }}
          >
            WIRING GUIDE
          </span>
        </div>
        <ul
          className="text-xs space-y-1"
          style={{ color: "oklch(0.55 0.01 240)" }}
        >
          <li>
            • Each LED requires a 220Ω resistor in series (LED+ → resistor →
            Arduino pin, LED- → GND)
          </li>
          <li>• Sound sensor: VCC → 5V, GND → GND, A0 → Arduino A0 (analog)</li>
          <li>
            • Baud rate:{" "}
            <strong style={{ color: "oklch(0.72 0.18 145)" }}>9600</strong> —
            matches backend serial configuration
          </li>
          <li>
            • Connect Arduino via USB and note the COM port (Windows: COMx,
            Linux/Mac: /dev/ttyUSBx)
          </li>
          <li>
            • Backend serial communication: Node.js → serialport library →
            Arduino
          </li>
        </ul>
      </div>
    </div>
  );
}
