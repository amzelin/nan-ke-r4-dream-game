import { createReadStream, existsSync, statSync } from "node:fs";
import { createServer } from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const labRoot = path.resolve(__dirname, "..");
const port = Number(process.argv[2] || process.env.R4_LAB_PORT || 4184);

const mimeTypes = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".map": "application/json; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
};

const server = createServer((request, response) => {
  const url = new URL(request.url || "/", `http://${request.headers.host || "localhost"}`);
  const pathname = decodeURIComponent(url.pathname);
  const safePath = path.normalize(pathname).replace(/^(\.\.[/\\])+/, "");
  let filePath = path.join(labRoot, safePath);

  if (!filePath.startsWith(labRoot)) {
    writeStatus(response, 403, "Forbidden");
    return;
  }

  if (!existsSync(filePath) && (pathname === "/" || pathname === "")) {
    filePath = path.join(labRoot, "index.html");
  }

  if (!existsSync(filePath)) {
    writeStatus(response, 404, "Not found");
    return;
  }

  if (statSync(filePath).isDirectory()) {
    filePath = path.join(filePath, "index.html");
  }

  if (!existsSync(filePath)) {
    writeStatus(response, 404, "Not found");
    return;
  }

  const ext = path.extname(filePath);
  response.writeHead(200, {
    "Cache-Control": "no-store, no-cache, must-revalidate, max-age=0",
    "Content-Type": mimeTypes[ext] || "application/octet-stream",
    Expires: "0",
    Pragma: "no-cache",
  });
  createReadStream(filePath).pipe(response);
});

server.listen(port, () => {
  console.log(`R4 no-cache lab server: http://localhost:${port}/`);
});

function writeStatus(response, status, message) {
  response.writeHead(status, {
    "Cache-Control": "no-store",
    "Content-Type": "text/plain; charset=utf-8",
  });
  response.end(message);
}
