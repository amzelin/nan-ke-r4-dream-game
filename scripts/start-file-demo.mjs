import { spawn } from "node:child_process";
import process from "node:process";

const isWindows = process.platform === "win32";
const commandRunner = isWindows ? "cmd.exe" : "npm";
const children = [];

function npmArgs(args) {
  return isWindows ? ["/d", "/s", "/c", "npm", ...args] : args;
}

function startProcess(name, args, env = {}) {
  const child = spawn(commandRunner, npmArgs(["exec", "--yes", "pnpm@10.33.2", "--", ...args]), {
    cwd: process.cwd(),
    env: {
      ...process.env,
      ...env,
    },
    stdio: "inherit",
    windowsHide: false,
  });

  children.push(child);
  child.on("exit", (code, signal) => {
    if (code && code !== 0) {
      console.error(`${name} exited with code ${code}.`);
    }
    if (signal) {
      console.error(`${name} exited with signal ${signal}.`);
    }
  });

  return child;
}

function stopAll() {
  for (const child of children) {
    if (!child.pid || child.killed) {
      continue;
    }

    if (isWindows) {
      spawn("taskkill.exe", ["/PID", String(child.pid), "/T", "/F"], { stdio: "ignore" });
      continue;
    }

    child.kill("SIGTERM");
  }
}

async function waitForHealth() {
  for (let index = 0; index < 45; index += 1) {
    await new Promise((resolve) => setTimeout(resolve, 1000));
    try {
      const response = await fetch("http://localhost:3000/api/health");
      const body = await response.json();
      if (body.ok === true) {
        return;
      }
    } catch {
      // Keep polling while the API starts.
    }
  }

  throw new Error("API did not become ready at http://localhost:3000/api/health.");
}

process.on("SIGINT", () => {
  stopAll();
  process.exit(0);
});

process.on("SIGTERM", () => {
  stopAll();
  process.exit(0);
});

try {
  console.log("Starting API with DATA_STORE=file...");
  startProcess("api", ["--filter", "@dream/api", "dev"], {
    DATA_STORE: "file",
  });

  await waitForHealth();
  console.log("API is ready at http://localhost:3000/api");
  console.log("Starting Expo Web...");
  startProcess("web", ["--filter", "@dream/mobile", "web"], {
    EXPO_PUBLIC_API_BASE_URL: process.env.EXPO_PUBLIC_API_BASE_URL ?? "http://localhost:3000/api",
  });

  console.log("Expo Web should open at http://localhost:8081");
  console.log("Press Ctrl+C to stop both demo processes.");
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error));
  stopAll();
  process.exitCode = 1;
}
