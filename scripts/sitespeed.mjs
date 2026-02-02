// scripts/sitespeed.mjs
import { spawnSync } from "node:child_process";
import path from "node:path";
import fs from "node:fs";

function die(msg) {
  console.error(`\n[sitespeed] ${msg}\n`);
  process.exit(1);
}

function run(cmd, args) {
  console.log(`\n> ${cmd} ${args.join(" ")}\n`);
  const r = spawnSync(cmd, args, { stdio: "inherit", shell: false });
  if (r.status !== 0) process.exit(r.status ?? 1);
}

const [mode, cacheMode] = process.argv.slice(2); // desktop|mobile  cold|warm
if (!mode || !cacheMode) {
  die("Usage: node scripts/sitespeed.mjs <desktop|mobile> <cold|warm>");
}
if (!["desktop", "mobile"].includes(mode)) die("mode must be desktop or mobile");
if (!["cold", "warm"].includes(cacheMode)) die("cacheMode must be cold or warm");

// Настройки (можно переопределять ENV)
const IMAGE = process.env.SS_IMAGE || "sitespeedio/sitespeed.io:39.4.2-plus1";
const URLS = process.env.SS_URLS || "tests/loadtime/urls.txt";
const OUT_ROOT = process.env.SS_OUT || "sitespeed-reports";
const RUNS = process.env.SS_RUNS || "1";
const PREURL = process.env.SS_PREURL || "https://staging.otdo.net/";
const VIEWPORT = process.env.SS_VIEWPORT || "1920x1080";
const LH_DESKTOP = process.env.SS_LH_DESKTOP || "tests/loadtime/lighthouse.desktop.js";
const DISABLE_GPSI = (process.env.SS_DISABLE_GPSI ?? "1") === "1";
const CHROME_ARGS = process.env.SS_CHROME_ARGS || ""; // например: "ignore-certificate-errors"
const PULL = (process.env.SS_PULL ?? "0") === "1"; // если хочешь pull перед запуском

// Проверки файлов
if (!fs.existsSync(URLS)) die(`URLs file not found: ${URLS}`);
if (mode === "desktop" && !fs.existsSync(LH_DESKTOP)) die(`Lighthouse config not found: ${LH_DESKTOP}`);

// docker volume mount (абсолютный путь проекта)
const cwdAbs = process.cwd();
const outFolder = path.posix.join(
  OUT_ROOT.replaceAll("\\", "/"),
  `${mode}-${cacheMode}`
);

// Опционально pull
if (PULL) run("docker", ["pull", IMAGE]);

const args = [
  "run",
  "--rm",
  "--shm-size=1g",
  "-v",
  `${cwdAbs}:/work`,
  "-w",
  "/work",
  IMAGE,
];

// warm cache: прогреваем
if (cacheMode === "warm") {
  args.push("--preURL", PREURL);
}

// targets + runs
args.push(URLS, "-n", RUNS);

// mobile / desktop-specific
if (mode === "mobile") {
  args.push("--mobile");
} else {
  args.push("--browsertime.viewPort", VIEWPORT);
  // фиксируем desktop lighthouse конфигом
  args.push("--lighthouse.config", LH_DESKTOP);
}

// отключаем gpsi (часто ломается на staging)
if (DISABLE_GPSI) {
  args.push("--plugins.remove", "@sitespeed.io/plugin-gpsi");
}

// дополнительные аргументы Chrome (если надо)
if (CHROME_ARGS.trim()) {
  args.push("--browsertime.chrome.args", CHROME_ARGS.trim());
}

// output
args.push("--outputFolder", outFolder);

run("docker", args);

console.log(`\n[sitespeed] Done. Reports in: ${path.join(cwdAbs, OUT_ROOT, `${mode}-${cacheMode}`)}\n`);
console.log(`[sitespeed] Tip: open latest index.html like:`);
console.log(`  (PowerShell)  Get-ChildItem .\\${OUT_ROOT}\\${mode}-${cacheMode} -Recurse -Filter index.html | Sort-Object LastWriteTime -Desc | Select -First 1 | % { start $_.FullName }\n`);
