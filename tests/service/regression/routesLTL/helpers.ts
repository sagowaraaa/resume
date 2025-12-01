// tests/service/regression/routesLTL/helpers.ts

import type { Page } from "@playwright/test";
import { expect } from "@playwright/test";

import { REGRESSION_TEST_IDS, REGRESSION_TIMEOUT } from "../constants";
import type { LtlRoute, CityName } from "./constants";
import {
  LTL_PARAMETERS,
  LTL_SEARCH_TIMEOUT,
  CITY_SUGGESTION_TEST_IDS,
} from "./constants";

function getRandomInt(min: number, max: number): number {
  const minCeil = Math.ceil(min);
  const maxFloor = Math.floor(max);
  return Math.floor(Math.random() * (maxFloor - minCeil + 1)) + minCeil;
}

/**
 * Небольшой скролл вниз и обратно вверх.
 */
async function smallScrollDownAndUp(page: Page): Promise<void> {
  const offset = 500; // на сколько пикселей двигаемся

  await page.evaluate((value) => window.scrollBy(0, value), offset);
  await page.waitForTimeout(300);

  await page.evaluate((value) => window.scrollBy(0, value), -offset);
  await page.waitForTimeout(300);

  await page.evaluate(() => window.scrollTo(0, 0));
}

/**
 * Выбрать город через dropdown по конкретному data-test-id подсказки.
 */
async function selectCityFromDropdown(
  page: Page,
  inputTestId: string,
  cityName: CityName
): Promise<void> {
  const input = page.locator(`[data-test-id="${inputTestId}"]`);

  await expect(input).toBeVisible({ timeout: REGRESSION_TIMEOUT });

  // кликаем в инпут, чтобы раскрыть список подсказок
  await page.waitForTimeout(2000);
  await input.click();

  const suggestionTestId = CITY_SUGGESTION_TEST_IDS[cityName];
  const suggestion = page.locator(`[data-test-id="${suggestionTestId}"]`);

  await expect(suggestion).toBeVisible({ timeout: REGRESSION_TIMEOUT });

  await page.waitForTimeout(2000);
  await suggestion.click();
}

/**
 * Заполнить маршрут с микроскроллом вниз/вверх

 */
export async function fillRouteWithScroll(
  page: Page,
  route: LtlRoute
): Promise<void> {
  // FROM
  await selectCityFromDropdown(
    page,
    REGRESSION_TEST_IDS.DESTINATION_INPUT_FROM,
    route.from
  );
  await smallScrollDownAndUp(page);

  // TO
  await selectCityFromDropdown(
    page,
    REGRESSION_TEST_IDS.DESTINATION_INPUT_TO,
    route.to
  );
  await smallScrollDownAndUp(page);
}

/**
 * Открыть параметры LTL, проставить объём/массу/ОЦ и запустить поиск.
 * Параметры применяются после лёгкого скролла, без клика по #save-ltl-load.
 */
export async function setLtlParametersAndStartSearch(
  page: Page
): Promise<void> {
  const parametersTrigger = page.locator(
    '[data-test-id="parameters-input-trigger"]'
  );
  await expect(parametersTrigger).toBeVisible({ timeout: REGRESSION_TIMEOUT });

  await page.waitForTimeout(2000);
  await parametersTrigger.click();

  const volumeTab = page.locator('[data-test-id="ltl-tab-volume"]');
  await expect(volumeTab).toBeVisible({ timeout: REGRESSION_TIMEOUT });

  await page.waitForTimeout(2000);
  await volumeTab.click();

  const decimalInputs = page.locator('input[inputmode="decimal"]');
  const volumeInput = decimalInputs.nth(0);
  const weightInput = decimalInputs.nth(1);

  await expect(volumeInput).toBeVisible({ timeout: REGRESSION_TIMEOUT });
  await expect(weightInput).toBeVisible({ timeout: REGRESSION_TIMEOUT });

  await volumeInput.fill(LTL_PARAMETERS.volumeM3.toString());
  await weightInput.fill(LTL_PARAMETERS.weightKg.toString());

  const numericInput = page.locator('input[inputmode="numeric"]').first();
  await expect(numericInput).toBeVisible({ timeout: REGRESSION_TIMEOUT });

  const declaredValue = getRandomInt(
    LTL_PARAMETERS.declaredValueMin,
    LTL_PARAMETERS.declaredValueMax
  );
  await numericInput.fill(declaredValue.toString());

  await smallScrollDownAndUp(page);

  const searchButton = page
    .locator('[data-test-id="search-submit-button"]')
    .last();

  await expect(searchButton).toBeVisible({ timeout: REGRESSION_TIMEOUT });

  await page.waitForTimeout(2000);
  await searchButton.click();
}

/**
 * Ожидание появления логотипа ТК по alt.
 * Нас устраивает хотя бы один видимый логотип.
 */
export async function expectCarrierLogoVisible(
  page: Page,
  altText: string,
): Promise<void> {
  const logos = page.locator(`img[alt="${altText}"]`);
  await expect(logos.first()).toBeVisible({
    timeout: LTL_SEARCH_TIMEOUT,
  });
}

/**
 * Комплексный шаг: заполнить маршрут → задать параметры LTL → дождаться логотипа ТК.
 */
export async function searchLtlForRouteAndExpectLogo(
  page: Page,
  route: LtlRoute,
  carrierAltText: string,
): Promise<void> {
  // первая попытка
  await fillRouteWithScroll(page, route);
  await setLtlParametersAndStartSearch(page);

  try {
    await expectCarrierLogoVisible(page, carrierAltText);
    return;
  } catch (error) {
    // логотип не дождались за 80 секунд — пробуем ещё раз с reload
    // (даём странице перезагрузиться и "ожить")
    await page.reload({ waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(2000);

    // повторно заполняем маршрут и параметры
    await fillRouteWithScroll(page, route);
    await setLtlParametersAndStartSearch(page);

    // вторая (финальная) попытка ждать логотип.
    // если снова не появится — эта expect выбросит ошибку и тест упадёт.
    await expectCarrierLogoVisible(page, carrierAltText);
  }
}
