// WispHosting site server.
// Local / any Node host:  node server.js   (then open http://localhost:3000)
// Vercel: the pages, style.css, script.js and images are served as static files automatically.
const http = require("http");
const fs = require("fs");
const path = require("path");

const PORT = process.env.PORT || 3000;

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".webp": "image/webp",
  ".png": "image/png",
};

// Only these files are ever served.
const PUBLIC = new Set([
  "index.html", "minecraft.html", "vps.html", "questions.html", "policy.html",
  "style.css", "script.js",
  "art-home.webp", "art-minecraft.webp", "art-vps.webp", "favicon.png", "logo.png",
]);

function handler(req, res) {
  if (req.method !== "GET" && req.method !== "HEAD") {
    res.writeHead(405, { Allow: "GET, HEAD" });
    return res.end();
  }

  let name = new URL(req.url, "http://localhost").pathname.replace(/^\/+|\/+$/g, "") || "index";
  if (name.endsWith(".html")) { // /minecraft.html -> /minecraft
    const clean = name === "index.html" ? "" : name.slice(0, -5);
    res.writeHead(301, { Location: "/" + clean });
    return res.end();
  }
  if (!path.extname(name)) name += ".html"; // /minecraft serves minecraft.html

  if (!PUBLIC.has(name)) {
    res.writeHead(302, { Location: "/" }); // unknown paths go home
    return res.end();
  }

  fs.readFile(path.join(__dirname, name), (err, body) => {
    if (err) {
      res.writeHead(500, { "Content-Type": "text/plain; charset=utf-8" });
      return res.end("Something went wrong.");
    }
    const ext = path.extname(name);
    res.writeHead(200, {
      "Content-Type": TYPES[ext],
      "Content-Length": body.length,
      "Cache-Control": ext === ".html" ? "public, max-age=0, must-revalidate" : "public, max-age=86400",
      "X-Content-Type-Options": "nosniff",
      "Referrer-Policy": "strict-origin-when-cross-origin",
    });
    res.end(req.method === "HEAD" ? undefined : body);
  });
}

if (require.main === module) {
  http.createServer(handler).listen(PORT, () => {
    console.log(`WispHosting is running at http://localhost:${PORT}`);
  });
}

module.exports = handler;
