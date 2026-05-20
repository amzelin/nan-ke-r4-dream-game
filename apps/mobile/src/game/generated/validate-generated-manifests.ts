import { validateDreamGameManifest } from "../dream-game-manifest";
import { lostPropertyStationManifest } from "./lost-property-station/manifest";
import { midnightPhotoStudioManifest } from "./midnight-photo-studio/manifest";
import { assemblerSmokeManifest } from "./assembler-smoke/manifest";
import { midnightLaundryManifest } from "./midnight-laundry/manifest";
import { midnightBookTrainManifest } from "./midnight-book-train/manifest";
import { mirrorMarketManifest } from "./mirror-market/manifest";
import { schoolGiantSnowTreeManifest } from "./school-giant-snow-tree/manifest";
import { schoolGiantSnowTreeCodexManifest } from "./school-giant-snow-tree-codex/manifest";
import { schoolSnowGiantDirectorManifest } from "./school-snow-giant-director/manifest";
import { schoolGiantSnowTreeMotionManifest } from "./school-giant-snow-tree-motion/manifest";
import { starElevatorSeaSchoolCompactManifest } from "./star-elevator-sea-school-compact/manifest";
import { deathElevatorReturnSourceTightManifest } from "./death-elevator-return-source-tight/manifest";
import { deathElevatorReturnCabinReadableManifest } from "./death-elevator-return-cabin-readable/manifest";
import { deathElevatorReturnV4LlmManifest } from "./death-elevator-return-v4-llm/manifest";
import { deathElevatorReturnRuntimeV5Manifest } from "./death-elevator-return-runtime-v5/manifest";
import { deathElevatorReturnRuntimeV6CompositorManifest } from "./death-elevator-return-runtime-v6-compositor/manifest";
import { mirrorBarbershopRuntimeV6Manifest } from "./mirror-barbershop-runtime-v6/manifest";
import { nightBusSeaWindowRuntimeV6Manifest } from "./night-bus-sea-window-runtime-v6/manifest";
import { glassCorridorGiantDoctorV6Manifest } from "./glass-corridor-giant-doctor-v6/manifest";
import { libraryTideDrawerV6Manifest } from "./library-tide-drawer-v6/manifest";
import { libraryTideDrawerV61ReadingOrderManifest } from "./library-tide-drawer-v61-reading-order/manifest";
import { libraryTideDrawerV62DensityReadabilityManifest } from "./library-tide-drawer-v62-density-readability/manifest";
import { libraryTideDrawerV621AnchoredDensityManifest } from "./library-tide-drawer-v621-anchored-density/manifest";
import { libraryTideDrawerV622ThresholdStableManifest } from "./library-tide-drawer-v622-threshold-stable/manifest";
import { cinemaRainScreenV623StableManifest } from "./cinema-rain-screen-v623-stable/manifest";
import { convenienceStoreReceiptRoadV623StableManifest } from "./convenience-store-receipt-road-v623-stable/manifest";
import { clockStairCourtyardV623StreamFallbackManifest } from "./clock-stair-courtyard-v623-stream-fallback/manifest";
import { libraryTideDrawerV623StreamRetestManifest } from "./library-tide-drawer-v623-stream-retest/manifest";
import { musicClassroomStairKeysV60Manifest } from "./music-classroom-stair-keys-v60/manifest";
import { freezerSnowHouseV60Manifest } from "./freezer-snow-house-v60/manifest";
import { hospitalDripMoonV60Manifest } from "./hospital-drip-moon-v60/manifest";
import { musicClassroomStairKeysV61Manifest } from "./music-classroom-stair-keys-v61/manifest";
import { freezerSnowHouseV61Manifest } from "./freezer-snow-house-v61/manifest";
import { hospitalDripMoonV61Manifest } from "./hospital-drip-moon-v61/manifest";
import { musicClassroomStairKeysV62Manifest } from "./music-classroom-stair-keys-v62/manifest";
import { musicClassroomStairKeysV62ContinuousManifest } from "./music-classroom-stair-keys-v62-continuous/manifest";
import { musicClassroomStairKeysV62AlignedManifest } from "./music-classroom-stair-keys-v62-aligned/manifest";
import { musicClassroomStairKeysV62SourceGrownManifest } from "./music-classroom-stair-keys-v62-source-grown/manifest";
import { musicClassroomStairKeysV62SourceGrownLocalManifest } from "./music-classroom-stair-keys-v62-source-grown-local/manifest";
import { musicClassroomStairKeysV62LlmOriginManifest } from "./music-classroom-stair-keys-v62-llm-origin/manifest";
import { musicClassroomStairKeysV62RootedOriginManifest } from "./music-classroom-stair-keys-v62-rooted-origin/manifest";
import { musicClassroomStairKeysV62RootKeybedManifest } from "./music-classroom-stair-keys-v62-root-keybed/manifest";
import { musicClassroomStairKeysV62GeneralOriginManifest } from "./music-classroom-stair-keys-v62-general-origin/manifest";

const generatedManifests = [lostPropertyStationManifest, midnightPhotoStudioManifest, assemblerSmokeManifest, midnightLaundryManifest, midnightBookTrainManifest, mirrorMarketManifest, schoolGiantSnowTreeManifest, schoolGiantSnowTreeCodexManifest, schoolSnowGiantDirectorManifest, schoolGiantSnowTreeMotionManifest, starElevatorSeaSchoolCompactManifest, deathElevatorReturnSourceTightManifest, deathElevatorReturnCabinReadableManifest, deathElevatorReturnV4LlmManifest, deathElevatorReturnRuntimeV5Manifest, deathElevatorReturnRuntimeV6CompositorManifest, mirrorBarbershopRuntimeV6Manifest, nightBusSeaWindowRuntimeV6Manifest, glassCorridorGiantDoctorV6Manifest, libraryTideDrawerV6Manifest, libraryTideDrawerV61ReadingOrderManifest, libraryTideDrawerV62DensityReadabilityManifest, libraryTideDrawerV621AnchoredDensityManifest, libraryTideDrawerV622ThresholdStableManifest, cinemaRainScreenV623StableManifest, convenienceStoreReceiptRoadV623StableManifest, clockStairCourtyardV623StreamFallbackManifest, libraryTideDrawerV623StreamRetestManifest, musicClassroomStairKeysV60Manifest, freezerSnowHouseV60Manifest, hospitalDripMoonV60Manifest, musicClassroomStairKeysV61Manifest, freezerSnowHouseV61Manifest, hospitalDripMoonV61Manifest, musicClassroomStairKeysV62Manifest, musicClassroomStairKeysV62ContinuousManifest, musicClassroomStairKeysV62AlignedManifest, musicClassroomStairKeysV62SourceGrownManifest, musicClassroomStairKeysV62SourceGrownLocalManifest, musicClassroomStairKeysV62LlmOriginManifest, musicClassroomStairKeysV62RootedOriginManifest, musicClassroomStairKeysV62RootKeybedManifest, musicClassroomStairKeysV62GeneralOriginManifest];

for (const manifest of generatedManifests) {
  const report = validateDreamGameManifest(manifest);
  if (!report.ok) {
    throw new Error(`${manifest.id} failed validation: ${report.fatal.join("; ")}`);
  }
}

export { generatedManifests };
