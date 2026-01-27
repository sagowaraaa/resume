// // tests/regression/production/production.regression.spec.ts

// import { test } from "@playwright/test";
// import { BASE_URL, TEST_IDS } from "./constants";
// import {
//   closeCookiesIfPresent,
//   pickCityByClicks,
//   expectSelectedCityVisible,
//   openParameters,
//   applyParameters,
// } from "./helpers";

// test.describe("OT.DO — Regression — Production", () => {
//   test.beforeEach(async ({ page }) => {
//     await page.goto(BASE_URL, { waitUntil: "domcontentloaded" });
//     await page.waitForTimeout(3000)
//     await closeCookiesIfPresent(page);
//   });

//   test("TC-19 — Москва -> Санкт-Петербург + параметры применены", async ({ page }) => {
//     await test.step("Откуда: Москва (только клики)", async () => {
//       await pickCityByClicks(page, TEST_IDS.FROM_TRIGGER, TEST_IDS.MOSCOW_SUGGESTION);
//       await expectSelectedCityVisible(page, TEST_IDS.FROM_TRIGGER, "Москва");
//     });

//     await test.step("Куда: Санкт-Петербург (только клики)", async () => {
//       await pickCityByClicks(page, TEST_IDS.TO_TRIGGER, TEST_IDS.SPB_SUGGESTION);
//       await expectSelectedCityVisible(page, TEST_IDS.TO_TRIGGER, "Санкт-Петербург");
//     });

//     await test.step("Параметры: открыть и применить", async () => {
//       const dialog = await openParameters(page, TEST_IDS.PARAMETERS_TRIGGER);
//       await applyParameters(dialog);
//     });
//   });
// });
