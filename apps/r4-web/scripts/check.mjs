import { readFileSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const requiredFiles = [
  "public/index.html",
  "public/login.html",
  "public/dreams.html",
  "public/new.html",
  "public/play.html",
  "public/health.html",
  "public/src/index.js",
  "public/src/config.js",
  "public/src/supabase.js",
  "public/src/api.js",
  "public/src/login.js",
  "public/src/dreams.js",
  "public/src/new-dream.js",
  "public/src/play.js",
  "public/src/health.js",
  "functions/api/config.js",
  "functions/api/health.js",
  "functions/api/me.js",
  "functions/api/dreams/index.js",
  "functions/api/dreams/[dreamId].js",
  "functions/_shared/http.js",
  "functions/_shared/supabase.js",
];

for (const file of requiredFiles) {
  statSync(join(root, file));
}

const browserFiles = [
  "public/index.html",
  "public/login.html",
  "public/dreams.html",
  "public/new.html",
  "public/play.html",
  "public/health.html",
  "public/src/config.js",
  "public/src/supabase.js",
  "public/src/api.js",
  "public/src/login.js",
  "public/src/dreams.js",
  "public/src/new-dream.js",
  "public/src/play.js",
  "public/src/health.js",
];

const forbiddenBrowserPatterns = [
  /SUPABASE_SERVICE_ROLE_KEY/iu,
  /RIGHTCODE_API_KEY/iu,
  /TEXT_API_KEY/iu,
  /OPENAI_API_KEY/iu,
  /DEEPSEEK_API_KEY/iu,
];

for (const file of browserFiles) {
  const source = readFileSync(join(root, file), "utf8");
  for (const pattern of forbiddenBrowserPatterns) {
    if (pattern.test(source)) {
      throw new Error(`Forbidden browser token ${pattern} found in ${file}`);
    }
  }
}

const dreamsApi = readFileSync(join(root, "functions/api/dreams/index.js"), "utf8");
if (!dreamsApi.includes("user_id")) {
  throw new Error("Dream list API must query by user_id.");
}

const dreamDetailApi = readFileSync(join(root, "functions/api/dreams/[dreamId].js"), "utf8");
if (!dreamDetailApi.includes("spec_json") || !dreamDetailApi.includes("extension_source") || !dreamDetailApi.includes("insights_json")) {
  throw new Error("Dream detail API must expose the future R4 bundle fields.");
}

const healthApi = readFileSync(join(root, "functions/api/health.js"), "utf8");
if (healthApi.includes("SERVICE_ROLE") || healthApi.includes("RIGHTCODE") || healthApi.includes("LLM")) {
  throw new Error("Health API must only check public deployment environment.");
}

console.log("r4-web static checks passed");
