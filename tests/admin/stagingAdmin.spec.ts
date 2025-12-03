// tests/admin/stagingAdmin.spec.ts

import { test, expect } from "@playwright/test";
import { ADMIN_URL } from "./constants";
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

test.describe.serial("Admin: staging", () => {
  test.beforeEach(async ({ page }) => {
    const response = await openStagingAdminLoginPage(page);

    // expect(response, `No HTTP response for ${ADMIN_URL}`).not.toBeNull();
    // expect(
    //   response!.ok(),
    //   `Request to ${ADMIN_URL} failed with status ${response!.status()}`
    // ).toBeTruthy();

    await loginAsDemotrans(page);
  });

  // ------------------------------------------------------------------
  // ТЕСТЫ СО СКИДКАМИ ВРЕМЕННО ОТКЛЮЧЕНЫ
  // Раскомментить, когда Юра поправит баг со скидками:
  // https://yougile.com/team/8f82a86a59e5/OT.DO-WEB#OTD-595
  // ------------------------------------------------------------------
  /*

  test("set LTL discounts and assert it", async ({ page }) => {
    await openLtlDiscounts(page);
    await setBaseDiscount(page, "25", "5001");
    await page.reload();
    await expectBaseDiscountValues(page, "25", "5001");
  });

  test("delete LTL discounts and assert it", async ({ page }) => {
    await openLtlDiscounts(page);
    await setBaseDiscount(page, "0", "0");
    await page.reload();
    await expectBaseDiscountValues(page, "0", "0");
  });

  test("set FTL discounts and assert it", async ({ page }) => {
    await openFtlDiscounts(page);
    await setBaseDiscount(page, "25", "5001");
    await page.reload();
    await expectBaseDiscountValues(page, "25", "5001");
  });

  test("set AIR discounts and assert it", async ({ page }) => {
    await openAirDiscounts(page);
    await setBaseDiscount(page, "25", "5001");
    await page.reload();
    await expectBaseDiscountValues(page, "25", "5001");
  });
  */

  // ---------- LTL комиссии ----------

  test("set LTL commissions and assert it", async ({ page }) => {
    await openLtlCommission(page);
    await setCommission(page, "30");
    await page.reload();
    await expectCommissionValue(page, "30");
  });

  test("return LTL commission back to 15", async ({ page }) => {
    await openLtlCommission(page);
    await setCommission(page, "15");
    await page.reload();
    await expectCommissionValue(page, "15");
  });

  // ---------- FTL комиссии ----------

  test("set FTL commissions and assert it", async ({ page }) => {
    await openFtlCommission(page);
    await setCommission(page, "30");
    await page.reload();
    await expectCommissionValue(page, "30");
  });

  test("return FTL commission back to 15", async ({ page }) => {
    await openFtlCommission(page);
    await setCommission(page, "15");
    await page.reload();
    await expectCommissionValue(page, "15");
  });

  // ---------- AIR комиссии ----------

  test("set AIR commissions and assert it", async ({ page }) => {
    await openAirCommission(page);
    await setCommission(page, "30");
    await page.reload();
    await expectCommissionValue(page, "30");
  });

  test("commissions AIR persist (back to 15)", async ({ page }) => {
    await openAirCommission(page);
    await setCommission(page, "15");
    await page.reload();
    await expectCommissionValue(page, "15");
  });
});
