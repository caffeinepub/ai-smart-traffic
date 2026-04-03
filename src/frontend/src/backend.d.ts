import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface ArduinoConfig {
    commandFormat: string;
    baudRate: bigint;
    westYellowPin: bigint;
    eastYellowPin: bigint;
    westRedPin: bigint;
    eastRedPin: bigint;
    northYellowPin: bigint;
    westGreenPin: bigint;
    northRedPin: bigint;
    northGreenPin: bigint;
    eastGreenPin: bigint;
}
export type Time = bigint;
export interface SignalState {
    timer: bigint;
    direction: Direction;
    color: Variant_red_green_yellow;
}
export type EmergencySource = {
    __kind__: "soundSensor";
    soundSensor: bigint;
} | {
    __kind__: "camera";
    camera: bigint;
};
export interface Stats {
    liveViolations: bigint;
    totalVehicles: bigint;
    lastUpdated: Time;
    uptime: bigint;
    densityNorth: Density;
    densityEast: Density;
    densityWest: Density;
}
export interface Violation {
    id: bigint;
    status: Variant_verified_pending_dismissed;
    vehiclePlate: string;
    timestamp: Time;
    location: Direction;
    violationType: Variant_wrong_way_red_light_no_stop_speeding;
}
export interface UserProfile {
    name: string;
    department?: string;
    badgeNumber?: string;
}
export enum Density {
    low = "low",
    high = "high",
    medium = "medium"
}
export enum Direction {
    east = "east",
    west = "west",
    north = "north"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export enum Variant_red_green_yellow {
    red = "red",
    green = "green",
    yellow = "yellow"
}
export enum Variant_verified_pending_dismissed {
    verified = "verified",
    pending = "pending",
    dismissed = "dismissed"
}
export enum Variant_wrong_way_red_light_no_stop_speeding {
    wrong_way = "wrong_way",
    red_light = "red_light",
    no_stop = "no_stop",
    speeding = "speeding"
}
export interface backendInterface {
    activateEmergency(direction: Direction, source: EmergencySource): Promise<void>;
    addViolation(violationType: Variant_wrong_way_red_light_no_stop_speeding, location: Direction, vehiclePlate: string): Promise<bigint>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    deactivateEmergency(): Promise<void>;
    getArduinoConfig(): Promise<ArduinoConfig>;
    getArduinoSignalState(): Promise<string>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getDensities(): Promise<Array<Density>>;
    getSignalStates(): Promise<Array<SignalState>>;
    getStats(): Promise<Stats>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    getViolations(): Promise<Array<Violation>>;
    getViolationsByLocationAndTime(): Promise<Array<Violation>>;
    getViolationsByTime(): Promise<Array<Violation>>;
    isCallerAdmin(): Promise<boolean>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    setDirectionState(direction: Direction, color: Variant_red_green_yellow, timer: bigint): Promise<void>;
    setManualMode(mode: boolean): Promise<void>;
}
