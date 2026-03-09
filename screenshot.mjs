import puppeteer from "puppeteer";
import { mkdir, readdir, writeFile } from "fs/promises";
import { join } from "path";

const url = process.argv[2] || "http://localhost:3000";
const label = process.argv[3] || "";
const dir = "./temporary screenshots";

await mkdir(dir, { recursive: true });

const files = await readdir(dir);
const nums = files
  .map((f) => f.match(/^screenshot-(\d+)/))
  .filter(Boolean)
  .map((m) => parseInt(m[1], 10));
const next = nums.length ? Math.max(...nums) + 1 : 1;
const filename = label
  ? `screenshot-${next}-${label}.png`
  : `screenshot-${next}.png`;

const browser = await puppeteer.launch({ headless: true });
const page = await browser.newPage();
const width = parseInt(process.argv[4]) || 1440;
await page.setViewport({ width, height: 900 });
await page.goto(url, { waitUntil: "networkidle0", timeout: 30000 });
// Wait for CSS animations to complete
await new Promise((r) => setTimeout(r, 2000));
await page.screenshot({ path: join(dir, filename), fullPage: true });
await browser.close();

console.log(`Saved: ${join(dir, filename)}`);
