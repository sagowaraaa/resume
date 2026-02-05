// tests/regression/staging/staging.regression.spec.ts

import { test } from "@playwright/test";
import { STAGING_URL, TEST_IDS } from "./constants";
import {
  authorize,
  closeCookiesIfPresent,
  pickCityByClicks,
  expectSelectedCityVisible,
  openParameters,
  applyParameters,
  fillParams,
} from "./helpers";

test.describe("OT.DO — Regression — Staging", () => {
  test.use({
    viewport: { width: 1920, height: 1080 },
  });

  test.beforeEach(async ({ page }) => {
    await page.goto(STAGING_URL, { waitUntil: "domcontentloaded" });
    await page.waitForTimeout(3000);
    await closeCookiesIfPresent(page);
    await authorize(page);
  });

  test("TC-19 — Москва -> Санкт-Петербург + параметры применены", async ({
    page,
  }) => {
    await test.step("Откуда: Москва (только клики)", async () => {
      await pickCityByClicks(
        page,
        TEST_IDS.FROM_TRIGGER,
        TEST_IDS.MOSCOW_SUGGESTION,
      );
      await expectSelectedCityVisible(page, TEST_IDS.FROM_TRIGGER, "Москва");
    });

    await test.step("Куда: Санкт-Петербург (только клики)", async () => {
      await pickCityByClicks(
        page,
        TEST_IDS.TO_TRIGGER,
        TEST_IDS.SPB_SUGGESTION,
      );
      await expectSelectedCityVisible(
        page,
        TEST_IDS.TO_TRIGGER,
        "Санкт-Петербург",
      );
    });

    await test.step("Параметры: заполнить и применить", async () => {
      const dialog = await openParameters(page);
      await fillParams(dialog);
      await applyParameters(dialog);
    });
  });
});
