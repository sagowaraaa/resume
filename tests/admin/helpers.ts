// tests/admin/helpers.ts

import { expect, Page, Locator } from "@playwright/test";
import {
  ADMIN_URL,
  ADMIN_CREDENTIALS,
  ADMIN_STABILIZATION_TIMEOUT,
  ADMIN_TIMEOUT,
  TIMEOUT,
  LOGIN_SELECTORS,
  LTL_DISCOUNTS_SELECTORS,
  NOTIFICATION_SELECTORS,
  DEMO_ADMIN_URL,
} from "./constants";

export async function openStagingAdminLoginPage(page: Page) {
  await page.goto(ADMIN_URL, { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(8000);
}

export async function openDemoAdminLoginPage(page: Page) {
  await page.goto(DEMO_ADMIN_URL, { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(8000);
}

export async function loginAsDemotrans(page: Page) {
  const inputs = page.locator(LOGIN_SELECTORS.INPUT);

  const emailInput = inputs.first();
  const passwordInput = inputs.nth(1);

  await expect(emailInput).toBeVisible({ timeout: ADMIN_TIMEOUT });
  await emailInput.fill(ADMIN_CREDENTIALS.LOGIN);

  await expect(passwordInput).toBeVisible({ timeout: ADMIN_TIMEOUT });
  await passwordInput.fill(ADMIN_CREDENTIALS.PASSWORD);

  const submitButton = page.locator(LOGIN_SELECTORS.SUBMIT_BUTTON);

  await expect(submitButton).toBeVisible({ timeout: ADMIN_TIMEOUT });
  await expect(submitButton).toBeEnabled({ timeout: ADMIN_TIMEOUT });

  await submitButton.click();
  await page.waitForTimeout(ADMIN_STABILIZATION_TIMEOUT);
}

// ---------- Формы скидок / комиссий ----------

function getBaseDiscountForm(page: Page): Locator {
  return page.locator("form").filter({ hasText: "Базовая скидка" }).first();
}

function getCommissionForm(page: Page): Locator {
  return page
    .locator("form")
    .filter({ hasText: "Минимальная комиссия" })
    .first();
}

export async function setBaseDiscount(
  page: Page,
  base: string,
  maxAmount: string
) {
  const form = getBaseDiscountForm(page);

  const baseDiscountInput = form.locator(
    LTL_DISCOUNTS_SELECTORS.BASE_DISCOUNT_PERCENTAGE_INPUT
  );
  await expect(baseDiscountInput).toBeVisible({ timeout: ADMIN_TIMEOUT });
  await baseDiscountInput.fill(base);
  await expect(baseDiscountInput).toHaveValue(base);

  const maxDiscountAmountInput = form.locator(
    LTL_DISCOUNTS_SELECTORS.MAX_DISCOUNT_AMOUNT_INPUT
  );
  await expect(maxDiscountAmountInput).toBeVisible({
    timeout: ADMIN_TIMEOUT,
  });
  await maxDiscountAmountInput.fill(maxAmount);
  await expect(maxDiscountAmountInput).toHaveValue(maxAmount);

  const submitButton = form
    .locator(LTL_DISCOUNTS_SELECTORS.SUBMIT_BUTTON)
    .first();

  await expect(submitButton).toBeVisible({ timeout: ADMIN_TIMEOUT });
  await expect(submitButton).toBeEnabled({ timeout: ADMIN_TIMEOUT });

  await submitButton.click();

  const successToast = page
    .locator(NOTIFICATION_SELECTORS.TOASTER)
    .locator(NOTIFICATION_SELECTORS.SUCCESS_TOAST)
    .first();

  await expect(successToast).toBeVisible({ timeout: ADMIN_TIMEOUT });
  await page.waitForTimeout(ADMIN_TIMEOUT);
}

export async function expectBaseDiscountValues(
  page: Page,
  base: string,
  maxAmount: string
) {
  const form = getBaseDiscountForm(page);

  const baseDiscountInput = form.locator(
    LTL_DISCOUNTS_SELECTORS.BASE_DISCOUNT_PERCENTAGE_INPUT
  );
  const maxDiscountAmountInput = form.locator(
    LTL_DISCOUNTS_SELECTORS.MAX_DISCOUNT_AMOUNT_INPUT
  );

  await expect(baseDiscountInput).toHaveValue(base);
  await expect(maxDiscountAmountInput).toHaveValue(maxAmount);
}

export async function setCommission(page: Page, value: string) {
  const form = getCommissionForm(page);

  const commissionInput = form.locator(
    LTL_DISCOUNTS_SELECTORS.COMMISSION_PERCENTAGE_INPUT
  );
  await expect(commissionInput).toBeVisible({ timeout: ADMIN_TIMEOUT });
  await commissionInput.fill(value);
  await expect(commissionInput).toHaveValue(value);

  const submitButton = form
    .locator(LTL_DISCOUNTS_SELECTORS.SUBMIT_BUTTON)
    .first();

  await expect(submitButton).toBeVisible({ timeout: ADMIN_TIMEOUT });
  await expect(submitButton).toBeEnabled({ timeout: ADMIN_TIMEOUT });

  await submitButton.click();

  const successToast = page
    .locator(NOTIFICATION_SELECTORS.TOASTER)
    .locator(NOTIFICATION_SELECTORS.SUCCESS_TOAST)
    .first();

  await expect(successToast).toBeVisible({ timeout: ADMIN_TIMEOUT });
  await page.waitForTimeout(ADMIN_TIMEOUT);
}

export async function expectCommissionValue(page: Page, value: string) {
  const form = getCommissionForm(page);

  const commissionInput = form.locator(
    LTL_DISCOUNTS_SELECTORS.COMMISSION_PERCENTAGE_INPUT
  );
  await expect(commissionInput).toHaveValue(value);
}

// ---------- LINKS -----------

export async function openLtlDiscounts(page: Page) {
  const link = page.locator('a[href="/ltl/discounts"]').first();

  await expect(link).toBeVisible({ timeout: ADMIN_TIMEOUT });
  await link.click();

  await page.waitForTimeout(TIMEOUT);

  await expect(page).toHaveURL(/\/ltl\/discounts/, {
    timeout: ADMIN_TIMEOUT,
  });
}

export async function openLtlCommission(page: Page) {
  const link = page.locator('a[href="/ltl/commission"]').first();

  await expect(link).toBeVisible({ timeout: ADMIN_TIMEOUT });
  await link.click();

  await page.waitForTimeout(TIMEOUT);

  await expect(page).toHaveURL(/\/ltl\/commission/, {
    timeout: ADMIN_TIMEOUT,
  });
}

export async function openFtlDiscounts(page: Page) {
  const link = page.locator('a[href="/ftl/discounts"]').first();

  await expect(link).toBeVisible({ timeout: ADMIN_TIMEOUT });
  await link.click();

  await page.waitForTimeout(TIMEOUT);

  await expect(page).toHaveURL(/\/ftl\/discounts/, {
    timeout: ADMIN_TIMEOUT,
  });
}

export async function openFtlCommission(page: Page) {
  const link = page.locator('a[href="/ftl/commission"]').first();

  await expect(link).toBeVisible({ timeout: ADMIN_TIMEOUT });
  await link.click();

  await page.waitForTimeout(TIMEOUT);

  await expect(page).toHaveURL(/\/ftl\/commission/, {
    timeout: ADMIN_TIMEOUT,
  });
}

export async function openAirDiscounts(page: Page) {
  const link = page.locator('a[href="/air/discounts"]').first();

  await expect(link).toBeVisible({ timeout: ADMIN_TIMEOUT });
  await link.click();

  await page.waitForTimeout(TIMEOUT);

  await expect(page).toHaveURL(/\/air\/discounts/, {
    timeout: ADMIN_TIMEOUT,
  });
}

export async function openAirCommission(page: Page) {
  const link = page.locator('a[href="/air/commission"]').first();
  await page.waitForTimeout(5000)
  await expect(link).toBeVisible({ timeout: ADMIN_TIMEOUT });
  await link.click();

  await page.waitForTimeout(TIMEOUT);

  await expect(page).toHaveURL(/\/air\/commission/, {
    timeout: ADMIN_TIMEOUT,
  });
}
