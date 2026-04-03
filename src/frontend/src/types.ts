import {
  type SignalState as BackendSignalState,
  type Stats as BackendStats,
  type Violation as BackendViolation,
  Density,
  Direction,
  Variant_red_green_yellow,
  Variant_verified_pending_dismissed,
  Variant_wrong_way_red_light_no_stop_speeding,
} from "./backend";

export { Direction, Density };
export {
  Variant_red_green_yellow,
  Variant_verified_pending_dismissed,
  Variant_wrong_way_red_light_no_stop_speeding,
};
export type SignalState = BackendSignalState;
export type Stats = BackendStats;
export type Violation = BackendViolation;

export type SignalColor = Variant_red_green_yellow;
export type ViolationStatus = Variant_verified_pending_dismissed;
export type ViolationType = Variant_wrong_way_red_light_no_stop_speeding;

export interface DensityMap {
  north: Density;
  east: Density;
  west: Density;
}

export interface AppState {
  signals: SignalState[];
  stats: Stats | null;
  violations: Violation[];
  densities: DensityMap;
  emergencyActive: boolean;
  emergencyDirection: Direction | null;
  emergencySource: "camera" | "sound" | null;
  manualMode: boolean;
  connected: boolean;
}

export const DEMO_SIGNALS: SignalState[] = [
  {
    direction: Direction.north,
    color: Variant_red_green_yellow.green,
    timer: BigInt(18),
  },
  {
    direction: Direction.east,
    color: Variant_red_green_yellow.red,
    timer: BigInt(32),
  },
  {
    direction: Direction.west,
    color: Variant_red_green_yellow.red,
    timer: BigInt(25),
  },
];

export const DEMO_STATS: Stats = {
  liveViolations: BigInt(3),
  totalVehicles: BigInt(1247),
  lastUpdated: BigInt(Date.now() * 1_000_000),
  uptime: BigInt(98),
  densityNorth: Density.medium,
  densityEast: Density.high,
  densityWest: Density.low,
};

export const DEMO_VIOLATIONS: Violation[] = [
  {
    id: BigInt(1),
    status: Variant_verified_pending_dismissed.verified,
    vehiclePlate: "TN 09 AB 1234",
    timestamp: BigInt((Date.now() - 300000) * 1_000_000),
    location: Direction.north,
    violationType: Variant_wrong_way_red_light_no_stop_speeding.speeding,
  },
  {
    id: BigInt(2),
    status: Variant_verified_pending_dismissed.pending,
    vehiclePlate: "KA 05 CD 5678",
    timestamp: BigInt((Date.now() - 600000) * 1_000_000),
    location: Direction.east,
    violationType: Variant_wrong_way_red_light_no_stop_speeding.red_light,
  },
  {
    id: BigInt(3),
    status: Variant_verified_pending_dismissed.verified,
    vehiclePlate: "MH 12 EF 9012",
    timestamp: BigInt((Date.now() - 900000) * 1_000_000),
    location: Direction.west,
    violationType: Variant_wrong_way_red_light_no_stop_speeding.wrong_way,
  },
  {
    id: BigInt(4),
    status: Variant_verified_pending_dismissed.dismissed,
    vehiclePlate: "DL 07 GH 3456",
    timestamp: BigInt((Date.now() - 1200000) * 1_000_000),
    location: Direction.north,
    violationType: Variant_wrong_way_red_light_no_stop_speeding.no_stop,
  },
  {
    id: BigInt(5),
    status: Variant_verified_pending_dismissed.pending,
    vehiclePlate: "AP 28 IJ 7890",
    timestamp: BigInt((Date.now() - 1500000) * 1_000_000),
    location: Direction.east,
    violationType: Variant_wrong_way_red_light_no_stop_speeding.speeding,
  },
  {
    id: BigInt(6),
    status: Variant_verified_pending_dismissed.verified,
    vehiclePlate: "RJ 14 KL 2345",
    timestamp: BigInt((Date.now() - 1800000) * 1_000_000),
    location: Direction.west,
    violationType: Variant_wrong_way_red_light_no_stop_speeding.red_light,
  },
];
