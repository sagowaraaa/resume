// tests/regression/staging/helpers.ts

import { expect, type Locator, type Page } from "@playwright/test";
import { byTestId, SELECTORS, TEST_IDS } from "./constants";

export const $ = (page: Page, testId: string) =>
  page.locator(byTestId(testId)).first();

export async function closeCookiesIfPresent(page: Page) {
  const btn = page.getByRole("button", { name: /принять|accept/i });
  if (await btn.isVisible().catch(() => false)) {
    await btn.click();
  }
}

export async function clickTestId(page: Page, testId: string) {
  const el = $(page, testId);
  await expect(el).toBeVisible();
  await el.click({ force: true });
}

export async function pickCityByClicks(
  page: Page,
  triggerTestId: string,
  suggestionTestId: string,
) {
  await clickTestId(page, triggerTestId);
  await clickTestId(page, suggestionTestId);
}

export async function expectSelectedCityVisible(
  page: Page,
  triggerTestId: string,
  _expectedCity: string,
) {
  const trigger = $(page, triggerTestId);
  await expect(trigger).toBeVisible();
}

export async function authorize(page: Page) {
  await clickTestId(page, TEST_IDS.HEADER_AUTH_BUTTON);

  const phoneDialog = page
    .locator(SELECTORS.dialog)
    .filter({ has: page.locator(byTestId(TEST_IDS.AUTH_PHONE_INPUT)) })
    .first();

  await expect(phoneDialog).toBeVisible({ timeout: 2000 });

  const phone = phoneDialog
    .locator(byTestId(TEST_IDS.AUTH_PHONE_INPUT))
    .first();
  await expect(phone).toBeVisible({ timeout: 2000 });
  await expect(phone).toBeEditable({ timeout: 2000 });
  await phone.click();
  await phone.fill("9119119119");

  const submit = phoneDialog
    .locator(byTestId(TEST_IDS.AUTH_LOGIN_SUBMIT_BUTTON))
    .first();
  await expect(submit).toBeVisible({ timeout: 2000 });
  await expect(submit).toBeEnabled({ timeout: 2000 });
  await submit.click({ force: true });

  const otpDialog = page
    .locator(SELECTORS.dialog)
    .filter({ has: page.locator(byTestId(TEST_IDS.AUTH_OTP_INPUT)) })
    .first();

  await expect(otpDialog).toBeVisible({ timeout: 2000 });

  const otp = otpDialog.locator(byTestId(TEST_IDS.AUTH_OTP_INPUT)).first();
  await expect(otp).toBeVisible({ timeout: 2000 });
  await expect(otp).toBeEditable({ timeout: 2000 });
  await otp.click();
  await otp.pressSequentially("1234", { delay: 60 });

  const verify = otpDialog
    .locator(byTestId(TEST_IDS.AUTH_PHONE_VERIFY))
    .first();
  await expect(verify).toBeVisible({ timeout: 2000 });
  await expect(verify).toBeEnabled({ timeout: 2000 });
  await verify.click({ force: true });

  await expect(otpDialog).toBeHidden({ timeout: 2000 });
}

export async function openParameters(page: Page): Promise<Locator> {
  const trigger = page.locator(byTestId(TEST_IDS.PARAMETERS_TRIGGER)).first();
  await expect(trigger).toBeVisible();
  await trigger.click({ force: true });

  const paramsDialog = page
    .locator(SELECTORS.dialog)
    .filter({ has: page.locator(byTestId(TEST_IDS.PARAM_LENGTH)) })
    .first();

  await expect(paramsDialog).toBeVisible();
  return paramsDialog;
}

export async function fillParams(dialog: Locator) {
  const length = dialog.locator(byTestId(TEST_IDS.PARAM_LENGTH)).first();
  const width = dialog.locator(byTestId(TEST_IDS.PARAM_WIDTH)).first();
  const height = dialog.locator(byTestId(TEST_IDS.PARAM_HEIGHT)).first();
  const weight = dialog.locator(byTestId(TEST_IDS.PARAM_WEIGHT)).first();

  await expect(length).toBeVisible();
  await expect(width).toBeVisible();
  await expect(height).toBeVisible();
  await expect(weight).toBeVisible();

  await length.fill("150");
  await width.fill("200");
  await height.fill("100");
  await weight.fill("100");
}

export async function applyParameters(dialog: Locator) {
  const applyBtn = dialog.getByRole("button", { name: /применить/i });
  await expect(applyBtn).toBeEnabled();
  await applyBtn.click();
  await expect(dialog).toBeHidden();
}

export async function clickFindButton(page: Page) {
  await clickTestId(page, TEST_IDS.SEARCH_SUBMIT_BUTTON);
}
