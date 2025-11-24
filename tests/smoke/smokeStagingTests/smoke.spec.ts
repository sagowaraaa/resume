import { test, expect } from '@playwright/test';
import { URL } from '../constants';

test.describe('Smoke: staging environment availability', () => {
  test('staging root is available', async ({ page }) => {
    const response = await page.goto(URL.STAGING_ROOT_URL, {
      waitUntil: 'domcontentloaded',
    });

    if (!response) {
      throw new Error(`No HTTP response for ${URL.STAGING_ROOT_URL}`);
    }

    expect(
      response.ok(),
      `Request to ${URL.STAGING_ROOT_URL} failed with status ${response.status()}`
    ).toBeTruthy();
  });
});
