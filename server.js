#!/usr/bin/env node
/* =========================================================================
   $AttentionBot — tiny zero-dependency static server
   ---------------------------------------------------------------------------
   Serves the website and exposes a small JSON API powered by the bot-engine,
   so the swarm can also run server-side.

     node server.js              # http://localhost:3000
     PORT=8080 node server.js

   Endpoints:
     GET /                 → the site
     GET /api/post         → one generated shill post (JSON)
     GET /api/posts?n=10   → n generated posts (JSON, max 100)
   ========================================================================= */
"use strict";

const http = require("http");
const fs = require("fs");
const path = require("path");
const { makeBot, generatePost } = require("./bot-engine");

const PORT = process.env.PORT || 3000;
const ROOT = __dirname;

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".svg": "image/svg+xml",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".ico": "image/x-icon",
  ".md": "text/markdown; charset=utf-8",
};

function makePostPayload() {
  const seed = "bot-" + Math.floor(Math.random() * 1e7);
  return { bot: makeBot(seed), post: generatePost(seed) };
}

function sendJSON(res, obj, status = 200) {
  const body = JSON.stringify(obj);
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Access-Control-Allow-Origin": "*",
    "Cache-Control": "no-store",
  });
  res.end(body);
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);
  const pathname = decodeURIComponent(url.pathname);

  // ---- API ----
  if (pathname === "/api/post") {
    return sendJSON(res, makePostPayload());
  }
  if (pathname === "/api/posts") {
    const n = Math.max(1, Math.min(100, parseInt(url.searchParams.get("n") || "10", 10) || 10));
    return sendJSON(res, { posts: Array.from({ length: n }, makePostPayload) });
  }

  // ---- static files (with path-traversal guard) ----
  let rel = pathname === "/" ? "/index.html" : pathname;
  const filePath = path.normalize(path.join(ROOT, rel));
  if (!filePath.startsWith(ROOT)) {
    res.writeHead(403); return res.end("Forbidden");
  }

  fs.stat(filePath, (err, stat) => {
    if (err || !stat.isFile()) {
      res.writeHead(404, { "Content-Type": "text/html; charset=utf-8" });
      return res.end("<h1>404</h1><p>Even the bots couldn't find that. <a href=\"/\">Back to the swarm.</a></p>");
    }
    res.writeHead(200, { "Content-Type": MIME[path.extname(filePath)] || "application/octet-stream" });
    fs.createReadStream(filePath).pipe(res);
  });
});

server.listen(PORT, () => {
  console.log(`\n  🤖 $AttentionBot is live → http://localhost:${PORT}`);
  console.log(`     swarm API → http://localhost:${PORT}/api/posts?n=5\n`);
});
