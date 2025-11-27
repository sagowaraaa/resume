// tests/admin/stagingAdmin.spec.ts

import { test, expect } from "@playwright/test";
import {
  ADMIN_URL,
  ADMIN_TIMEOUT,
  ADMIN_VIEWPORT,
  SIDEBAR_ADMIN_SELECTORS,
  TIMEOUT,
  LTL_DISCOUNTS_SELECTORS,
  NOTIFICATION_SELECTORS,
} from "./constants";
import { openAdminLoginPage, loginAsDemotrans } from "./helpers";

test.use({ viewport: ADMIN_VIEWPORT });

test.describe("Admin: staging", () => {
  test.beforeEach(async ({ page }) => {
    const response = await openAdminLoginPage(page);

    expect(response, `No HTTP response for ${ADMIN_URL}`).not.toBeNull();
    expect(
      response!.ok(),
      `Request to ${ADMIN_URL} failed with status ${response!.status()}`
    ).toBeTruthy();

    await loginAsDemotrans(page);
  });

  test("discounts LTL", async ({ page }) => {
    const sidebarGroup = page
      .locator(SIDEBAR_ADMIN_SELECTORS.GROUP_CONTENT)
      .first();

    const discountsItem = sidebarGroup
      .locator(SIDEBAR_ADMIN_SELECTORS.MENU_SUB_BUTTON)
      .filter({ hasText: "Скидки" })
      .first();

    await expect(discountsItem).toBeVisible({ timeout: ADMIN_TIMEOUT });
    await expect(discountsItem).toHaveAttribute("href", "/ltl/discounts");

    await discountsItem.click();
    await page.waitForTimeout(TIMEOUT);

    await expect(page).toHaveURL(/\/ltl\/discounts/, {
      timeout: ADMIN_TIMEOUT,
    });

    // 1) Ставим 25% базовую скидку
    const baseDiscountInput = page.locator(
      LTL_DISCOUNTS_SELECTORS.BASE_DISCOUNT_PERCENTAGE_INPUT
    );
    await expect(baseDiscountInput).toBeVisible({ timeout: ADMIN_TIMEOUT });
    await baseDiscountInput.fill("25");
    await expect(baseDiscountInput).toHaveValue("25");

    // 2) Ставим максимальную сумму
    const maxDiscountAmountInput = page.locator(
      LTL_DISCOUNTS_SELECTORS.MAX_DISCOUNT_AMOUNT_INPUT
    );
    await expect(maxDiscountAmountInput).toBeVisible({
      timeout: ADMIN_TIMEOUT,
    });
    await maxDiscountAmountInput.fill("5001");
    await expect(maxDiscountAmountInput).toHaveValue("5001");

    const submitButton = page
      .locator(LTL_DISCOUNTS_SELECTORS.SUBMIT_BUTTON)
      .first();

    await expect(submitButton).toBeVisible({ timeout: ADMIN_TIMEOUT });
    await expect(submitButton).toBeEnabled({ timeout: ADMIN_TIMEOUT });

    await submitButton.click();

    // 4) Проверяем notification
    const successToast = page
      .locator(NOTIFICATION_SELECTORS.TOASTER)
      .locator(NOTIFICATION_SELECTORS.SUCCESS_TOAST)

      .filter({ hasText: "Базовая скидка" })
      .first();

    await expect(successToast).toBeVisible({ timeout: ADMIN_TIMEOUT });
  });
});
