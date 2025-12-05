// tests/admin/stagingAdmin.spec.ts

import { test } from "@playwright/test";
import type { BrowserContext, Page } from "@playwright/test";
import {
  openStagingAdminLoginPage,
  loginAsDemotrans,
  openLtlDiscounts,
  openFtlDiscounts,
  openAirDiscounts,
  setBaseDiscount,
  expectBaseDiscountValues,
  openLtlCommission,
  openFtlCommission,
  openAirCommission,
  setCommission,
  expectCommissionValue,
} from "./helpers";

test.describe("Admin: staging", () => {
  let adminContext: BrowserContext;
  let adminPage: Page;

  test.beforeAll(async ({ browser }) => {
    adminContext = await browser.newContext();
    adminPage = await adminContext.newPage();

    await openStagingAdminLoginPage(adminPage);
    await loginAsDemotrans(adminPage);
  });

  test.afterEach(async () => {
    await adminPage.waitForTimeout(10000);
  });

  test.afterAll(async () => {
    await adminContext.close();
  });

  // пока только базовые скидки и комиссии
  // ---------- LTL скидки ----------

  test("set LTL discounts and assert it", async () => {
    await openLtlDiscounts(adminPage);
    await setBaseDiscount(adminPage, "25", "5001");
    await adminPage.reload();
    await expectBaseDiscountValues(adminPage, "25", "5001");
    await setBaseDiscount(adminPage, "0", "0");
    await adminPage.reload();
  });

  // ---------- FTL скидки ----------

  test("set FTL discounts and assert it", async () => {
    await openFtlDiscounts(adminPage);
    await setBaseDiscount(adminPage, "25", "5001");
    await adminPage.reload();
    await expectBaseDiscountValues(adminPage, "25", "5001");
    await setBaseDiscount(adminPage, "0", "0");
    await adminPage.reload();
  });

    // ---------- AIR скидки ----------

  test("set AIR discounts and assert it", async () => {
    await openAirDiscounts(adminPage);
    await setBaseDiscount(adminPage, "25", "5001");
    await adminPage.reload();
    await expectBaseDiscountValues(adminPage, "25", "5001");
    await setBaseDiscount(adminPage, "0", "0");
    await adminPage.reload();
  });

  // ---------- LTL комиссии ----------

  test("set LTL commissions and assert it", async () => {
    await openLtlCommission(adminPage);
    await setCommission(adminPage, "30");
    await adminPage.reload();
    await expectCommissionValue(adminPage, "30");
    await setCommission(adminPage, "15");
    await adminPage.reload();
    await expectCommissionValue(adminPage, "15");
  });

  // ---------- FTL комиссии ----------

  test("set FTL commissions and assert it", async () => {
    await openFtlCommission(adminPage);
    await setCommission(adminPage, "30");
    await adminPage.reload();
    await expectCommissionValue(adminPage, "30");
    await setCommission(adminPage, "15");
    await adminPage.reload();
    await expectCommissionValue(adminPage, "15");
  });

  // ---------- AIR комиссии ----------

  test("set AIR commissions and assert it", async () => {
    await openAirCommission(adminPage);
    await setCommission(adminPage, "30");
    await adminPage.reload();
    await expectCommissionValue(adminPage, "30");
    await setCommission(adminPage, "15");
    await adminPage.reload();
    await expectCommissionValue(adminPage, "15");
  });
});
