import { test } from '@playwright/test';

const METRIKA_HOST_RE = /(^|\.)mc\.yandex\.(ru|com)$/i;

function extractCounterIdFromMetrikaUrl(rawUrl: string): string | null {
  let u: URL;
  try { u = new URL(rawUrl); } catch { return null; }

  const qp =
    u.searchParams.get('id') ||
    u.searchParams.get('counter_id') ||
    u.searchParams.get('counterId') ||
    u.searchParams.get('counterid');

  if (qp && /^\d+$/.test(qp)) return qp;

  const m = u.pathname.match(/\/watch\/(\d+)(\/|$)/i);
  return m?.[1] ?? null;
}

function fail(url: string, lines: string[]) {
  throw new Error(`Failed URL: ${url}\n` + lines.join('\n'));
}

async function assertMetrikaCounter(page: any, url: string, expectedId: string) {
  const metrikaRequests: string[] = [];
  page.on('request', (req: any) => {
    try {
      const u = new URL(req.url());
      if (METRIKA_HOST_RE.test(u.hostname)) {
        metrikaRequests.push(req.url());
        if (metrikaRequests.length > 20) metrikaRequests.shift();
      }
    } catch {}
  });

  const hitPromise = page.waitForRequest(
    (req: any) => {
      let u: URL;
      try { u = new URL(req.url()); } catch { return false; }
      if (!METRIKA_HOST_RE.test(u.hostname)) return false;
      return extractCounterIdFromMetrikaUrl(req.url()) === expectedId;
    },
    { timeout: 25000 }
  );

  await page.goto(url, { waitUntil: 'domcontentloaded' });

  let hitUrl: string;
  try {
    hitUrl = (await hitPromise).url();
  } catch {
    const tail = metrikaRequests.length
      ? metrikaRequests.map((x) => `- ${x}`).join('\n')
      : '(no requests to mc.yandex.* captured)';
    fail(url, [
      `Metrika hit was not detected.`,
      `Expected counterId: ${expectedId}`,
      `Captured metrika requests:`,
      tail,
    ]);
    return;
  }

  const parsed = extractCounterIdFromMetrikaUrl(hitUrl);
  if (!parsed) {
    fail(url, [
      `Metrika hit detected, but counterId could not be parsed.`,
      `Expected counterId: ${expectedId}`,
      `Hit: ${hitUrl}`,
    ]);
    return;
  }

  if (parsed !== expectedId) {
    fail(url, [
      `Wrong Metrika counterId.`,
      `Expected: ${expectedId}`,
      `Received: ${parsed}`,
      `Hit: ${hitUrl}`,
    ]);
  }
}

// Ключ: URL прямо в имени теста, чтобы summary его показывал
test(`Metrika: Failed URL: https://ot.do/ (expected 101529705)`, async ({ page }) => {
  await assertMetrikaCounter(page, 'https://ot.do/', '101529705');
});

test(`Metrika: Failed URL: https://bidzaar.ot.do/ (expected 105963366)`, async ({ page }) => {
  await assertMetrikaCounter(page, 'https://bidzaar.ot.do/', '105963366');
});