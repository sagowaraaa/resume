// tests/service/regression/routes/helpers.ts

/**
 * Общие хелперы для LTL/FTL-маршрутов.
 *
 * Здесь нет "магических" строк — только логика.
 * Все data-test-id, alt логотипов, таймауты и списки маршрутов лежат в constants.ts.
 */

import { expect, Page } from "@playwright/test";
import {
  LTL_PARAMETERS,
  SEARCH_TIMEOUT,
  DADATA_TEST_IDS,
  REGRESSION_TEST_IDS,
  REGRESSION_TIMEOUT,
  PECOM_FTL_RESULTS_TIMEOUT,
  type CityName,
  type LtlRoute,
} from "./constants";

/**
 * Лёгкий скролл, чтобы дернуть ленивые обработчики / обновление формы.
 * Используем после выбора города и проставления параметров.
 */
async function smallScrollDownAndUp(page: Page): Promise<void> {
  await page.mouse.wheel(0, 300);
  await page.waitForTimeout(200);
  await page.mouse.wheel(0, -300);
  await page.waitForTimeout(200);
}

/**
 * Случайное целое в диапазоне [min, max] включительно.
 */
function getRandomInt(min: number, max: number): number {
  const from = Math.ceil(min);
  const to = Math.floor(max);
  return Math.floor(Math.random() * (to - from + 1)) + from;
}

/**
 * Выбор города через DaData для одного инпута:
 *  - клик по полю;
 *  - ввод текста;
 *  - клик по подсказке с нужным data-test-id.
 */
async function selectCityFromDadata(
  page: Page,
  inputTestId: string,
  city: CityName
): Promise<void> {
  const field = page.locator(`[data-test-id="${inputTestId}"]`);

  await expect(field).toBeVisible({ timeout: REGRESSION_TIMEOUT });
  await field.click();

  // Чистим предыдущее значение, если было.
  await page.keyboard.press("Control+A").catch(() => {});
  await page.keyboard.press("Delete").catch(() => {});

  await page.keyboard.type(city, { delay: 50 });

  const suggestionTestId = DADATA_TEST_IDS[city];
  const suggestion = page.locator(`[data-test-id="${suggestionTestId}"]`);

  await expect(suggestion).toBeVisible({ timeout: REGRESSION_TIMEOUT });
  await suggestion.click();

  await smallScrollDownAndUp(page);
}

/**
 * Заполняет маршрут "Откуда → Куда" по структуре LtlRoute через DaData.
 */
export async function fillRouteWithDadata(
  page: Page,
  route: LtlRoute
): Promise<void> {
  await selectCityFromDadata(
    page,
    REGRESSION_TEST_IDS.DESTINATION_INPUT_FROM,
    route.from
  );

  await selectCityFromDadata(
    page,
    REGRESSION_TEST_IDS.DESTINATION_INPUT_TO,
    route.to
  );
}

/**
 * Открывает попап параметров, проставляет объём/вес/стоимость и запускает поиск.
 * После клика по кнопке "Найти" принудительно ждём SEARCH_TIMEOUT,
 * чтобы успела прогрузиться выдача.
 */
export async function setLtlParametersAndStartSearch(
  page: Page
): Promise<void> {
  const paramsTrigger = page.locator(
    `[data-test-id="${REGRESSION_TEST_IDS.PARAMETERS_INPUT_TRIGGER}"]`
  );

  await expect(paramsTrigger).toBeVisible({ timeout: REGRESSION_TIMEOUT });
  await paramsTrigger.click();

  const tabVolume = page.locator(
    `[data-test-id="${REGRESSION_TEST_IDS.LTL_TAB_VOLUME}"]`
  );
  await expect(tabVolume).toBeVisible({ timeout: REGRESSION_TIMEOUT });
  await tabVolume.click();

  const decimalInputs = page.locator('input[inputmode="decimal"]');
  const volumeInput = decimalInputs.nth(0);
  const weightInput = decimalInputs.nth(1);

  await expect(volumeInput).toBeVisible({ timeout: REGRESSION_TIMEOUT });
  await expect(weightInput).toBeVisible({ timeout: REGRESSION_TIMEOUT });

  await volumeInput.fill(LTL_PARAMETERS.volumeM3.toString());
  await weightInput.fill(LTL_PARAMETERS.weightKg.toString());

  const numericInput = page.locator('input[inputmode="numeric"]').first();
  await expect(numericInput).toBeVisible({ timeout: REGRESSION_TIMEOUT });

  // Используем рандом в заданном диапазоне, чтобы не забивать кэш одним значением.
  const declaredValue = getRandomInt(
    LTL_PARAMETERS.declaredValueMin,
    LTL_PARAMETERS.declaredValueMax
  );
  await numericInput.fill(declaredValue.toString());

  await smallScrollDownAndUp(page);

  const searchButton = page.locator(
    `[data-test-id="${REGRESSION_TEST_IDS.SEARCH_SUBMIT_BUTTON}"]`
  );
  await expect(searchButton).toBeVisible({ timeout: REGRESSION_TIMEOUT });
  await searchButton.click();

  // Долгая загрузка результатов — даём выдаче время посчитаться.
  await page.waitForTimeout(SEARCH_TIMEOUT);
}

/**
 * Локатор логотипов ТК с нужным alt только внутри карточек выдачи.
 */
function getCarrierLogosLocator(page: Page, altText: string) {
  return page.locator(
    `[data-test-id="${REGRESSION_TEST_IDS.QUOTE_CARD}"] img[alt="${altText}"]`
  );
}

/**
 * Проверяет, что в выдаче (внутри quote-card) есть хотя бы один логотип ТК
 * с указанным alt и что все такие логотипы видимы (скроллим к каждому).
 */
export async function expectCarrierLogoVisible(
  page: Page,
  altText: string
): Promise<void> {
  const logos = getCarrierLogosLocator(page, altText);
  const count = await logos.count();

  await expect(
    count,
    `Ожидали хотя бы один логотип в карточках выдачи с alt="${altText}", но не нашли ни одного`
  ).toBeGreaterThan(0);

  for (let i = 0; i < count; i++) {
    const logo = logos.nth(i);

    // Логотип может быть вне вьюпорта (ниже по выдаче), поэтому скроллим к нему.
    await logo.scrollIntoViewIfNeeded();
    await expect(
      logo,
      `Логотип №${i + 1} с alt="${altText}" в карточке выдачи не виден`
    ).toBeVisible({ timeout: SEARCH_TIMEOUT });
  }
}

/**
 * E2E-сценарий для LTL-маршрута:
 *  - выбирает города,
 *  - проставляет параметры LTL,
 *  - кликает "Найти" и ждёт SEARCH_TIMEOUT,
 *  - ищет логотип ТК в выдаче.
 *
 * Если после ожидания логотипов нет (count === 0) — один раз делаем reload
 * и полностью повторяем сценарий.
 */
export async function searchLtlForRouteAndExpectLogo(
  page: Page,
  route: LtlRoute,
  altText: string
): Promise<void> {
  const attempt = async (): Promise<boolean> => {
    await fillRouteWithDadata(page, route);
    await setLtlParametersAndStartSearch(page);

    const logos = getCarrierLogosLocator(page, altText);
    const count = await logos.count();

    return count > 0;
  };

  let found = await attempt();

  if (!found) {
    await page.reload({ waitUntil: "domcontentloaded" });
    found = await attempt();
  }

  if (!found) {
    throw new Error(
      `Не нашли ни одного логотипа с alt="${altText}" для маршрута после двух попыток`
    );
  }

  await expectCarrierLogoVisible(page, altText);
}

/**
 * Медленный скролл вниз и обратно вверх.
 * Используем на FTL-страницах, где логика завязана на событие scroll.
 */
async function slowScrollDownAndUp(page: Page): Promise<void> {
  for (let i = 0; i < 8; i++) {
    await page.mouse.wheel(0, 600);
    await page.waitForTimeout(300);
  }

  for (let i = 0; i < 8; i++) {
    await page.mouse.wheel(0, -600);
    await page.waitForTimeout(300);
  }
}

/**
 * Внутренний сценарий для FTL:
 *  - клик по "Параметры" (data-test-id="parameters-input-trigger"),
 *  - смена оценочной стоимости в input[inputmode="numeric"] на число 10000–10100,
 *  - медленный скролл вниз и обратно вверх,
 *  - клик по кнопке "Найти" (id="add-rfq-button"),
 *  - ожидание PECOM_FTL_RESULTS_TIMEOUT мс.
 */
async function applyFtlParametersAndSubmit(page: Page): Promise<void> {
  const paramsTrigger = page.locator(
    `[data-test-id="${REGRESSION_TEST_IDS.PARAMETERS_INPUT_TRIGGER}"]`
  );
  await expect(paramsTrigger).toBeVisible({ timeout: REGRESSION_TIMEOUT });
  await paramsTrigger.click();

  const numericInput = page.locator('input[inputmode="numeric"]').first();
  await expect(numericInput).toBeVisible({ timeout: REGRESSION_TIMEOUT });

  const newDeclaredValue = getRandomInt(10000, 10100);
  await numericInput.fill(newDeclaredValue.toString());

  await slowScrollDownAndUp(page);

  const addRfqButton = page.locator("#add-rfq-button");
  await expect(addRfqButton).toBeVisible({ timeout: REGRESSION_TIMEOUT });
  await addRfqButton.click();

  await page.waitForTimeout(PECOM_FTL_RESULTS_TIMEOUT);
}

/**
 * Историческое имя сценария для FTL-страниц.
 * Можно вызывать напрямую, если мы уже на нужной FTL-странице.
 */
export async function FTL_RESULTS(page: Page): Promise<void> {
  await applyFtlParametersAndSubmit(page);
}

/**
 * Открыть FTL-поиск по прямой ссылке и прогнать сценарий изменения
 * оценочной стоимости + нажатия "Найти".
 *
 * После этого страница ждёт PECOM_FTL_RESULTS_TIMEOUT мс,
 * чтобы успели обновиться результаты.
 */
export async function openFtlUrlAndRunSearch(
  page: Page,
  url: string
): Promise<void> {
  await page.goto(url, { waitUntil: "domcontentloaded" });

  // Даем странице ожить, подключиться к API и нарисовать форму.
  await page.waitForTimeout(15000);
  const refreshButton = page.getByRole("button", { name: "Обновить" });
  await expect(refreshButton).toBeVisible({ timeout: REGRESSION_TIMEOUT });
  await refreshButton.click();
  await page.waitForTimeout(20000);

  await applyFtlParametersAndSubmit(page);
}

/**
 * Проверка наличия хотя бы одного логотипа по alt на всей странице.
 * Подходит для случаев, когда логотипов может быть 2–10 и нам важно просто count > 0.
 */
export async function expectLogoByAltOnPage(
  page: Page,
  altText: string
): Promise<void> {
  const logos = page.locator(`img[alt="${altText}"]`);
  const count = await logos.count();

  await expect(
    count,
    `Ожидали хотя бы один логотип с alt="${altText}", но не нашли ни одного`
  ).toBeGreaterThan(0);
}

/**
 * Универсальный сценарий для FTL-маршрута на staging:
 *  - открыть сохранённую ссылку поиска,
 *  - поменять оценочную стоимость и нажать "Найти",
 *  - убедиться, что на странице появился логотип нужной ТК.
 *
 * Используется и для ПЭК, и для будущих FTL-перевозчиков.
 */
export async function runFtlStagingRoute(
  page: Page,
  url: string,
  logoAlt: string
): Promise<void> {
  await openFtlUrlAndRunSearch(page, url);
  await expectLogoByAltOnPage(page, logoAlt);
}
