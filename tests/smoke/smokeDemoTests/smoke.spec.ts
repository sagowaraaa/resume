import { test, expect } from '@playwright/test';
import { URL } from '../constants';


test.describe('Smoke: demo environment availability', () => {
  test('demo-login page is available', async ({ page }) => {
    const response = await page.goto(URL.DEMO_LOGIN_URL, {
      waitUntil: 'domcontentloaded',
    });

    if (!response) {
      throw new Error(`No HTTP response for ${URL.DEMO_LOGIN_URL}`);
    }

    expect(
      response.ok(),
      `Request to ${URL.DEMO_LOGIN_URL} failed with status ${response.status()}`
    ).toBeTruthy();
  });
});
