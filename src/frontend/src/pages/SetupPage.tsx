import { BookOpen, Cpu, Layers, Terminal, Wifi } from "lucide-react";

function CodeBlock({ children }: { children: string }) {
  return (
    <pre
      className="rounded-lg p-4 text-xs overflow-x-auto"
      style={{
        backgroundColor: "oklch(0.12 0.005 240)",
        color: "oklch(0.72 0.18 145)",
        border: "1px solid oklch(0.22 0.01 240)",
        fontFamily: "JetBrains Mono, monospace",
      }}
    >
      {children}
    </pre>
  );
}

function SectionCard({
  icon,
  title,
  children,
}: {
  icon: React.ReactNode;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div
      className="rounded-xl overflow-hidden"
      style={{
        backgroundColor: "oklch(0.16 0.008 240)",
        border: "1px solid oklch(0.28 0.01 240)",
      }}
    >
      <div
        className="px-5 py-3 flex items-center gap-2"
        style={{ borderBottom: "1px solid oklch(0.22 0.01 240)" }}
      >
        {icon}
        <h3
          className="text-sm font-semibold tracking-wider"
          style={{ color: "oklch(0.72 0.18 145)" }}
        >
          {title}
        </h3>
      </div>
      <div
        className="p-5 space-y-4 text-sm"
        style={{ color: "oklch(0.65 0.01 240)" }}
      >
        {children}
      </div>
    </div>
  );
}

export default function SetupPage() {
  return (
    <div data-ocid="setup.page" className="space-y-6">
      <div className="flex items-center gap-3">
        <BookOpen
          className="w-5 h-5"
          style={{ color: "oklch(0.72 0.18 145)" }}
        />
        <h2 className="text-lg font-bold tracking-wider">
          SETUP &amp; DOCUMENTATION
        </h2>
      </div>

      <SectionCard
        icon={
          <Layers
            className="w-4 h-4"
            style={{ color: "oklch(0.72 0.18 145)" }}
          />
        }
        title="PREREQUISITES"
      >
        <ul className="space-y-1.5">
          <li>
            •{" "}
            <strong style={{ color: "oklch(0.85 0.01 220)" }}>
              Node.js 18+
            </strong>{" "}
            — Backend runtime
          </li>
          <li>
            •{" "}
            <strong style={{ color: "oklch(0.85 0.01 220)" }}>DFX 0.24+</strong>{" "}
            — Internet Computer SDK
          </li>
          <li>
            •{" "}
            <strong style={{ color: "oklch(0.85 0.01 220)" }}>
              Arduino IDE 2.x
            </strong>{" "}
            — For hardware upload
          </li>
          <li>
            •{" "}
            <strong style={{ color: "oklch(0.85 0.01 220)" }}>
              Arduino Uno
            </strong>{" "}
            — 9 LEDs (3 per direction) + sound sensor (optional)
          </li>
          <li>
            •{" "}
            <strong style={{ color: "oklch(0.85 0.01 220)" }}>USB Cable</strong>{" "}
            — Type B for Arduino serial communication
          </li>
          <li>
            •{" "}
            <strong style={{ color: "oklch(0.85 0.01 220)" }}>
              220Ω Resistors
            </strong>{" "}
            — 9 pieces for LED protection
          </li>
        </ul>
      </SectionCard>

      <SectionCard
        icon={
          <Terminal
            className="w-4 h-4"
            style={{ color: "oklch(0.78 0.20 75)" }}
          />
        }
        title="QUICK START"
      >
        <p style={{ color: "oklch(0.55 0.01 240)" }}>
          Clone and run the project locally:
        </p>
        <CodeBlock>{`# 1. Start local Internet Computer replica
dfx start --background

# 2. Deploy canisters (backend + frontend)
dfx deploy

# 3. Open in browser
open http://localhost:4943`}</CodeBlock>
        <p style={{ color: "oklch(0.55 0.01 240)" }}>
          For simulation mode (no hardware required):
        </p>
        <CodeBlock>{`# Frontend only (Vite dev server)
cd src/frontend && pnpm install && pnpm dev

# All demo data is pre-loaded – no backend required for UI exploration`}</CodeBlock>
      </SectionCard>

      <SectionCard
        icon={
          <Cpu className="w-4 h-4" style={{ color: "oklch(0.55 0.18 260)" }} />
        }
        title="ARDUINO HARDWARE SETUP"
      >
        <div className="space-y-3">
          <div>
            <p
              className="font-medium mb-2"
              style={{ color: "oklch(0.75 0.01 220)" }}
            >
              Step 1 — Upload Code
            </p>
            <ol className="space-y-1 ml-3">
              <li>1. Open Arduino IDE 2.x</li>
              <li>2. Go to Arduino tab → copy the full source code</li>
              <li>
                3. Select board:{" "}
                <strong style={{ color: "oklch(0.72 0.18 145)" }}>
                  Arduino Uno
                </strong>
              </li>
              <li>4. Select correct COM port</li>
              <li>5. Click Upload (→)</li>
            </ol>
          </div>
          <div>
            <p
              className="font-medium mb-2"
              style={{ color: "oklch(0.75 0.01 220)" }}
            >
              Step 2 — Wiring
            </p>
            <CodeBlock>{`North: RED→pin2, YELLOW→pin3, GREEN→pin4
East:  RED→pin5, YELLOW→pin6, GREEN→pin7
West:  RED→pin8, YELLOW→pin9, GREEN→pin10
Sound Sensor: VCC→5V, GND→GND, A0→A0
All LEDs: cathode→GND via 220Ω resistor`}</CodeBlock>
          </div>
          <div>
            <p
              className="font-medium mb-2"
              style={{ color: "oklch(0.75 0.01 220)" }}
            >
              Step 3 — Serial Port Config
            </p>
            <CodeBlock>{`# Linux/Mac
ls /dev/ttyUSB* or /dev/ttyACM*

# Windows
# Check Device Manager → Ports (COM & LPT)

# Backend .env
ARDUINO_PORT=/dev/ttyUSB0   # or COM3 on Windows
ARDUINO_BAUD=9600`}</CodeBlock>
          </div>
        </div>
      </SectionCard>

      <SectionCard
        icon={
          <Wifi className="w-4 h-4" style={{ color: "oklch(0.65 0.15 200)" }} />
        }
        title="AI MODULE & SIMULATION"
      >
        <div className="space-y-3">
          <div>
            <p
              className="font-medium mb-1"
              style={{ color: "oklch(0.75 0.01 220)" }}
            >
              Simulation Mode (Default)
            </p>
            <ul className="space-y-1">
              <li>
                • Camera detection simulated with confidence scoring (0→85%)
              </li>
              <li>• Sound sensor simulated with rising dB levels (0→90 dB)</li>
              <li>
                • Traffic density cycles automatically: low → medium → high
              </li>
              <li>• Violation detection generates realistic plate numbers</li>
            </ul>
          </div>
          <div>
            <p
              className="font-medium mb-1"
              style={{ color: "oklch(0.75 0.01 220)" }}
            >
              Hardware Mode
            </p>
            <ul className="space-y-1">
              <li>• Connect Arduino via USB for physical LED control</li>
              <li>
                • Analog sound sensor on A0 triggers emergency at threshold 512
              </li>
              <li>
                • Backend receives SIREN_DETECTED:&lt;value&gt; from Arduino
                serial
              </li>
              <li>
                • Frontend receives real-time updates via ICP backend polling
              </li>
            </ul>
          </div>
        </div>
      </SectionCard>

      {/* Architecture Diagram */}
      <div
        className="rounded-xl p-5"
        style={{
          backgroundColor: "oklch(0.16 0.008 240)",
          border: "1px solid oklch(0.28 0.01 240)",
        }}
      >
        <h3
          className="text-sm font-semibold tracking-wider mb-4"
          style={{ color: "oklch(0.72 0.18 145)" }}
        >
          SYSTEM ARCHITECTURE
        </h3>
        <div
          className="font-mono text-xs space-y-2"
          style={{ color: "oklch(0.65 0.01 240)" }}
        >
          <div className="flex items-center gap-3">
            <span
              className="px-3 py-1.5 rounded"
              style={{
                backgroundColor: "oklch(0.55 0.18 260 / 0.2)",
                color: "oklch(0.65 0.15 260)",
                border: "1px solid oklch(0.55 0.18 260 / 0.4)",
              }}
            >
              React Frontend
            </span>
            <span>↕ ICP Canister Calls</span>
            <span
              className="px-3 py-1.5 rounded"
              style={{
                backgroundColor: "oklch(0.72 0.18 145 / 0.2)",
                color: "oklch(0.72 0.18 145)",
                border: "1px solid oklch(0.72 0.18 145 / 0.4)",
              }}
            >
              Motoko Backend
            </span>
          </div>
          <div
            className="pl-20 text-xs"
            style={{ color: "oklch(0.45 0.01 240)" }}
          >
            ↕ Serial Communication (Node bridge)
          </div>
          <div className="flex items-center gap-3">
            <span
              className="px-3 py-1.5 rounded"
              style={{
                backgroundColor: "oklch(0.62 0.22 25 / 0.2)",
                color: "oklch(0.62 0.22 25)",
                border: "1px solid oklch(0.62 0.22 25 / 0.4)",
              }}
            >
              Arduino Uno
            </span>
            <span>→ controls →</span>
            <span
              className="px-3 py-1.5 rounded"
              style={{
                backgroundColor: "oklch(0.78 0.20 75 / 0.2)",
                color: "oklch(0.78 0.20 75)",
                border: "1px solid oklch(0.78 0.20 75 / 0.4)",
              }}
            >
              Physical LEDs + Sound Sensor
            </span>
          </div>
          <div
            className="mt-3 pt-3"
            style={{ borderTop: "1px solid oklch(0.22 0.01 240)" }}
          >
            <p style={{ color: "oklch(0.55 0.01 240)" }}>
              AI Layer: Camera (OpenCV simulation) + Sound Sensor → Emergency
              Detection → Signal Override
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
