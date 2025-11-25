import { test, expect, Page } from '@playwright/test';
import { URL, DEMO, TIMEOUT, TEST_IDS } from '../constants';

// openDemoPage
async function openDemoLoginPage(page: Page) {
  return page.goto(URL.DEMO_LOGIN_URL, {
    waitUntil: 'domcontentloaded',
  });
}

async function loginToDemo(page: Page) {
  const passwordInput = page.locator('#password');

  await passwordInput.hover();
  await passwordInput.click();

  // Вводим пароль по символам через клавиатуру
  for (const char of DEMO.PASSWORD) {
    await page.keyboard.type(char);
  }

  const submitButton = page.locator('button[type="submit"]');

  await Promise.all([
    page.waitForLoadState('networkidle'),
    submitButton.click(),
  ]);
}

test.describe.configure({ mode: 'parallel' });

test.describe('Smoke: demo environment', () => {
  test('demo login page is available', async ({ page }) => {
    const response = await openDemoLoginPage(page);

    // Без таймаута тесты могут быть нестабильными даже если загружен DOM
    await page.waitForTimeout(TIMEOUT);

    // Ждём 200
    expect(response, `No HTTP response for ${URL.DEMO_LOGIN_URL}`).not.toBeNull();
    expect(
      response!.ok(),
      `Request to ${URL.DEMO_LOGIN_URL} failed with status ${response!.status()}`
    ).toBeTruthy();

    const passwordInput = page.locator('#password');
    await expect(passwordInput).toBeVisible();
  });

  test('user can login to demo with password', async ({ page }) => {
    await openDemoLoginPage(page);
    await page.waitForTimeout(TIMEOUT);

    await loginToDemo(page);
    await page.waitForTimeout(TIMEOUT);

    const currentUrl = page.url();
    expect(
      currentUrl.startsWith('https://demo.otdo.net'),
      `Unexpected URL after login: ${currentUrl}`
    ).toBe(true);
  });

  test('primary service tabs and controls are visible after login', async ({ page }) => {
    await openDemoLoginPage(page);
    await page.waitForTimeout(TIMEOUT);

    await loginToDemo(page);
    await page.waitForTimeout(TIMEOUT);


    const primaryServiceTabs = page.locator(
      `[data-test-id="${TEST_IDS.PRIMARY_SERVICE_TABS}"]`
    );

    // Как минимум один контейнер с табами должен быть видим
    await expect(
      primaryServiceTabs.first(),
      'Expected at least one primary-service-tabs to become visible after login'
    ).toBeVisible();

    // Проверяем, что все найденные контейнеры с табами видимы
    const tabsCount = await primaryServiceTabs.count();
    for (let i = 0; i < tabsCount; i++) {
      await expect(primaryServiceTabs.nth(i)).toBeVisible();
    }

    // Ниже проверяем наличие основных контролов по data-test-id
    const searchSubmitButton = page
      .locator(`[data-test-id="${TEST_IDS.SEARCH_SUBMIT_BUTTON}"]`)
      .first();
    await expect(searchSubmitButton).toBeVisible();

    const tabLtl = page.locator(`[data-test-id="${TEST_IDS.TAB_LTL}"]`).first();
    await expect(tabLtl).toBeVisible();

    const tabFtl = page.locator(`[data-test-id="${TEST_IDS.TAB_FTL}"]`).first();
    await expect(tabFtl).toBeVisible();

    const tabFcl = page.locator(`[data-test-id="${TEST_IDS.TAB_FCL}"]`).first();
    await expect(tabFcl).toBeVisible();

    const tabAir = page.locator(`[data-test-id="${TEST_IDS.TAB_AIR}"]`).first();
    await expect(tabAir).toBeVisible();

    const tabAiButton = page
      .locator(`[data-test-id="${TEST_IDS.TAB_AI_BUTTON}"]`)
      .first();
    await expect(tabAiButton).toBeVisible();
  });

  test('demo root responds with 2xx on reload after login', async ({ page }) => {
    await openDemoLoginPage(page);
    await page.waitForTimeout(TIMEOUT);

    await loginToDemo(page);
    await page.waitForTimeout(TIMEOUT);

    const reloadResponse = await page.reload({
      waitUntil: 'domcontentloaded',
    });

    // После reload страница на demo должна корректно отвечать
    expect(reloadResponse, 'No HTTP response on reload').not.toBeNull();
    expect(
      reloadResponse!.url().startsWith('https://demo.otdo.net'),
      `Unexpected URL after reload: ${reloadResponse!.url()}`
    ).toBe(true);
    expect(reloadResponse!.request().method()).toBe('GET');
    expect(
      reloadResponse!.ok(),
      `Reload of ${reloadResponse!.url()} failed with status ${reloadResponse!.status()}`
    ).toBeTruthy();
  });
});
