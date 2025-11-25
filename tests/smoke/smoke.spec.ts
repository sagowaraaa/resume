import { test, expect } from "@playwright/test";
import {
  URL,
  DEMO_TIMEOUT,
  STAGING_TIMEOUT,
  PRODUCTION_TIMEOUT,
} from "./constants";
import {
  openDemoLoginPage,
  loginToDemo,
  openStagingRoot,
  openProductionRoot,
  assertPrimaryTabsAndControlsVisible,
} from "./helpers";

test.describe.configure({ mode: "parallel" });

//
// DEMO
//
test.describe("Smoke: demo environment", () => {
  test("demo login page is available", async ({ page }) => {
    const response = await openDemoLoginPage(page);

    await page.waitForTimeout(DEMO_TIMEOUT);

    expect(
      response,
      `No HTTP response for ${URL.DEMO_LOGIN_URL}`
    ).not.toBeNull();
    expect(
      response!.ok(),
      `Request to ${
        URL.DEMO_LOGIN_URL
      } failed with status ${response!.status()}`
    ).toBeTruthy();

    await expect(page.locator("#password")).toBeVisible();
  });

  test("user can login to demo with password", async ({ page }) => {
    await openDemoLoginPage(page);
    await page.waitForTimeout(DEMO_TIMEOUT);

    await loginToDemo(page);
    await page.waitForTimeout(DEMO_TIMEOUT);

    const currentUrl = page.url();
    expect(
      currentUrl.startsWith("https://demo.otdo.net"),
      `Unexpected URL after login: ${currentUrl}`
    ).toBe(true);
  });

  test("primary service tabs and controls are visible after login", async ({
    page,
  }) => {
    await openDemoLoginPage(page);
    await page.waitForTimeout(DEMO_TIMEOUT);

    await loginToDemo(page);
    await page.waitForTimeout(DEMO_TIMEOUT);

    await assertPrimaryTabsAndControlsVisible(page, DEMO_TIMEOUT);
  });

  test("demo root responds with 2xx on reload after login", async ({
    page,
  }) => {
    await openDemoLoginPage(page);
    await page.waitForTimeout(DEMO_TIMEOUT);

    await loginToDemo(page);
    await page.waitForTimeout(DEMO_TIMEOUT);

    const reloadResponse = await page.reload({
      waitUntil: "domcontentloaded",
    });

    expect(reloadResponse, "No HTTP response on reload").not.toBeNull();
    expect(
      reloadResponse!.url().startsWith("https://demo.otdo.net"),
      `Unexpected URL after reload: ${reloadResponse!.url()}`
    ).toBe(true);
    expect(reloadResponse!.request().method()).toBe("GET");
    expect(
      reloadResponse!.ok(),
      `Reload of ${reloadResponse!.url()} failed with status ${reloadResponse!.status()}`
    ).toBeTruthy();
  });
});

//
// STAGING
//
test.describe("Smoke: staging environment", () => {
  test("staging root page is available", async ({ page }) => {
    const response = await openStagingRoot(page);

    await page.waitForTimeout(STAGING_TIMEOUT);

    expect(
      response,
      `No HTTP response for ${URL.STAGING_ROOT_URL}`
    ).not.toBeNull();
    expect(
      response!.ok(),
      `Request to ${
        URL.STAGING_ROOT_URL
      } failed with status ${response!.status()}`
    ).toBeTruthy();
  });

  test("primary service tabs and controls are visible on staging root", async ({
    page,
  }) => {
    await openStagingRoot(page);
    await page.waitForTimeout(STAGING_TIMEOUT);

    await assertPrimaryTabsAndControlsVisible(page, STAGING_TIMEOUT);
  });

  test("staging root responds with 2xx on reload", async ({ page }) => {
    await openStagingRoot(page);
    await page.waitForTimeout(STAGING_TIMEOUT);

    const reloadResponse = await page.reload({
      waitUntil: "domcontentloaded",
    });

    expect(reloadResponse, "No HTTP response on reload").not.toBeNull();
    expect(
      reloadResponse!.url().startsWith("https://staging.otdo.net"),
      `Unexpected URL after reload: ${reloadResponse!.url()}`
    ).toBe(true);
    expect(reloadResponse!.request().method()).toBe("GET");
    expect(
      reloadResponse!.ok(),
      `Reload of ${reloadResponse!.url()} failed with status ${reloadResponse!.status()}`
    ).toBeTruthy();
  });
});

//
// PROD
//
test.describe("Smoke: production environment", () => {
  test("production root is available", async ({ page }) => {
    const response = await openProductionRoot(page);

    await page.waitForTimeout(PRODUCTION_TIMEOUT);

    expect(
      response,
      `No HTTP response for ${URL.PRODUCTION_ROOT_URL}`
    ).not.toBeNull();
    expect(
      response!.ok(),
      `Request to ${
        URL.PRODUCTION_ROOT_URL
      } failed with status ${response!.status()}`
    ).toBeTruthy();
  });

  // uncomment when will be in prod
  //
  // test('primary service tabs and controls are visible on production root', async ({ page }) => {
  //   await openProductionRoot(page);
  //   await page.waitForTimeout(PRODUCTION_TIMEOUT);
  //
  //   await assertPrimaryTabsAndControlsVisible(page, PRODUCTION_TIMEOUT);
  // });

  test("production root responds with 2xx on reload", async ({ page }) => {
    await openProductionRoot(page);
    await page.waitForTimeout(PRODUCTION_TIMEOUT);

    const reloadResponse = await page.reload({
      waitUntil: "domcontentloaded",
    });

    expect(reloadResponse, "No HTTP response on reload").not.toBeNull();
    expect(
      reloadResponse!.url().startsWith("https://ot.do"),
      `Unexpected URL after reload: ${reloadResponse!.url()}`
    ).toBe(true);
    expect(reloadResponse!.request().method()).toBe("GET");
    expect(
      reloadResponse!.ok(),
      `Reload of ${reloadResponse!.url()} failed with status ${reloadResponse!.status()}`
    ).toBeTruthy();
  });
});
