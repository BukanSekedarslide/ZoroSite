const fs = require("node:fs");
const http = require("node:http");
const path = require("node:path");

const ROOT = __dirname;

function loadEnvironmentFile() {
  const envPath = path.join(ROOT, ".env");
  if (!fs.existsSync(envPath)) return;
  for (const line of fs.readFileSync(envPath, "utf8").split(/\r?\n/)) {
    const match = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*?)\s*$/);
    if (!match || Object.hasOwn(process.env, match[1])) continue;
    process.env[match[1]] = match[2].replace(/^(['"])(.*)\1$/, "$2");
  }
}

loadEnvironmentFile();

const PORT = Number(process.env.PORT || 3000);
const TRAKTEER_INPUT = process.env.TRAKTEER_URL || "https://trakteer.id/roronoa_yan";

function validateTrakteerUrl(value) {
  try {
    const url = new URL(value);
    const validHost = url.hostname === "trakteer.id" || url.hostname === "www.trakteer.id";
    const validPath = /^\/[A-Za-z0-9._-]+\/?$/.test(url.pathname);
    if (url.protocol === "https:" && validHost && validPath && !url.search && !url.hash) {
      return url.toString();
    }
  } catch {
    return null;
  }
  return null;
}

const TRAKTEER_URL = validateTrakteerUrl(TRAKTEER_INPUT);

function sendJson(response, status, data) {
  response.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff",
  });
  response.end(JSON.stringify(data));
}

function sendText(response, status, text, contentType = "text/plain; charset=utf-8") {
  response.writeHead(status, {
    "Content-Type": contentType,
    "X-Content-Type-Options": "nosniff",
  });
  response.end(text);
}

async function handleRequest(request, response) {
  const url = new URL(request.url, "http://localhost");

  if (request.method === "GET" && url.pathname === "/api/config") {
    return sendJson(response, 200, { trakteerUrl: TRAKTEER_URL });
  }

  if (request.method !== "GET" && request.method !== "HEAD") {
    return sendJson(response, 405, { error: "Metode tidak didukung." });
  }
  if (url.pathname.startsWith("/api/")) {
    return sendJson(response, 404, { error: "Endpoint tidak ditemukan." });
  }

  const requestedFile = url.pathname === "/" ? "index.html" : url.pathname.slice(1);
  const allowedFiles = new Set(["index.html", "styles.css", "script.js"]);
  if (!allowedFiles.has(requestedFile)) return sendText(response, 404, "Not found");

  const filePath = path.join(ROOT, requestedFile);
  const contentTypes = {
    "index.html": "text/html; charset=utf-8",
    "styles.css": "text/css; charset=utf-8",
    "script.js": "text/javascript; charset=utf-8",
  };
  try {
    const contents = await fs.promises.readFile(filePath);
    response.writeHead(200, {
      "Content-Type": contentTypes[requestedFile],
      "X-Content-Type-Options": "nosniff",
    });
    response.end(request.method === "HEAD" ? undefined : contents);
  } catch (error) {
    console.error("Gagal membaca file website:", error);
    sendText(response, 500, "Internal server error");
  }
}

if (!Number.isInteger(PORT) || PORT < 1 || PORT > 65535) {
  throw new Error("PORT harus berupa angka antara 1 dan 65535.");
}

http.createServer((request, response) => {
  handleRequest(request, response).catch((error) => {
    if (response.headersSent) {
      response.destroy(error);
      return;
    }
    console.error("Kesalahan server:", error);
    sendJson(response, 500, { error: "Terjadi kesalahan server." });
  });
}).listen(PORT, () => {
  console.log(`ZoroSite berjalan di http://localhost:${PORT}`);
  if (!TRAKTEER_URL) {
    console.warn("TRAKTEER_URL tidak valid; halaman akan memakai tautan profil default.");
  }
});
