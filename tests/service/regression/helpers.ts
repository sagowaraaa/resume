import type { Page } from '@playwright/test';
import { expect } from '@playwright/test';

import { openDemoLoginPage, loginToDemo, openStagingRoot } from '../../smoke/helpers';
import { REGRESSION_TEST_IDS, REGRESSION_TIMEOUT } from './constants';

export async function openDemoAndWaitForRouteForm(page: Page) {
  await openDemoLoginPage(page);
  await loginToDemo(page);
  await page.waitForTimeout(REGRESSION_TIMEOUT);

  const fromInput = page.locator(
    `[data-test-id="${REGRESSION_TEST_IDS.DESTINATION_INPUT_FROM}"]`,
  );
  await expect(fromInput).toBeVisible({ timeout: REGRESSION_TIMEOUT });
}

export async function openStagingAndWaitForRouteForm(page: Page) {
  await openStagingRoot(page);
  await page.waitForTimeout(REGRESSION_TIMEOUT);

  const fromInput = page.locator(
    `[data-test-id="${REGRESSION_TEST_IDS.DESTINATION_INPUT_FROM}"]`,
  );
  await expect(fromInput).toBeVisible({ timeout: REGRESSION_TIMEOUT });
}

export async function fillRouteAndScroll(page: Page) {
  const fromInput = page.locator(
    `[data-test-id="${REGRESSION_TEST_IDS.DESTINATION_INPUT_FROM}"]`,
  );
  const toInput = page.locator(
    `[data-test-id="${REGRESSION_TEST_IDS.DESTINATION_INPUT_TO}"]`,
  );

  await expect(fromInput).toBeVisible({ timeout: REGRESSION_TIMEOUT });
  await expect(toInput).toBeVisible({ timeout: REGRESSION_TIMEOUT });

  await fromInput.click();
  await fromInput.fill('Москва');

  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await page.waitForTimeout(300);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(300);

  await expect(fromInput).toHaveValue('Москва', {
    timeout: REGRESSION_TIMEOUT,
  });

  await toInput.click();
  await toInput.fill('Санкт-Петербург');

  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await page.waitForTimeout(300);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(300);

  await expect(toInput).toHaveValue('Санкт-Петербург', {
    timeout: REGRESSION_TIMEOUT,
  });
}
