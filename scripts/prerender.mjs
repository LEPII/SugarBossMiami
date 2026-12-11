import http from "node:http";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROUTES = ["/", "/menu", "/gallery", "/faq", "/contact"];
const BUILD_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../build");
const PORT = 45678;

const MIME = {
  ".html": "text/html",
  ".js": "text/javascript",
  ".css": "text/css",
  ".json": "application/json",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
};

const main = async () => {

  const template = await fs.readFile(path.join(BUILD_DIR, "index.html"), "utf8");
  const server = http.createServer(async (req, res) => {
    const urlPath = decodeURIComponent(new URL(req.url, "http://x").pathname);
    const filePath = path.join(BUILD_DIR, urlPath);
    if (filePath.startsWith(BUILD_DIR) && path.extname(filePath)) {
      try {
        const body = await fs.readFile(filePath);
        res.writeHead(200, { "Content-Type": MIME[path.extname(filePath)] || "application/octet-stream" });
        return res.end(body);
      } catch {
      }
    }
    res.writeHead(200, { "Content-Type": "text/html" });
    res.end(template);
  });
  await new Promise((resolve) => server.listen(PORT, resolve));

  const { default: puppeteer } = await import("puppeteer");
  const browser = await puppeteer.launch({
    headless: true,
    args: ["--no-sandbox", "--disable-setuid-sandbox"],
  });

  try {
    for (const route of ROUTES) {
      const page = await browser.newPage();
      await page.setViewport({ width: 1280, height: 800 });
      await page.goto(`http://localhost:${PORT}${route}`, { waitUntil: "networkidle0" });
      await page.waitForFunction(() => document.title.includes("|"), { timeout: 10000 });
      const html = "<!doctype html>\n" + (await page.evaluate(() => document.documentElement.outerHTML));
      const outFile = route === "/" ? "index.html" : `${route.slice(1)}.html`;
      await fs.writeFile(path.join(BUILD_DIR, outFile), html);
      console.log(`  prerendered ${route.padEnd(10)} -> build/${outFile}  (${await page.title()})`);
      await page.close();
    }
  } finally {
    await browser.close();
    server.close();
  }
};

console.log("Prerendering pages for SEO...");
main().catch((err) => {
  console.warn("\n⚠️  PRERENDER FAILED — deploying without prerendered pages.\n", err);
  process.exit(0);
});
