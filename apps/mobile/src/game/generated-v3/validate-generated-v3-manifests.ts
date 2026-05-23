import { validateDreamGameManifest } from "../dream-game-manifest";
import { clockHallRotatingHandsV3MotionLawV3Manifest } from "./clock-hall-rotating-hands-v3-motion-law/manifest";
import { clockTheaterRotatingSeatsV3NarrativeV3Manifest } from "./clock-theater-rotating-seats-v3-narrative/manifest";
import { detachedBellCorridorV3MotionLawV3Manifest } from "./detached-bell-corridor-v3-motion-law/manifest";
import { fishClockMarketV3QualityGateV3Manifest } from "./fish-clock-market-v3-quality-gate/manifest";
import { giantUmbrellaStairwellV3V3Manifest } from "./giant-umbrella-stairwell-v3/manifest";
import { glassLibraryV3LlmSmokeV3Manifest } from "./glass-library-v3-llm-smoke/manifest";
import { lanternTicketShadowStairsV3NarrativeV3Manifest } from "./lantern-ticket-shadow-stairs-v3-narrative/manifest";
import { mirrorWaitingRoomV3DirectorSmokeV3Manifest } from "./mirror-waiting-room-v3-director-smoke/manifest";
import { moonDripWardElevatorV3NarrativeV3Manifest } from "./moon-drip-ward-elevator-v3-narrative/manifest";
import { nightDiningCarAquariumV3V3Manifest } from "./night-dining-car-aquarium-v3/manifest";
import { paintCorridorPlaygroundV3V3Manifest } from "./paint-corridor-playground-v3/manifest";
import { paintCorridorPlaygroundV3AnchoredV3Manifest } from "./paint-corridor-playground-v3-anchored/manifest";
import { paintCorridorPlaygroundV3AnchoredReadableV3Manifest } from "./paint-corridor-playground-v3-anchored-readable/manifest";
import { paintCorridorPlaygroundV3ExpressionClosureV3Manifest } from "./paint-corridor-playground-v3-expression-closure/manifest";
import { paintCorridorPlaygroundV3ResponsesTestV3Manifest } from "./paint-corridor-playground-v3-responses-test/manifest";
import { paintCorridorPlaygroundV3SkybrushV3Manifest } from "./paint-corridor-playground-v3-skybrush/manifest";
import { r3liteBookstoreParcelThreeScenesV3Manifest } from "./r3lite-bookstore-parcel-three-scenes/manifest";
import { r3liteCinemaStationThreeScenesV3Manifest } from "./r3lite-cinema-station-three-scenes/manifest";
import { r3r1PaperMothLibraryV3Manifest } from "./r3r1-paper-moth-library/manifest";
import { r3r1RainElevatorWindowV3Manifest } from "./r3r1-rain-elevator-window/manifest";
import { r3r1SoupBridgeCanteenV3Manifest } from "./r3r1-soup-bridge-canteen/manifest";
import { r3r2AshHairCourtyardV3Manifest } from "./r3r2-ash-hair-courtyard/manifest";
import { r3r2FerryWindowAquariumV3Manifest } from "./r3r2-ferry-window-aquarium/manifest";
import { r3r2MaskParadeMirrorV3Manifest } from "./r3r2-mask-parade-mirror/manifest";
import { r3r3GiantHandThreadClassroomV3Manifest } from "./r3r3-giant-hand-thread-classroom/manifest";
import { r3r3GreenhouseMapRainV3Manifest } from "./r3r3-greenhouse-map-rain/manifest";
import { r3r3PostboxSortingRoomV3Manifest } from "./r3r3-postbox-sorting-room/manifest";
import { schoolMoonSwingV3ScaleV3Manifest } from "./school-moon-swing-v3-scale/manifest";
import { suspendedLanternPlatformV3MotionLawV3Manifest } from "./suspended-lantern-platform-v3-motion-law/manifest";
import { v3AssembledSmokeV3Manifest } from "./v3-assembled-smoke/manifest";

const generatedV3Manifests = [clockHallRotatingHandsV3MotionLawV3Manifest, clockTheaterRotatingSeatsV3NarrativeV3Manifest, detachedBellCorridorV3MotionLawV3Manifest, fishClockMarketV3QualityGateV3Manifest, giantUmbrellaStairwellV3V3Manifest, glassLibraryV3LlmSmokeV3Manifest, lanternTicketShadowStairsV3NarrativeV3Manifest, mirrorWaitingRoomV3DirectorSmokeV3Manifest, moonDripWardElevatorV3NarrativeV3Manifest, nightDiningCarAquariumV3V3Manifest, paintCorridorPlaygroundV3V3Manifest, paintCorridorPlaygroundV3AnchoredV3Manifest, paintCorridorPlaygroundV3AnchoredReadableV3Manifest, paintCorridorPlaygroundV3ExpressionClosureV3Manifest, paintCorridorPlaygroundV3ResponsesTestV3Manifest, paintCorridorPlaygroundV3SkybrushV3Manifest, r3liteBookstoreParcelThreeScenesV3Manifest, r3liteCinemaStationThreeScenesV3Manifest, r3r1PaperMothLibraryV3Manifest, r3r1RainElevatorWindowV3Manifest, r3r1SoupBridgeCanteenV3Manifest, r3r2AshHairCourtyardV3Manifest, r3r2FerryWindowAquariumV3Manifest, r3r2MaskParadeMirrorV3Manifest, r3r3GiantHandThreadClassroomV3Manifest, r3r3GreenhouseMapRainV3Manifest, r3r3PostboxSortingRoomV3Manifest, schoolMoonSwingV3ScaleV3Manifest, suspendedLanternPlatformV3MotionLawV3Manifest, v3AssembledSmokeV3Manifest];

for (const manifest of generatedV3Manifests) {
  const report = validateDreamGameManifest(manifest);
  if (!report.ok) {
    throw new Error(`${manifest.id} failed validation: ${report.fatal.join("; ")}`);
  }
}

export { generatedV3Manifests };
