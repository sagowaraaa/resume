import { test, expect } from '@playwright/test';
import { URL} from '../constants';

test.describe('Smoke: production environment availability', () => {
  test('production root is available', async ({ page }) => {
    const response = await page.goto(URL.PRODUCTION_ROOT_URL, {
      waitUntil: 'domcontentloaded',
    });

    if (!response) {
      throw new Error(`No HTTP response for ${URL.PRODUCTION_ROOT_URL}`);
    }

    expect(
      response.ok(),
      `Request to ${URL.PRODUCTION_ROOT_URL} failed with status ${response.status()}`
    ).toBeTruthy();
  });
});
