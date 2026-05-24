import { compileDreamScriptToR4Spec } from "../../compiler/compile-dream-script-to-r4.js";
import { dreamScriptCompilerSmoke } from "./dream-script.js";

export const dreamScriptCompilerSmokeSpec = compileDreamScriptToR4Spec(dreamScriptCompilerSmoke);
