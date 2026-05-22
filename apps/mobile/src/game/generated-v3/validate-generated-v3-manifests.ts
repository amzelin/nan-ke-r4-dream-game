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
import { schoolMoonSwingV3ScaleV3Manifest } from "./school-moon-swing-v3-scale/manifest";
import { suspendedLanternPlatformV3MotionLawV3Manifest } from "./suspended-lantern-platform-v3-motion-law/manifest";
import { v3AssembledSmokeV3Manifest } from "./v3-assembled-smoke/manifest";

const generatedV3Manifests = [clockHallRotatingHandsV3MotionLawV3Manifest, clockTheaterRotatingSeatsV3NarrativeV3Manifest, detachedBellCorridorV3MotionLawV3Manifest, fishClockMarketV3QualityGateV3Manifest, giantUmbrellaStairwellV3V3Manifest, glassLibraryV3LlmSmokeV3Manifest, lanternTicketShadowStairsV3NarrativeV3Manifest, mirrorWaitingRoomV3DirectorSmokeV3Manifest, moonDripWardElevatorV3NarrativeV3Manifest, nightDiningCarAquariumV3V3Manifest, paintCorridorPlaygroundV3V3Manifest, paintCorridorPlaygroundV3AnchoredV3Manifest, paintCorridorPlaygroundV3AnchoredReadableV3Manifest, paintCorridorPlaygroundV3ExpressionClosureV3Manifest, paintCorridorPlaygroundV3ResponsesTestV3Manifest, paintCorridorPlaygroundV3SkybrushV3Manifest, schoolMoonSwingV3ScaleV3Manifest, suspendedLanternPlatformV3MotionLawV3Manifest, v3AssembledSmokeV3Manifest];

for (const manifest of generatedV3Manifests) {
  const report = validateDreamGameManifest(manifest);
  if (!report.ok) {
    throw new Error(`${manifest.id} failed validation: ${report.fatal.join("; ")}`);
  }
}

export { generatedV3Manifests };
