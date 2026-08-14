#!/usr/bin/env node
/* ==========================================================================
   XP Fire Protection — Static dev server

   Zero dependencies. Binds to 0.0.0.0 by default so the site is reachable from
   other devices on the same network (phone, tablet, another laptop) — useful
   for checking the hero animation and responsive layouts on real hardware.

     node serve.js                 # all interfaces, port 3000
     node serve.js --local         # localhost only
     PORT=8080 node serve.js       # different port
     HOST=127.0.0.1 node serve.js  # explicit bind address

   Intended for local development on a trusted network. It serves this folder
   read-only over plain HTTP with no authentication — don't expose it to the
   public internet; use a real static host for that (see README).
   ========================================================================== */

"use strict";

const http = require("http");
const fs = require("fs");
const path = require("path");
const os = require("os");

const ROOT = __dirname;
const LOCAL_ONLY = process.argv.includes("--local");
const HOST = process.env.HOST || (LOCAL_ONLY ? "127.0.0.1" : "0.0.0.0");
const PORT = Number(process.env.PORT) || 3000;

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".gif": "image/gif",
  ".webp": "image/webp",
  ".avif": "image/avif",
  ".ico": "image/x-icon",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".ttf": "font/ttf",
  ".pdf": "application/pdf",
  ".txt": "text/plain; charset=utf-8",
  ".md": "text/plain; charset=utf-8",
  ".webmanifest": "application/manifest+json",
};

/* Map a request URL to a file inside ROOT, or null if it escapes ROOT. */
function resolvePath(requestUrl) {
  const { pathname } = new URL(requestUrl, "http://localhost");

  let decoded;
  try {
    decoded = decodeURIComponent(pathname);
  } catch {
    return null; // malformed percent-encoding
  }

  const resolved = path.resolve(ROOT, "." + path.posix.normalize(decoded));
  if (resolved !== ROOT && !resolved.startsWith(ROOT + path.sep)) return null;
  return resolved;
}

/* Pretty-print the addresses the server can be reached on. */
function announce() {
  const urls = [];
  if (HOST === "0.0.0.0" || HOST === "::") {
    urls.push(["local", `http://localhost:${PORT}`]);
    for (const [, addrs] of Object.entries(os.networkInterfaces())) {
      for (const addr of addrs || []) {
        if (addr.family === "IPv4" && !addr.internal) {
          urls.push(["network", `http://${addr.address}:${PORT}`]);
        }
      }
    }
  } else {
    urls.push(["local", `http://${HOST === "127.0.0.1" ? "localhost" : HOST}:${PORT}`]);
  }

  console.log("\n  XP Fire Protection — dev server\n");
  for (const [label, url] of urls) {
    console.log(`  ${label.padEnd(8)} ${url}`);
  }
  if (LOCAL_ONLY) {
    console.log("\n  Localhost only. Drop --local to allow connections from other devices.");
  } else if (urls.length === 1) {
    console.log("\n  No external network interface found — only reachable on this machine.");
  } else {
    console.log("\n  Open a 'network' URL on your phone (same Wi-Fi) to test on a real device.");
  }
  console.log("\n  Ctrl+C to stop.\n");
}

function send(res, status, body, headers = {}) {
  res.writeHead(status, { "Cache-Control": "no-cache", ...headers });
  res.end(body);
}

const server = http.createServer((req, res) => {
  if (req.method !== "GET" && req.method !== "HEAD") {
    return send(res, 405, "Method Not Allowed", {
      "Content-Type": "text/plain; charset=utf-8",
      Allow: "GET, HEAD",
    });
  }

  const filePath = resolvePath(req.url);
  if (!filePath) return send(res, 400, "Bad Request", { "Content-Type": "text/plain; charset=utf-8" });

  fs.stat(filePath, (err, stats) => {
    // Directory -> index.html; bare "/about" -> "/about.html".
    let target = filePath;
    if (!err && stats.isDirectory()) {
      target = path.join(filePath, "index.html");
    } else if (err && !path.extname(filePath)) {
      target = filePath + ".html";
    }

    fs.readFile(target, (readErr, data) => {
      if (readErr) {
        console.log(`  404  ${req.method} ${req.url}`);
        return send(res, 404, "<h1>404 — Not Found</h1>", { "Content-Type": "text/html; charset=utf-8" });
      }
      const type = MIME_TYPES[path.extname(target).toLowerCase()] || "application/octet-stream";
      console.log(`  200  ${req.method} ${req.url}`);
      send(res, 200, req.method === "HEAD" ? "" : data, {
        "Content-Type": type,
        "Content-Length": Buffer.byteLength(data),
      });
    });
  });
});

server.on("error", (err) => {
  if (err.code === "EADDRINUSE") {
    console.error(`\n  Port ${PORT} is already in use. Try: PORT=${PORT + 1} node serve.js\n`);
  } else if (err.code === "EACCES") {
    console.error(`\n  Not allowed to bind ${HOST}:${PORT}. Ports below 1024 need elevated privileges.\n`);
  } else {
    console.error(`\n  Server error: ${err.message}\n`);
  }
  process.exit(1);
});

server.listen(PORT, HOST, announce);

for (const signal of ["SIGINT", "SIGTERM"]) {
  process.on(signal, () => server.close(() => process.exit(0)));
}
