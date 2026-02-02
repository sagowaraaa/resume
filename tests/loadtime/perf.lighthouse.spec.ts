import { test, chromium, type Page } from '@playwright/test';
import lighthouse, { type RunnerResult } from 'lighthouse';
import fs from 'node:fs/promises';
import path from 'node:path';
import net from 'node:net';

type Mode = 'cold' | 'warm';

type Target = { url: string; label: string };

type NavMetrics = {
  ttfb_ms: number;
  dns_ms: number;
  tcp_ms: number;
  tls_ms: number;
  download_ms: number;
  domContentLoaded_ms: number;
  load_ms: number;
  transferSize: number;
  encodedBodySize: number;
  decodedBodySize: number;
  nextHopProtocol: string;
};

type LighthouseMetrics = {
  performanceScore_0_100: number;
  fcp_ms?: number;
  lcp_ms?: number;
  cls?: number;
  tbt_ms?: number;
  speedIndex_ms?: number;
  lighthouse_serverResponseTime_ms?: number;
};

type ModeRun = {
  finalUrl?: string;
  nav?: NavMetrics;
  lighthouse?: LighthouseMetrics;
  error?: string;
};

type ModeAgg = {
  totalRuns: number;
  okRuns: number;
  errorRuns: number;
  median: {
    nav?: Partial<NavMetrics>;
    lighthouse?: Partial<LighthouseMetrics>;
  };
  runs: ModeRun[];
};

type UrlResult = {
  label: string;
  inputUrl: string;
  cold: ModeAgg;
  warm: ModeAgg;
};

type RunPayload = {
  ts: string;
  urlFile: string;
  runsPerMode: number;
  results: UrlResult[];
};

const VIEWPORT = { width: 1920, height: 1080 };

const LH_DESKTOP_CONFIG = {
  extends: 'lighthouse:default',
  settings: {
    formFactor: 'desktop',
    screenEmulation: {
      mobile: false,
      width: VIEWPORT.width,
      height: VIEWPORT.height,
      deviceScaleFactor: 1,
      disabled: false,
    },
  },
};

const CONFIG = {
  urlFile: path.resolve(process.cwd(), 'tests', 'loadtime', 'urls.txt'),
  outRoot: path.resolve(process.cwd(), 'perf-results'),
  runsPerMode: Number(process.env.RUNS ?? 5),
  gotoTimeoutMs: Number(process.env.GOTO_TIMEOUT_MS ?? 60_000),
  lighthouseTimeoutMs: Number(process.env.LH_TIMEOUT_MS ?? 120_000),
  maxUrls: Number(process.env.MAX_URLS ?? 10_000),
  saveLighthouseReports: (process.env.SAVE_LH ?? 'none') as 'none' | 'all',
  headless: (process.env.HEADLESS ?? 'true') !== 'false',
};

const NAV_NUM_KEYS: Array<keyof NavMetrics> = [
  'ttfb_ms',
  'dns_ms',
  'tcp_ms',
  'tls_ms',
  'download_ms',
  'domContentLoaded_ms',
  'load_ms',
  'transferSize',
  'encodedBodySize',
  'decodedBodySize',
];

const LH_NUM_KEYS: Array<keyof LighthouseMetrics> = [
  'performanceScore_0_100',
  'fcp_ms',
  'lcp_ms',
  'cls',
  'tbt_ms',
  'speedIndex_ms',
  'lighthouse_serverResponseTime_ms',
];

function slugify(s: string) {
  return s
    .toLowerCase()
    .replace(/^https?:\/\//, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
    .slice(0, 80);
}

async function ensureDir(dir: string) {
  await fs.mkdir(dir, { recursive: true });
}

async function getFreePort(): Promise<number> {
  return await new Promise((resolve, reject) => {
    const server = net.createServer();
    server.on('error', reject);
    server.listen(0, () => {
      const addr = server.address();
      if (addr && typeof addr === 'object') {
        const p = addr.port;
        server.close(() => resolve(p));
      } else {
        server.close(() => reject(new Error('Не удалось получить свободный порт')));
      }
    });
  });
}

async function loadTargets(filePath: string): Promise<Target[]> {
  try {
    const raw = await fs.readFile(filePath, 'utf8');
    const lines = raw.split(/\r?\n/).map(l => l.trim());

    const items: Target[] = [];
    for (const line of lines) {
      if (!line || line.startsWith('#')) continue;
      const [url, labelMaybe] = line.split(/\s+/);
      if (!url) continue;
      items.push({ url, label: labelMaybe ?? slugify(url) });
      if (items.length >= CONFIG.maxUrls) break;
    }

    return items.length ? items : [{ url: 'https://ot.do/', label: 'ot-do' }];
  } catch {
    return [{ url: 'https://ot.do/', label: 'ot-do' }];
  }
}

async function clearForCold(page: Page, url: string) {
  const origin = new URL(url).origin;
  const cdp = await page.context().newCDPSession(page);

  await cdp.send('Network.enable');
  await cdp.send('Network.clearBrowserCache');
  await cdp.send('Network.clearBrowserCookies');
  await cdp.send('Storage.clearDataForOrigin', { origin, storageTypes: 'all' });

  await cdp.detach();
}

async function collectNavMetrics(page: Page): Promise<NavMetrics> {
  const nav = await page.evaluate(() => {
    const e = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined;
    if (!e) return null;

    const tls =
      e.secureConnectionStart && e.secureConnectionStart > 0
        ? e.connectEnd - e.secureConnectionStart
        : 0;

    return {
      ttfb_ms: e.responseStart - e.requestStart,
      dns_ms: e.domainLookupEnd - e.domainLookupStart,
      tcp_ms: e.connectEnd - e.connectStart,
      tls_ms: tls,
      download_ms: e.responseEnd - e.responseStart,
      domContentLoaded_ms: e.domContentLoadedEventEnd - e.startTime,
      load_ms: e.loadEventEnd - e.startTime,
      transferSize: e.transferSize,
      encodedBodySize: e.encodedBodySize,
      decodedBodySize: e.decodedBodySize,
      nextHopProtocol: e.nextHopProtocol,
    };
  });

  if (!nav) throw new Error('Navigation Timing недоступен (нет navigation entry)');
  return nav;
}

async function withTimeout<T>(p: Promise<T>, ms: number, label: string): Promise<T> {
  let t: NodeJS.Timeout | undefined;
  const timeout = new Promise<never>((_, reject) => {
    t = setTimeout(() => reject(new Error(`${label}: timeout ${ms}ms`)), ms);
  });
  try {
    return await Promise.race([p, timeout]);
  } finally {
    if (t) clearTimeout(t);
  }
}

async function runLighthouse(finalUrl: string, port: number, mode: Mode) {
  const runner = await withTimeout<RunnerResult>(
    lighthouse(
      finalUrl,
      {
        port,
        logLevel: 'error',
        onlyCategories: ['performance'],
        disableStorageReset: mode === 'warm',
        output: ['json', 'html'],
      },
      LH_DESKTOP_CONFIG as any
    ) as Promise<RunnerResult>,
    CONFIG.lighthouseTimeoutMs,
    `Lighthouse(${mode})`
  );

  const lhr = runner.lhr;
  const a = lhr.audits;

  const metrics: LighthouseMetrics = {
    performanceScore_0_100: Math.round(((lhr.categories.performance?.score ?? 0) * 100)),
    fcp_ms: a['first-contentful-paint']?.numericValue,
    lcp_ms: a['largest-contentful-paint']?.numericValue,
    cls: a['cumulative-layout-shift']?.numericValue,
    tbt_ms: a['total-blocking-time']?.numericValue,
    speedIndex_ms: a['speed-index']?.numericValue,
    lighthouse_serverResponseTime_ms: a['server-response-time']?.numericValue,
  };

  const report = runner.report as unknown as string | string[];
  const reports = { json: '', html: '' };

  const arr = Array.isArray(report) ? report : [String(report)];
  for (const r of arr) {
    const s = String(r);
    if (!reports.json && s.trim().startsWith('{')) reports.json = s;
    if (!reports.html && (s.includes('<!doctype') || s.includes('<html'))) reports.html = s;
  }

  return { metrics, reports };
}

function median(values: number[]): number | null {
  const v = values.filter(x => Number.isFinite(x)).sort((a, b) => a - b);
  if (!v.length) return null;
  const mid = Math.floor(v.length / 2);
  return v.length % 2 ? v[mid] : (v[mid - 1] + v[mid]) / 2;
}

function medianFromRuns<T extends Record<string, any>>(
  runs: ModeRun[],
  getter: (r: ModeRun) => T | undefined,
  keys: Array<keyof T>
): Partial<T> {
  const out: Partial<T> = {};
  for (const k of keys) {
    const nums: number[] = [];
    for (const r of runs) {
      const obj = getter(r);
      const val = obj?.[k];
      if (typeof val === 'number' && Number.isFinite(val)) nums.push(val);
    }
    const m = median(nums);
    if (m !== null) (out as any)[k] = m;
  }
  return out;
}

async function runColdOnce(page: Page, port: number, target: Target, lhDir: string): Promise<ModeRun> {
  const res: ModeRun = {};
  try {
    await clearForCold(page, target.url);

    await withTimeout(
      page.goto(target.url, { waitUntil: 'load', timeout: CONFIG.gotoTimeoutMs }),
      CONFIG.gotoTimeoutMs + 5_000,
      'goto(cold)'
    );

    res.finalUrl = page.url();
    res.nav = await collectNavMetrics(page);

    const lh = await runLighthouse(res.finalUrl, port, 'cold');
    res.lighthouse = lh.metrics;

    if (CONFIG.saveLighthouseReports === 'all') {
      const base = slugify(target.label);
      const stamp = Date.now();
      await fs.writeFile(path.join(lhDir, `${base}-cold-${stamp}.html`), lh.reports.html ?? '', 'utf8');
      await fs.writeFile(path.join(lhDir, `${base}-cold-${stamp}.json`), lh.reports.json ?? '', 'utf8');
    }
  } catch (e: any) {
    res.error = String(e?.message ?? e);
  }
  return res;
}

async function runWarmOnce(page: Page, port: number, target: Target, lhDir: string): Promise<ModeRun> {
  const res: ModeRun = {};
  try {
    await withTimeout(
      page.goto(target.url, { waitUntil: 'load', timeout: CONFIG.gotoTimeoutMs }),
      CONFIG.gotoTimeoutMs + 5_000,
      'goto(warm)'
    );
    await withTimeout(
      page.reload({ waitUntil: 'load', timeout: CONFIG.gotoTimeoutMs }),
      CONFIG.gotoTimeoutMs + 5_000,
      'reload(warm)'
    );

    res.finalUrl = page.url();
    res.nav = await collectNavMetrics(page);

    const lh = await runLighthouse(res.finalUrl, port, 'warm');
    res.lighthouse = lh.metrics;

    if (CONFIG.saveLighthouseReports === 'all') {
      const base = slugify(target.label);
      const stamp = Date.now();
      await fs.writeFile(path.join(lhDir, `${base}-warm-${stamp}.html`), lh.reports.html ?? '', 'utf8');
      await fs.writeFile(path.join(lhDir, `${base}-warm-${stamp}.json`), lh.reports.json ?? '', 'utf8');
    }
  } catch (e: any) {
    res.error = String(e?.message ?? e);
  }
  return res;
}

async function runMode(
  mode: Mode,
  page: Page,
  port: number,
  target: Target,
  runs: number,
  lhDir: string
): Promise<ModeAgg> {
  const arr: ModeRun[] = [];
  for (let i = 0; i < runs; i++) {
    const one = mode === 'cold'
      ? await runColdOnce(page, port, target, lhDir)
      : await runWarmOnce(page, port, target, lhDir);
    arr.push(one);
  }

  const okRuns = arr.filter(r => !r.error).length;
  const errorRuns = arr.length - okRuns;

  return {
    totalRuns: arr.length,
    okRuns,
    errorRuns,
    median: {
      nav: medianFromRuns<NavMetrics>(arr, r => r.nav, NAV_NUM_KEYS),
      lighthouse: medianFromRuns<LighthouseMetrics>(arr, r => r.lighthouse, LH_NUM_KEYS),
    },
    runs: arr,
  };
}

function csvEscape(v: any) {
  const s = v === null || v === undefined ? '' : String(v);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

function buildHtmlReport(payload: RunPayload) {
  const rows: string[] = [];

  for (const r of payload.results) {
    for (const mode of ['cold', 'warm'] as Mode[]) {
      const agg = r[mode];
      const nav = agg.median.nav ?? {};
      const lh = agg.median.lighthouse ?? {};

      rows.push(`
        <tr>
          <td>${mode}</td>
          <td>${r.label}</td>
          <td><a href="${r.inputUrl}" target="_blank" rel="noreferrer">${r.inputUrl}</a></td>
          <td>${agg.okRuns}/${agg.totalRuns}</td>
          <td>${lh.performanceScore_0_100 ?? ''}</td>
          <td>${lh.lcp_ms ? Math.round(lh.lcp_ms) : ''}</td>
          <td>${lh.cls ?? ''}</td>
          <td>${lh.tbt_ms ? Math.round(lh.tbt_ms) : ''}</td>
          <td>${lh.speedIndex_ms ? Math.round(lh.speedIndex_ms) : ''}</td>
          <td>${nav.ttfb_ms ? Math.round(nav.ttfb_ms) : ''}</td>
          <td>${nav.load_ms ? Math.round(nav.load_ms) : ''}</td>
        </tr>
      `);
    }
  }

  return `<!doctype html>
<html lang="ru">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Performance report</title>
  <style>
    body { font-family: system-ui, -apple-system, Segoe UI, Roboto, Arial, sans-serif; margin: 24px; }
    table { border-collapse: collapse; width: 100%; }
    th, td { border: 1px solid #ddd; padding: 8px; font-size: 13px; vertical-align: top; }
    th { background: #f5f5f5; text-align: left; position: sticky; top: 0; }
    tr:nth-child(even) td { background: #fafafa; }
    code { background: #f3f3f3; padding: 2px 4px; border-radius: 4px; }
  </style>
</head>
<body>
  <h1>Performance report (median) — Desktop 1920×1080</h1>
  <div>Timestamp: <code>${payload.ts}</code></div>
  <div>URL file: <code>${payload.urlFile}</code></div>
  <div>Runs per mode: <code>${payload.runsPerMode}</code></div>
  <br/>
  <table>
    <thead>
      <tr>
        <th>Mode</th>
        <th>Label</th>
        <th>URL</th>
        <th>OK/Total</th>
        <th>LH score (median)</th>
        <th>LCP ms (median)</th>
        <th>CLS (median)</th>
        <th>TBT ms (median)</th>
        <th>SpeedIndex ms (median)</th>
        <th>TTFB ms (median)</th>
        <th>Load ms (median)</th>
      </tr>
    </thead>
    <tbody>${rows.join('\n')}</tbody>
  </table>
</body>
</html>`;
}

test.describe.configure({ mode: 'serial' });

test('perf: 5 runs x (cold+warm), median per URL (desktop 1920x1080)', async ({}, testInfo) => {
  test.setTimeout(0);

  const targets = await loadTargets(CONFIG.urlFile);
  const port = await getFreePort();

  const runId = new Date().toISOString().replace(/[:.]/g, '-');
  const outDir = path.join(CONFIG.outRoot, runId);
  const lhDir = path.join(outDir, 'lighthouse');

  await ensureDir(outDir);
  await ensureDir(lhDir);

  const userDataDir = path.join(outDir, 'chrome-profile');

  const context = await chromium.launchPersistentContext(userDataDir, {
    headless: CONFIG.headless,
    viewport: VIEWPORT,
    deviceScaleFactor: 1,
    isMobile: false,
    hasTouch: false,
    args: [
      `--remote-debugging-port=${port}`,
      `--window-size=${VIEWPORT.width},${VIEWPORT.height}`,
      '--no-first-run',
      '--no-default-browser-check',
    ],
  });

  const page = await context.newPage();

  const results: UrlResult[] = [];

  for (const t of targets) {
    const cold = await runMode('cold', page, port, t, CONFIG.runsPerMode, lhDir);
    const warm = await runMode('warm', page, port, t, CONFIG.runsPerMode, lhDir);

    results.push({
      label: t.label,
      inputUrl: t.url,
      cold,
      warm,
    });

    const c = cold.median;
    const w = warm.median;
    console.log(
      `${t.url} ${t.label} [cold:${cold.totalRuns}] [warm:${warm.totalRuns}] ` +
      `[median: score ${c.lighthouse?.performanceScore_0_100 ?? '-'} / ${w.lighthouse?.performanceScore_0_100 ?? '-'}; ` +
      `LCP ${c.lighthouse?.lcp_ms ? Math.round(c.lighthouse.lcp_ms) : '-'} / ${w.lighthouse?.lcp_ms ? Math.round(w.lighthouse.lcp_ms) : '-'}; ` +
      `CLS ${c.lighthouse?.cls ?? '-'} / ${w.lighthouse?.cls ?? '-'}; ` +
      `TTFB ${c.nav?.ttfb_ms ? Math.round(c.nav.ttfb_ms) : '-'} / ${w.nav?.ttfb_ms ? Math.round(w.nav.ttfb_ms) : '-'}]`
    );
  }

  const payload: RunPayload = {
    ts: new Date().toISOString(),
    urlFile: CONFIG.urlFile,
    runsPerMode: CONFIG.runsPerMode,
    results,
  };

  const jsonPath = path.join(outDir, 'result.json');
  await fs.writeFile(jsonPath, JSON.stringify(payload, null, 2), 'utf8');

  const csvHeader = [
    'timestamp','label','url','mode','okRuns','totalRuns',
    'median_lh_score','median_fcp_ms','median_lcp_ms','median_cls','median_tbt_ms','median_speedIndex_ms','median_lh_serverResponse_ms',
    'median_ttfb_ms','median_load_ms',
  ];
  const csvLines: string[] = [csvHeader.join(',')];

  for (const r of results) {
    for (const mode of ['cold','warm'] as Mode[]) {
      const agg = r[mode];
      const nav = agg.median.nav ?? {};
      const lh = agg.median.lighthouse ?? {};
      const row = [
        payload.ts, r.label, r.inputUrl, mode, agg.okRuns, agg.totalRuns,
        lh.performanceScore_0_100 ?? '', lh.fcp_ms ?? '', lh.lcp_ms ?? '', lh.cls ?? '',
        lh.tbt_ms ?? '', lh.speedIndex_ms ?? '', lh.lighthouse_serverResponseTime_ms ?? '',
        nav.ttfb_ms ?? '', nav.load_ms ?? '',
      ].map(csvEscape);
      csvLines.push(row.join(','));
    }
  }

  const csvPath = path.join(outDir, 'summary.csv');
  await fs.writeFile(csvPath, csvLines.join('\n'), 'utf8');

  const htmlPath = path.join(outDir, 'report.html');
  await fs.writeFile(htmlPath, buildHtmlReport(payload), 'utf8');

  await testInfo.attach('perf-report.html', { path: htmlPath, contentType: 'text/html' });
  await testInfo.attach('perf-summary.csv', { path: csvPath, contentType: 'text/csv' });
  await testInfo.attach('perf-result.json', { path: jsonPath, contentType: 'application/json' });

  console.log(`\nОтчёты: ${outDir}`);
  console.log(`- report.html (median)`);
  console.log(`- summary.csv (median)`);
  console.log(`- result.json (raw + median)`);
  console.log(`- lighthouse/ (${CONFIG.saveLighthouseReports === 'all' ? 'есть' : 'выключено'})\n`);

  await context.close();
});


// run 
// cd C:\Users\Azat\ot.do\otdo-web-e2e

// docker run --rm --shm-size=1g `
//   -v "$($PWD.Path):/work" -w /work `
//   sitespeedio/sitespeed.io:39.4.2-plus1 `
//   tests/loadtime/urls.txt -n 1 `
//   --plugins.remove "@sitespeed.io/plugin-gpsi" `
//   --browsertime.viewPort "1920x1080" `
//   --outputFolder sitespeed-desktop


// $latest = Get-ChildItem .\sitespeed-desktop -Directory | Sort-Object LastWriteTime -Descending | Select-Object -First 1
// start "$($latest.FullName)\index.html"
