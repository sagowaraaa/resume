// tests/service/regression/routes/routesStagingTests.spec.ts
// не доделано, рассинхронизировано с production, наполняю по факту парсеров и интегрирую в продакшн тесты

import { test } from "@playwright/test";
import {
  PECOM_FTL_STAGING_ROUTES,
  PECOM_FTL_LOGO_ALT,
} from "./constants";
import {
  openFtlSearchAndReload,
  expectLogoByAltOnPage,
} from "./helpers";

//
// FTL: pecom.ru [ПЭК], вес 20 тонн (staging)
//
test.describe("FTL: pecom.ru [ПЭК], вес 20 тонн (staging)", () => {
  test.describe.configure({ timeout: 180000, mode: "parallel" });

  PECOM_FTL_STAGING_ROUTES.forEach((route) => {
    test(`${route.title}, pecom.ru [ПЭК], вес: 20 тонн`, async ({ page }) => {
      await openFtlSearchAndReload(page, route.url);

      await expectLogoByAltOnPage(page, PECOM_FTL_LOGO_ALT);
    });
  });
});

test.afterEach(async ({ page }, testInfo) => {
  if (testInfo.status === "passed" || testInfo.status === "failed") {
    await page.waitForTimeout(60000);
  }
});
