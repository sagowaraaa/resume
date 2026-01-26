// tests/regression/production/helpers.ts

import { expect, type Locator, type Page } from "@playwright/test";
import { byTestId } from "./constants";

export const $ = (page: Page, testId: string) => page.locator(byTestId(testId)).first();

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

  // если внутри есть input — проверяем value
  const input = trigger.locator("input").first();
  if (await input.count()) {
    await expect(input).toHaveValue(new RegExp(expectedCity, "i"));
    return;
  }

  // иначе — проверяем текст в самом триггере
  await expect(trigger).toContainText(new RegExp(expectedCity, "i"));
}

export async function openParameters(page: Page, parametersTriggerTestId: string): Promise<Locator> {
  await clickTestId(page, parametersTriggerTestId);

  const dialog = page.locator('[role="dialog"]').first();
  await expect(dialog).toBeVisible();

  return dialog;
}

export async function applyParameters(dialog: Locator) {
  const applyBtn = dialog.getByRole("button", { name: /применить/i });
  await expect(applyBtn).toBeEnabled();
  await applyBtn.click();

  await expect(dialog).toBeHidden();
}
