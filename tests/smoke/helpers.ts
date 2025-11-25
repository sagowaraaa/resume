import { expect, Page } from "@playwright/test";
import { URL, DEMO, TEST_IDS } from "./constants";

export async function openDemoLoginPage(page: Page) {
  return page.goto(URL.DEMO_LOGIN_URL, {
    waitUntil: "domcontentloaded",
  });
}

export async function loginToDemo(page: Page) {
  const passwordInput = page.locator("#password");

  await passwordInput.hover();
  await passwordInput.click();

  for (const char of DEMO.PASSWORD) {
    await page.keyboard.type(char);
  }

  const submitButton = page.locator('button[type="submit"]');

  await Promise.all([page.waitForLoadState("load"), submitButton.click()]);
}

export async function openStagingRoot(page: Page) {
  return page.goto(URL.STAGING_ROOT_URL, {
    waitUntil: "domcontentloaded",
  });
}

export async function openProductionRoot(page: Page) {
  return page.goto(URL.PRODUCTION_ROOT_URL, {
    waitUntil: "domcontentloaded",
  });
}

// Общая UI-проверка для демо/стейджа/прода на наличие важных элементов параметров
export async function assertPrimaryTabsAndControlsVisible(
  page: Page,
  timeoutMs: number
) {
  const primaryTabsSelector = `[data-test-id="${TEST_IDS.PRIMARY_SERVICE_TABS}"]`;
  await page.waitForSelector(primaryTabsSelector, {
    state: "visible",
    timeout: timeoutMs,
  });

  const primaryServiceTabs = page.locator(primaryTabsSelector);

  const tabsCount = await primaryServiceTabs.count();
  expect(
    tabsCount,
    `Expected at least one "${TEST_IDS.PRIMARY_SERVICE_TABS}" container on the page`
  ).toBeGreaterThan(0);

  for (let i = 0; i < tabsCount; i++) {
    await expect(primaryServiceTabs.nth(i)).toBeVisible();
  }

  await expect(
    page.locator(`[data-test-id="${TEST_IDS.SEARCH_SUBMIT_BUTTON}"]`).first()
  ).toBeVisible();

  await expect(
    page.locator(`[data-test-id="${TEST_IDS.TAB_LTL}"]`).first()
  ).toBeVisible();

  await expect(
    page.locator(`[data-test-id="${TEST_IDS.TAB_FTL}"]`).first()
  ).toBeVisible();

  await expect(
    page.locator(`[data-test-id="${TEST_IDS.TAB_FCL}"]`).first()
  ).toBeVisible();

  await expect(
    page.locator(`[data-test-id="${TEST_IDS.TAB_AIR}"]`).first()
  ).toBeVisible();

  await expect(
    page.locator(`[data-test-id="${TEST_IDS.TAB_AI_BUTTON}"]`).first()
  ).toBeVisible();
}
