import { expect, Page } from "@playwright/test";
import { URL, DEMO, TEST_IDS } from "./constants";

export async function openDemoLoginPage(page: Page) {
  await page.goto(URL.DEMO_LOGIN_URL, {
    waitUntil: "domcontentloaded",
  });

  await page.waitForLoadState("networkidle", { timeout: 10000 }).catch(() => {});

  const passwordInput = page.locator("#password");

  await expect(passwordInput).toBeVisible({ timeout: 10000 });
  await expect(passwordInput).toBeEditable();
}

export async function loginToDemo(page: Page) {
  const passwordInput = page.locator("#password");

  await expect(passwordInput).toBeVisible({ timeout: 10000 });
  await expect(passwordInput).toBeEditable();

  await passwordInput.fill("");
  await passwordInput.fill(DEMO.PASSWORD);

  const submitButton = page.locator('button[type="submit"]').first();

  await expect(submitButton).toBeVisible({ timeout: 10000 });
  await expect(submitButton).toBeEnabled();

  const urlBefore = page.url();

  for (let attempt = 0; attempt < 3; attempt++) {
    await submitButton.click();
    await page.waitForTimeout(700);

    if (page.url() !== urlBefore) {
      break;
    }

    if (attempt === 2) {
      throw new Error("Demo submit button did not trigger navigation");
    }
  }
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
