import { spawn } from "node:child_process";
import net from "node:net";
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
    if (await isApiHealthy()) {
      return;
    }
  }

  throw new Error("API did not become ready at http://localhost:3000/api/health.");
}

async function waitForWeb() {
  for (let index = 0; index < 60; index += 1) {
    await new Promise((resolve) => setTimeout(resolve, 1000));
    if (await isWebHealthy()) {
      return;
    }
  }

  throw new Error("Expo Web did not become ready at http://localhost:8081.");
}

async function isApiHealthy() {
  try {
    const response = await fetch("http://localhost:3000/api/health", {
      signal: AbortSignal.timeout(1_500),
    });
    const body = await response.json();
    return body.ok === true;
  } catch {
    return false;
  }
}

async function isWebHealthy() {
  try {
    const response = await fetch("http://localhost:8081", {
      signal: AbortSignal.timeout(1_500),
    });
    const body = await response.text();
    return response.ok && body.includes("<html");
  } catch {
    return false;
  }
}

async function isPortOpen(port) {
  return await new Promise((resolve) => {
    const socket = net.createConnection({ host: "127.0.0.1", port });

    const finish = (value) => {
      socket.removeAllListeners();
      socket.destroy();
      resolve(value);
    };

    socket.setTimeout(1_500);
    socket.on("connect", () => finish(true));
    socket.on("timeout", () => finish(false));
    socket.on("error", () => finish(false));
  });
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
  if (await isApiHealthy()) {
    console.log("API is already running at http://localhost:3000/api, reusing it.");
  } else if (await isPortOpen(3000)) {
    throw new Error("Port 3000 is already in use, but http://localhost:3000/api/health is not healthy. Stop the other process or change API_PORT, then rerun the demo launcher.");
  } else {
    console.log("Starting API with DATA_STORE=file...");
    startProcess("api", ["--filter", "@dream/api", "dev"], {
      DATA_STORE: "file",
    });

    await waitForHealth();
    console.log("API is ready at http://localhost:3000/api");
  }

  if (await isWebHealthy()) {
    console.log("Expo Web is already listening on http://localhost:8081, reusing it.");
  } else if (await isPortOpen(8081)) {
    throw new Error("Port 8081 is already in use, but http://localhost:8081 is not serving Expo Web. Stop the other process, then rerun the demo launcher.");
  } else {
    console.log("Starting Expo Web...");
    startProcess("web", ["--filter", "@dream/mobile", "web"], {
      EXPO_PUBLIC_API_BASE_URL: process.env.EXPO_PUBLIC_API_BASE_URL ?? "http://localhost:3000/api",
    });
    await waitForWeb();
  }

  console.log("Expo Web is ready at http://localhost:8081");
  console.log("Press Ctrl+C to stop both demo processes.");
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error));
  stopAll();
  process.exitCode = 1;
}
