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

  // ------------------------------------------------------------------
  // ТЕСТЫ СО СКИДКАМИ ВРЕМЕННО ОТКЛЮЧЕНЫ
  // Раскомментить, когда Юра поправит баг со скидками:
  // https://yougile.com/team/8f82a86a59e5/OTD-595
  // ------------------------------------------------------------------
  /*
  test("set LTL discounts and assert it", async () => {
    await openLtlDiscounts(adminPage);
    await setBaseDiscount(adminPage, "25", "5001");
    await adminPage.reload();
    await expectBaseDiscountValues(adminPage, "25", "5001");
  });

  test("delete LTL discounts and assert it", async () => {
    await openLtlDiscounts(adminPage);
    await setBaseDiscount(adminPage, "0", "0");
    await adminPage.reload();
    await expectBaseDiscountValues(adminPage, "0", "0");
  });

  test("set FTL discounts and assert it", async () => {
    await openFtlDiscounts(adminPage);
    await setBaseDiscount(adminPage, "25", "5001");
    await adminPage.reload();
    await expectBaseDiscountValues(adminPage, "25", "5001");
  });

  test("set AIR discounts and assert it", async () => {
    await openAirDiscounts(adminPage);
    await setBaseDiscount(adminPage, "25", "5001");
    await adminPage.reload();
    await expectBaseDiscountValues(adminPage, "25", "5001");
  });
  */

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

  // test("return LTL commission back to 15", async () => {
  //   await openLtlCommission(adminPage);
  // });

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

  // test("return FTL commission back to 15", async () => {
  //   await openFtlCommission(adminPage);

  // });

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

  // test("commissions AIR persist (back to 15)", async () => {
  //   await openAirCommission(adminPage);

  // });
});
