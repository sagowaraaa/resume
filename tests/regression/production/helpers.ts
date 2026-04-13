// tests/regression/production/helpers.ts

import {
  expect,
  type Locator,
  type Page,
  type TestInfo,
} from "@playwright/test";
import fs from "fs";
import { byTestId, TEST_IDS, SELECTORS } from "./constants";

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

export type AdditionalServicesCarrier = {
  carrierName: string;
  logoAlt: string;
  services: string[];
};

export type LtlAdditionalServicesCase = {
  routeName: string;
  url: string;
  carriers: AdditionalServicesCarrier[];
};

export type LogoCase = {
  name: string;
  url: string;
  expectedLogos: string[];
};

const SCROLL_STEP_PX = 1200;
const SCROLL_PAUSE_MS = 500;
const MAX_SCROLL_ATTEMPTS = 8;

// На длинной выдаче часть карточек может появляться только после прокрутки.
// Пробуем найти элемент сразу, а если не получилось — несколько раз скроллим вниз.
export async function scrollUntilVisible(
  page: Page,
  locator: Locator,
): Promise<boolean> {
  let isVisible = await locator.isVisible().catch(() => false);

  if (isVisible) {
    return true;
  }

  for (let i = 0; i < MAX_SCROLL_ATTEMPTS; i++) {
    await page.mouse.wheel(0, SCROLL_STEP_PX);
    await page.waitForTimeout(SCROLL_PAUSE_MS);

    isVisible = await locator.isVisible().catch(() => false);

    if (isVisible) {
      return true;
    }
  }

  return false;
}

export async function openSearchAndRefreshIfNeeded(
  page: Page,
  url: string,
): Promise<void> {
  await page.goto(url, { waitUntil: "domcontentloaded" });

  // Даём странице стартовый буфер после перехода по URL.
  await page.waitForTimeout(4000);

  const refreshButton = page
    .locator('button[data-slot="button"]')
    .filter({ hasText: /^Обновить$/ })
    .last();

  try {
    // На части маршрутов после открытия сохраненного поиска нужно отдельно прожать "Обновить".
    await refreshButton.waitFor({ state: "visible", timeout: 10000 });
    await refreshButton.evaluate((el: HTMLButtonElement) => el.click());
    await page.waitForTimeout(3000);
  } catch {}

  try {
    // Если progressbar есть — ждём, пока загрузка закончится.
    // Если progressbar не найден, просто продолжаем тест.
    const progressbars = page.getByRole("progressbar");
    const progressbarCount = await progressbars.count().catch(() => 0);

    if (progressbarCount > 0) {
      await progressbars.last().waitFor({ state: "hidden", timeout: 30000 });
    }
  } catch {}
}

export async function getOfferScope(
  page: Page,
  logoAlt: string,
): Promise<Locator> {
  const logo = page.locator(`img[alt="${logoAlt}"]:visible`).first();

  await scrollUntilVisible(page, logo);
  await expect(logo).toBeVisible({ timeout: 30000 });
  await logo.click();

  await expect(
    page.getByRole("heading", { name: "Подробнее о предложении" }),
  ).toBeVisible();

  const dialogs = page.getByRole("dialog");
  const dialogCount = await dialogs.count();

  return dialogCount > 0 ? dialogs.nth(0) : page.locator("body");
}

export async function assertAdditionalServices(
  scope: Locator,
  services: string[],
): Promise<void> {
  await expect(
    scope.getByRole("heading", { name: "Дополнительные услуги" }),
  ).toBeVisible();

  const missingServices: string[] = [];

  for (const service of services) {
    const isVisible = await scope
      .getByText(service, { exact: true })
      .isVisible()
      .catch(() => false);

    if (!isVisible) {
      missingServices.push(service);
    }
  }

  if (missingServices.length > 0) {
    throw new Error(`Отсутствуют доп. услуги: ${missingServices.join(", ")}`);
  }
}

export async function assertLogosVisible(
  page: Page,
  expectedLogos: string[],
): Promise<void> {
  const missingLogos: string[] = [];

  for (const alt of expectedLogos) {
    const logo = page.locator(`img[alt="${alt}"]:visible`).first();
    const isVisible = await scrollUntilVisible(page, logo);

    if (!isVisible) {
      missingLogos.push(alt);
    }
  }

  if (missingLogos.length > 0) {
    throw new Error(
      `В выдаче отсутствуют логотипы: ${missingLogos.join(", ")}`,
    );
  }
}

export async function pickCityByTyping(
  page: Page,
  triggerTestId: string,
  cityName: string,
  suggestionTestId: string,
): Promise<void> {
  const trigger = page.locator(byTestId(triggerTestId)).first();
  await expect(trigger).toBeVisible({ timeout: 5000 });
  await trigger.click({ force: true });

  const suggestion = page.locator(byTestId(suggestionTestId)).first();
  const isVisible = await suggestion.isVisible({ timeout: 1500 }).catch(() => false);

  if (!isVisible) {
    await page.keyboard.type(cityName.substring(0, 3));
    await expect(suggestion).toBeVisible({ timeout: 8000 });
  }

  await suggestion.click({ force: true });
}

export async function fillFtlParams(page: Page): Promise<void> {
  const trigger = page.locator(byTestId(TEST_IDS.PARAMETERS_TRIGGER)).first();
  await expect(trigger).toBeVisible({ timeout: 5000 });
  await trigger.click({ force: true });

  const dialog = page
    .locator('[role="dialog"]')
    .filter({ has: page.locator('[data-test-id="ftl-tab-by-vehicle"]') })
    .first();
  await expect(dialog).toBeVisible({ timeout: 5000 });

  const capacityBtn = dialog.getByRole("button", { name: "20 тонн" }).first();
  const isCapacityPressed = await capacityBtn
    .evaluate((el) => el.getAttribute("aria-pressed") === "true")
    .catch(() => false);
  if (!isCapacityPressed) await capacityBtn.click();

  const bodyBtn = dialog.getByRole("button", { name: "Тент" }).first();
  const isBodyPressed = await bodyBtn
    .evaluate((el) => el.getAttribute("aria-pressed") === "true")
    .catch(() => false);
  if (!isBodyPressed) await bodyBtn.click();

  const applyBtn = dialog.getByRole("button", { name: /применить/i }).first();
  await applyBtn.scrollIntoViewIfNeeded();
  await applyBtn.click();
  await expect(dialog).toBeHidden({ timeout: 5000 });
}

export async function waitForSearchResults(
  page: Page,
  urlPattern: RegExp,
): Promise<void> {
  await page.waitForURL(urlPattern, { timeout: 15000 });
  try {
    const progressbar = page.getByRole("progressbar").last();
    await progressbar.waitFor({ state: "visible", timeout: 5000 });
    await progressbar.waitFor({ state: "hidden", timeout: 30000 });
  } catch {}
  await page.waitForTimeout(2000);
}

export async function attachFailedUrlOnFinalAttempt(
  page: Page,
  testInfo: TestInfo,
): Promise<void> {
  const configuredRetries =
    typeof testInfo.project.retries === "number" ? testInfo.project.retries : 0;

  const isFailed = testInfo.status !== testInfo.expectedStatus;
  const isFinalAttempt = testInfo.retry === configuredRetries;

  if (!isFailed || !isFinalAttempt) {
    return;
  }

  const failedUrlPath = testInfo.outputPath("failed-url.txt");

  const rawErrorMessage =
    testInfo.errors
      ?.map((error) => error.message)
      .filter(Boolean)
      .join("\n\n") || "Ошибка не найдена";

  const cleanErrorMessage = rawErrorMessage
    .replace(/\u001b\[[0-9;]*m/g, "")
    .replace(/^(Error:\s*)+/i, "")
    .trim();

  fs.writeFileSync(
    failedUrlPath,
    `${testInfo.title} - FAILED\nURL: ${page.url()}\n\nError: ${cleanErrorMessage}\n`,
    "utf-8",
  );

  // Прикладываем URL и текст ошибки только на последней неуспешной попытке,
  // чтобы в артефактах не было лишнего шума от промежуточных retry.
  await testInfo.attach("failed-url", {
    path: failedUrlPath,
    contentType: "text/plain",
  });
}
