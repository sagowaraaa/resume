// tests/common/env.ts
import type { Page } from '@playwright/test';
import { URL } from '../smoke/constants';

/**
 * Открыть корень стейджинга и дать странице "ожить".
 */
export async function openStagingRoot(page: Page) {
  await page.goto(URL.STAGING_ROOT_URL, {
    waitUntil: 'domcontentloaded',
  });

  // небольшой буфер после загрузки
  await page.waitForTimeout(1000);
}

/**
 * Открыть корень прода и дать странице "ожить".
 */
export async function openProductionRoot(page: Page) {
  await page.goto(URL.PRODUCTION_ROOT_URL, {
    waitUntil: 'domcontentloaded',
  });

  // небольшой буфер после загрузки
  await page.waitForTimeout(1000);
}
