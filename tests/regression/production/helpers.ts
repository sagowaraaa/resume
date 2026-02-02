// tests/regression/production/helpers.ts

import { expect, type Locator, type Page } from "@playwright/test";
import { byTestId, TEST_IDS, SELECTORS} from "./constants";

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
  // 1) открыть подсказки
  await clickTestId(page, triggerTestId);

  // 2) выбрать нужную подсказку (строго по testId)
  await clickTestId(page, suggestionTestId);
}

export async function expectSelectedCityVisible(
  page: Page,
  triggerTestId: string,
  expectedCity: string,
) {
  const trigger = $(page, triggerTestId);
}

export async function openParameters(page: Page): Promise<Locator> {
  const trigger = page.locator(byTestId(TEST_IDS.PARAMETERS_TRIGGER)).first();
  await expect(trigger).toBeVisible();
  await trigger.click({ force: true });

  const dialog = page.locator(SELECTORS.dialog).first();
  await expect(dialog).toBeVisible();
  return dialog;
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

  // пост-условие: значения реально в инпутах
  await expect(length).toHaveValue("150");
  await expect(width).toHaveValue("200");
  await expect(height).toHaveValue("100");
  await expect(weight).toHaveValue("100");
}

export async function applyParameters(dialog: Locator) {
  const applyBtn = dialog.getByRole("button", { name: /применить/i });
  await expect(applyBtn).toBeEnabled();
  await applyBtn.click();

  await expect(dialog).toBeHidden();
}
