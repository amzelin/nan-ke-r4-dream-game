import { validateDreamGameManifest } from "../dream-game-manifest";
import { lostPropertyStationManifest } from "./lost-property-station/manifest";

const generatedManifests = [lostPropertyStationManifest];

for (const manifest of generatedManifests) {
  const report = validateDreamGameManifest(manifest);
  if (!report.ok) {
    throw new Error(`${manifest.id} failed validation: ${report.fatal.join("; ")}`);
  }
}

export { generatedManifests };
