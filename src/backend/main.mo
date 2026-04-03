import Iter "mo:core/Iter";
import Array "mo:core/Array";
import Text "mo:core/Text";
import Map "mo:core/Map";
import Int "mo:core/Int";
import Nat "mo:core/Nat";
import Time "mo:core/Time";
import Runtime "mo:core/Runtime";
import Principal "mo:core/Principal";

import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";

actor {
  // Include prefabricated authorization component
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  // ----------------------- Types ------------------------
  type Direction = {
    #north;
    #east;
    #west;
  };

  type SignalState = {
    direction : Direction;
    color : {
      #red;
      #yellow;
      #green;
    };
    timer : Nat;
  };

  type Density = {
    #low;
    #medium;
    #high;
  };

  module Direction {
    public func compare(dir1 : Direction, dir2 : Direction) : {
      #less;
      #equal;
      #greater;
    } {
      let orderValue = func(dir : Direction) : Int {
        switch (dir) {
          case (#north) { 0 };
          case (#east) { 1 };
          case (#west) { 2 };
        };
      };
      Int.compare(orderValue(dir1), orderValue(dir2));
    };
  };

  module Density {
    public func compare(dens1 : Density, dens2 : Density) : {
      #less;
      #equal;
      #greater;
    } {
      let orderValue = func(dens : Density) : Int {
        switch (dens) {
          case (#low) { 0 };
          case (#medium) { 1 };
          case (#high) { 2 };
        };
      };
      Int.compare(orderValue(dens1), orderValue(dens2));
    };
  };

  type Violation = {
    id : Nat;
    timestamp : Time.Time;
    violationType : {
      #speeding;
      #red_light;
      #wrong_way;
      #no_stop;
    };
    location : Direction;
    vehiclePlate : Text;
    status : {
      #pending;
      #verified;
      #dismissed;
    };
  };

  module Violation {
    public func compareByTimestamp(violation1 : Violation, violation2 : Violation) : {
      #less;
      #equal;
      #greater;
    } {
      Int.compare(violation1.timestamp, violation2.timestamp);
    };

    public func compareByLocationAndTime(violation1 : Violation, violation2 : Violation) : {
      #less;
      #equal;
      #greater;
    } {
      switch (Direction.compare(violation1.location, violation2.location)) {
        case (#equal) { Int.compare(violation1.timestamp, violation2.timestamp) };
        case (order) { order };
      };
    };
  };

  type EmergencySource = {
    #camera : Nat; // AI confidence 0-100
    #soundSensor : Nat; // Decibels 0-120
  };

  type EmergencyAlert = {
    timestamp : Time.Time;
    source : EmergencySource;
    priorityDirection : Direction;
  };

  type Stats = {
    totalVehicles : Nat;
    liveViolations : Nat;
    densityNorth : Density;
    densityEast : Density;
    densityWest : Density;
    uptime : Nat;
    lastUpdated : Time.Time;
  };

  type ArduinoConfig = {
    northRedPin : Nat;
    northGreenPin : Nat;
    northYellowPin : Nat;
    eastRedPin : Nat;
    eastGreenPin : Nat;
    eastYellowPin : Nat;
    westRedPin : Nat;
    westGreenPin : Nat;
    westYellowPin : Nat;
    baudRate : Nat;
    commandFormat : Text;
  };

  public type UserProfile = {
    name : Text;
    badgeNumber : ?Text;
    department : ?Text;
  };

  // ------------------- Persistent State ------------------

  let signals = Map.empty<Direction, SignalState>();
  let densities = Map.empty<Direction, Density>();
  let violations = Map.empty<Nat, Violation>();
  let userProfiles = Map.empty<Principal, UserProfile>();

  var nextViolationId = 1;
  var autoCycleMode = true;
  var manualMode = false;
  var lastUpdate : Time.Time = 0;
  var totalVehicles = 0;

  var emergencyActive = false;
  var emergencyDirection : Direction = #north;
  var emergencyAlert : ?EmergencyAlert = null;

  let arduinoConfig : ArduinoConfig = {
    northRedPin = 1;
    northGreenPin = 2;
    northYellowPin = 3;
    eastRedPin = 4;
    eastGreenPin = 5;
    eastYellowPin = 6;
    westRedPin = 7;
    westGreenPin = 8;
    westYellowPin = 9;
    baudRate = 9600;
    commandFormat = "DIRECTION:STATE:TIMER";
  };

  // ----------------------- User Profile Functions ---------------------

  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  // ----------------------- Query Functions (User-level access) ---------------------

  public query ({ caller }) func getSignalStates() : async [SignalState] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view signal states");
    };
    signals.values().toArray();
  };

  public query ({ caller }) func getDensities() : async [Density] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view densities");
    };
    densities.values().toArray().sort();
  };

  public query ({ caller }) func getViolations() : async [Violation] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view violations");
    };
    violations.values().toArray();
  };

  public query ({ caller }) func getViolationsByTime() : async [Violation] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view violations");
    };
    violations.values().toArray().sort(Violation.compareByTimestamp);
  };

  public query ({ caller }) func getViolationsByLocationAndTime() : async [Violation] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view violations");
    };
    violations.values().toArray().sort(Violation.compareByLocationAndTime);
  };

  public query ({ caller }) func getStats() : async Stats {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view stats");
    };
    {
      totalVehicles;
      liveViolations = countLiveViolations();
      densityNorth = getDensity(#north);
      densityEast = getDensity(#east);
      densityWest = getDensity(#west);
      uptime = 0; // Simplified
      lastUpdated = lastUpdate;
    };
  };

  public query ({ caller }) func getArduinoConfig() : async ArduinoConfig {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can view Arduino config");
    };
    arduinoConfig;
  };

  public query ({ caller }) func getArduinoSignalState() : async Text {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can view Arduino signal state");
    };
    var output = "";
    for (direction in signals.keys()) {
      switch (signals.get(direction)) {
        case (?state) {
          output #= directionToText(direction) # ":" #
            colorToText(state.color) # ":" # state.timer.toText() # "|";
        };
        case (null) { () };
      };
    };
    output;
  };

  // ----------------------- Violation Management (User-level) ---------------------

  public shared ({ caller }) func addViolation(violationType : { #speeding; #red_light; #wrong_way; #no_stop }, location : Direction, vehiclePlate : Text) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can add violations");
    };
    nextViolationId += 1;
    let violation : Violation = {
      id = nextViolationId;
      timestamp = Time.now();
      violationType;
      location;
      vehiclePlate;
      status = #pending;
    };
    violations.add(nextViolationId, violation);
    nextViolationId;
  };

  // ----------------------- Admin Control Functions ---------------------

  public shared ({ caller }) func setDirectionState(direction : Direction, color : { #red; #yellow; #green }, timer : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can set direction state");
    };
    let state : SignalState = {
      direction;
      color;
      timer;
    };
    signals.add(direction, state);
  };

  public shared ({ caller }) func setManualMode(mode : Bool) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can set manual mode");
    };
    manualMode := mode;
  };

  public shared ({ caller }) func activateEmergency(direction : Direction, source : EmergencySource) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can activate emergency mode");
    };
    emergencyActive := true;
    emergencyDirection := direction;
    emergencyAlert := ?{
      timestamp = Time.now();
      source;
      priorityDirection = direction;
    };
    setDirectionStateInternal(direction, #green, 60);
    setDirectionStateInternal(#north, if (direction == #north) { #green } else { #red }, 60);
    setDirectionStateInternal(#east, if (direction == #east) { #green } else { #red }, 60);
    setDirectionStateInternal(#west, if (direction == #west) { #green } else { #red }, 60);
  };

  public shared ({ caller }) func deactivateEmergency() : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can deactivate emergency mode");
    };
    emergencyActive := false;
    emergencyAlert := null;
    setDirectionStateInternal(#north, #red, 30);
    setDirectionStateInternal(#east, #green, 30);
    setDirectionStateInternal(#west, #red, 30);
  };

  // -------------------- Helper Functions ------------------

  func getDensity(direction : Direction) : Density {
    switch (densities.get(direction)) {
      case (null) { #low };
      case (?density) { density };
    };
  };

  func countLiveViolations() : Nat {
    violations.values().toArray().filter(func(v) { v.status == #pending }).size();
  };

  func directionToText(direction : Direction) : Text {
    switch (direction) {
      case (#north) { "N" };
      case (#east) { "E" };
      case (#west) { "W" };
    };
  };

  func colorToText(color : { #red; #yellow; #green }) : Text {
    switch (color) {
      case (#red) { "RED" };
      case (#yellow) { "YELLOW" };
      case (#green) { "GREEN" };
    };
  };

  func setDirectionStateInternal(direction : Direction, color : { #red; #yellow; #green }, timer : Nat) {
    let state : SignalState = {
      direction;
      color;
      timer;
    };
    signals.add(direction, state);
  };
};
