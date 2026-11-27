// FridayProof dev server — serves app/ at http://localhost:8080 so the
// site can be opened in a desktop browser and at a phone size.
// Usage: node serve.ts [--port 8080]

import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";

const appDir = fileURLToPath(new URL("./app/", import.meta.url));
const port = Number(process.argv[2]?.replace("--port=", "")) || 8080;

const types = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
};

const server = createServer(async (req, res) => {
  const path = normalize(join(appDir, req.url === "/" ? "index.html" : decodeURIComponent(req.url ?? "")));
  if (!path.startsWith(appDir)) {
    res.writeHead(403);
    res.end("forbidden");
    return;
  }
  try {
    const body = await readFile(path);
    res.writeHead(200, { "content-type": types[extname(path)] ?? "application/octet-stream" });
    res.end(body);
  } catch {
    res.writeHead(404);
    res.end("not found");
  }
});

server.listen(port, () => {
  console.log(`FridayProof dev server: http://localhost:${port}/`);
});
