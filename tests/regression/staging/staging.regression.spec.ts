// tests/regression/staging/staging.regression.spec.ts

import { test, expect, type Page } from "@playwright/test";
import { STAGING_URL, TEST_IDS, UI_TIMEOUT } from "./constants";
import {
  authorize,
  closeCookiesIfPresent,
  selectCity,
  openParamsDialog,
  fillCargoParams,
  applyCargoParams,
  submitSearch,
  applyDeliveryFilters,
  openExpressNextDayQuoteDetails,
  openFirstQuoteDetails,
  applyDeliveryFiltersIfPresent,
  pickFirstTerminalIfEmpty,
  startOrder,
  fillSenderInn,
  pickCompanyByText,
  fillSenderAddressQuery,
  pickSuggestionByFullText,
  pickFirstSuggestion,
  pickTomorrow,
  fillSenderContacts,
  fillRecipientAddressQuery,
  fillRecipientRequisites,
  continueFromStep1,
  continueFromStep2,
  chooseOptionOne,
  submitOrder,
} from "./helpers";
import { randomFioTwoWords } from "./testData";

// ─── helpers (только для новых тестов, не требующих авторизации) ─────────────

const byTestId = (id: string) => `[data-test-id="${id}"]`;

async function openParamsAndFill(
  page: Page,
  { length = "150", width = "200", height = "100", weight = "100" } = {},
) {
  const trigger = page.locator(byTestId(TEST_IDS.PARAMETERS_TRIGGER)).first();
  await expect(trigger).toBeVisible({ timeout: UI_TIMEOUT });
  await trigger.click();

  const dialog = page
    .locator('[role="dialog"]')
    .filter({ has: page.locator(byTestId(TEST_IDS.PARAM_LENGTH)) })
    .first();

  await expect(dialog).toBeVisible({ timeout: UI_TIMEOUT });

  await dialog.locator(byTestId(TEST_IDS.PARAM_LENGTH)).first().fill(length);
  await dialog.locator(byTestId(TEST_IDS.PARAM_WIDTH)).first().fill(width);
  await dialog.locator(byTestId(TEST_IDS.PARAM_HEIGHT)).first().fill(height);
  await dialog.locator(byTestId(TEST_IDS.PARAM_WEIGHT)).first().fill(weight);

  await dialog.getByRole("button", { name: /применить/i }).first().click();
  await expect(dialog).toBeHidden({ timeout: UI_TIMEOUT });
}

async function waitForSearchResults(page: Page) {
  await page.waitForURL(/\/ltl\/search\/|\/ftl\/search\/|\/air\/search\//, {
    timeout: 15000,
  });

  try {
    const progressbar = page.getByRole("progressbar").last();
    await progressbar.waitFor({ state: "visible", timeout: 5000 });
    await progressbar.waitFor({ state: "hidden", timeout: 30000 });
  } catch {
    // progressbar may not appear — that's fine
  }

  await page.waitForTimeout(2000);
}

// ─── общий beforeEach для всех тестов ────────────────────────────────────────

test.describe("OT.DO — Regression — Staging", () => {
  test.use({ viewport: { width: 1920, height: 1080 } });
  test.describe.configure({ mode: "serial", timeout: 120000 });

  test.beforeEach(async ({ context }) => {
    await context.route(
      /https?:\/\/(mc\.yandex\.(ru|com)|mc\.webvisor\.org)\//i,
      async (route) => route.abort(),
    );
  });

  // ─── Главная страница ───────────────────────────────────────────────────────

  test.describe("Главная страница", () => {
    test("TC-01 — заголовок и title корректны", async ({ page }) => {
      await page.goto(STAGING_URL, { waitUntil: "domcontentloaded" });

      await expect(page).toHaveTitle(/Калькулятор доставки грузов|OT\.DO/i);
      await expect(
        page.getByRole("heading", { level: 1 }).first(),
      ).toContainText("тарифы");
    });

    test("TC-02 — cookie-баннер принимается и скрывается", async ({ page }) => {
      await page.goto(STAGING_URL, { waitUntil: "domcontentloaded" });

      const banner = page.locator("text=Мы используем файлы cookie").first();
      if (await banner.isVisible({ timeout: 5000 }).catch(() => false)) {
        const acceptBtn = page
          .getByRole("button", { name: /принять/i })
          .first();
        await expect(acceptBtn).toBeVisible();
        await acceptBtn.click();
        await expect(banner).toBeHidden({ timeout: 5000 });
      }
    });

    test("TC-03 — отображаются все вкладки сервисов", async ({ page }) => {
      await page.goto(STAGING_URL, { waitUntil: "domcontentloaded" });
      await page.waitForTimeout(1000);

      await expect(
        page.getByRole("link", { name: "Сборные грузы" }).first(),
      ).toBeVisible();
      await expect(
        page.getByRole("link", { name: "Выделенный транспорт" }).first(),
      ).toBeVisible();
      await expect(
        page.getByRole("link", { name: "Локальные перевозки" }).first(),
      ).toBeVisible();

      await expect(
        page
          .locator('[data-test-id="primary-service-tabs-more"]')
          .first(),
      ).toBeAttached({ timeout: 5000 });
    });

    test("TC-04 — кнопка ИИ-поиск видна", async ({ page }) => {
      await page.goto(STAGING_URL, { waitUntil: "domcontentloaded" });
      await expect(
        page.locator(byTestId(TEST_IDS.AI_BUTTON)).first(),
      ).toBeVisible({ timeout: 5000 });
    });

    test("TC-05 — форма поиска содержит поля Откуда, Куда, Параметры и Найти", async ({
      page,
    }) => {
      await page.goto(STAGING_URL, { waitUntil: "domcontentloaded" });

      await expect(
        page.locator(byTestId(TEST_IDS.FROM_TRIGGER)).first(),
      ).toBeVisible();
      await expect(
        page.locator(byTestId(TEST_IDS.TO_TRIGGER)).first(),
      ).toBeVisible();
      await expect(
        page.locator(byTestId(TEST_IDS.PARAMETERS_TRIGGER)).first(),
      ).toBeVisible();
      await expect(
        page.locator(byTestId(TEST_IDS.SEARCH_SUBMIT_BUTTON)).first(),
      ).toBeVisible();
    });

    test("TC-06 — популярные направления и перевозчики присутствуют на странице", async ({
      page,
    }) => {
      await page.goto(STAGING_URL, { waitUntil: "domcontentloaded" });

      await expect(
        page.getByRole("heading", { name: "Популярные направления" }).first(),
      ).toBeVisible();
      await expect(
        page.getByRole("region", { name: "Перевозчики" }),
      ).toBeVisible();
    });
  });

  // ─── Диалог параметров груза ────────────────────────────────────────────────

  test.describe("Диалог параметров груза", () => {
    test.beforeEach(async ({ page }) => {
      await page.goto(STAGING_URL, { waitUntil: "domcontentloaded" });
      await page.waitForTimeout(1500);
      await closeCookiesIfPresent(page);
    });

    test("TC-07 — открывается, принимает значения и отражает итог", async ({
      page,
    }) => {
      const trigger = page
        .locator(byTestId(TEST_IDS.PARAMETERS_TRIGGER))
        .first();
      await expect(trigger).toBeVisible({ timeout: UI_TIMEOUT });
      await trigger.click();

      const dialog = page
        .locator('[role="dialog"]')
        .filter({ has: page.locator(byTestId(TEST_IDS.PARAM_WEIGHT)) })
        .first();

      await expect(dialog).toBeVisible({ timeout: UI_TIMEOUT });

      await dialog
        .locator(byTestId(TEST_IDS.PARAM_LENGTH))
        .first()
        .fill("50");
      await dialog
        .locator(byTestId(TEST_IDS.PARAM_WIDTH))
        .first()
        .fill("50");
      await dialog
        .locator(byTestId(TEST_IDS.PARAM_HEIGHT))
        .first()
        .fill("50");
      await dialog
        .locator(byTestId(TEST_IDS.PARAM_WEIGHT))
        .first()
        .fill("100");

      await expect(dialog.getByText(/0\.125\s*м³/)).toBeVisible({
        timeout: 3000,
      });
      await expect(dialog.getByText(/100\s*кг/)).toBeVisible();

      await dialog.getByRole("button", { name: /применить/i }).first().click();
      await expect(dialog).toBeHidden({ timeout: UI_TIMEOUT });

      await expect(trigger).toContainText("100 кг");
    });
  });

  // ─── Поиск LTL (без авторизации) ───────────────────────────────────────────

  test.describe("Поиск LTL (Москва → Санкт-Петербург)", () => {
    test.beforeEach(async ({ page }) => {
      await page.goto(STAGING_URL, { waitUntil: "domcontentloaded" });
      await page.waitForTimeout(1500);
      await closeCookiesIfPresent(page);
    });

    test("TC-08 — поиск переходит на страницу результатов", async ({
      page,
    }) => {
      await test.step("Откуда: Москва", () =>
        selectCity(
          page,
          TEST_IDS.FROM_TRIGGER,
          TEST_IDS.MOSCOW_SUGGESTION,
          "Москва",
        ));

      await test.step("Куда: Санкт-Петербург", () =>
        selectCity(
          page,
          TEST_IDS.TO_TRIGGER,
          TEST_IDS.SPB_SUGGESTION,
          "Санкт-Петербург",
        ));

      await test.step("Параметры груза", () => openParamsAndFill(page));

      await test.step("Найти", () => submitSearch(page));

      await test.step("URL содержит /ltl/search/", async () => {
        await page.waitForURL(/\/ltl\/search\//, { timeout: 15000 });
        expect(page.url()).toMatch(/staging\.otdo\.net\/ltl\/search\//);
      });
    });

    test("TC-09 — страница результатов: заголовок, вкладки, карточки", async ({
      page,
    }) => {
      await selectCity(
        page,
        TEST_IDS.FROM_TRIGGER,
        TEST_IDS.MOSCOW_SUGGESTION,
        "Москва",
      );
      await selectCity(
        page,
        TEST_IDS.TO_TRIGGER,
        TEST_IDS.SPB_SUGGESTION,
        "Санкт-Петербург",
      );
      await openParamsAndFill(page);
      await submitSearch(page);
      await waitForSearchResults(page);

      await expect(page).toHaveTitle(/Москва.*Санкт-Петербург|LTL/i);

      await expect(page.getByRole("tab", { name: "Все" })).toBeVisible({
        timeout: 10000,
      });
      await expect(
        page.getByRole("tab", { name: "От склада до склада" }),
      ).toBeVisible();
      await expect(
        page.getByRole("tab", { name: "От двери до двери" }),
      ).toBeVisible();

      await expect(
        page.getByRole("button", { name: "Подробнее" }).first(),
      ).toBeVisible({ timeout: 15000 });
    });

    test("TC-10 — счётчики вкладок больше нуля", async ({ page }) => {
      await selectCity(
        page,
        TEST_IDS.FROM_TRIGGER,
        TEST_IDS.MOSCOW_SUGGESTION,
        "Москва",
      );
      await selectCity(
        page,
        TEST_IDS.TO_TRIGGER,
        TEST_IDS.SPB_SUGGESTION,
        "Санкт-Петербург",
      );
      await openParamsAndFill(page);
      await submitSearch(page);
      await waitForSearchResults(page);

      const allTab = page.getByRole("tab", { name: "Все" });
      await expect(allTab).toBeVisible({ timeout: 10000 });

      const allTabGroup = page
        .locator('[role="tablist"] > *')
        .filter({ has: page.getByRole("tab", { name: "Все" }) });

      const countText = await allTabGroup.textContent().catch(() => "");
      const count = parseInt(countText ?? "0", 10);
      expect(count).toBeGreaterThan(0);
    });

    test("TC-11 — переключение на вкладку 'От склада до склада' фильтрует выдачу", async ({
      page,
    }) => {
      await selectCity(
        page,
        TEST_IDS.FROM_TRIGGER,
        TEST_IDS.MOSCOW_SUGGESTION,
        "Москва",
      );
      await selectCity(
        page,
        TEST_IDS.TO_TRIGGER,
        TEST_IDS.SPB_SUGGESTION,
        "Санкт-Петербург",
      );
      await openParamsAndFill(page);
      await submitSearch(page);
      await waitForSearchResults(page);

      await expect(
        page.getByRole("button", { name: "Подробнее" }).first(),
      ).toBeVisible({ timeout: 15000 });

      const warehouseTab = page.getByRole("tab", {
        name: "От склада до склада",
      });
      await expect(warehouseTab).toBeVisible();
      await warehouseTab.click();

      await expect(warehouseTab).toHaveAttribute("aria-selected", "true");

      await expect(
        page.getByRole("button", { name: "Подробнее" }).first(),
      ).toBeVisible({ timeout: 10000 });
    });

    test("TC-12 — breadcrumb присутствует на странице результатов", async ({
      page,
    }) => {
      await selectCity(
        page,
        TEST_IDS.FROM_TRIGGER,
        TEST_IDS.MOSCOW_SUGGESTION,
        "Москва",
      );
      await selectCity(
        page,
        TEST_IDS.TO_TRIGGER,
        TEST_IDS.SPB_SUGGESTION,
        "Санкт-Петербург",
      );
      await openParamsAndFill(page);
      await submitSearch(page);

      await page.waitForURL(/\/ltl\/search\//, { timeout: 15000 });

      const breadcrumb = page.getByRole("navigation", { name: "breadcrumb" });
      await expect(breadcrumb).toBeVisible({ timeout: 10000 });
      await expect(breadcrumb).toContainText(/Главная|Результаты поиска/i);
    });

    test("TC-13 — диалог 'Подробнее о предложении' открывается", async ({ page }) => {
      await selectCity(
        page,
        TEST_IDS.FROM_TRIGGER,
        TEST_IDS.MOSCOW_SUGGESTION,
        "Москва",
      );
      await selectCity(
        page,
        TEST_IDS.TO_TRIGGER,
        TEST_IDS.SPB_SUGGESTION,
        "Санкт-Петербург",
      );
      await openParamsAndFill(page);
      await submitSearch(page);
      await waitForSearchResults(page);

      const detailsBtn = page
        .getByRole("button", { name: "Подробнее" })
        .first();
      await expect(detailsBtn).toBeVisible({ timeout: 15000 });
      await detailsBtn.click();

      await expect(
        page.getByRole("heading", { name: "Подробнее о предложении" }),
      ).toBeVisible({ timeout: 5000 });
    });
  });

  // ─── Данные для параметрических маршрутных тестов ────────────────────────────

  const CITY = {
    MSK: {
      name: "Москва",
      suggestionId: "dadata-suggestion-0c5b2444-70a0-4932-980c-b4dc0d3f02b5",
    },
    SPB: {
      name: "Санкт-Петербург",
      suggestionId: "dadata-suggestion-c2deb16a-0330-4f05-821f-1d09c93331e6",
    },
    EKB: {
      name: "Екатеринбург",
      suggestionId: "dadata-suggestion-2763c110-cb8b-416a-9dac-ad28a55b4402",
    },
    KZN: {
      name: "Казань",
      suggestionId: "dadata-suggestion-93b3df57-4c89-44df-ac42-96f05e9cd3b9",
    },
    NNV: {
      name: "Нижний Новгород",
      suggestionId: "dadata-suggestion-555e7d61-d9a7-4ba6-9770-6caa8198c483",
    },
  } as const;

  // ─── Вспомогательная функция: выбрать город из быстрого списка ───────────────

  async function pickCity(
    page: Page,
    triggerTestId: string,
    city: { name: string; suggestionId: string },
  ) {
    const trigger = page.locator(byTestId(triggerTestId)).first();
    await expect(trigger).toBeVisible({ timeout: UI_TIMEOUT });
    await trigger.click({ force: true });

    const suggestion = page.locator(byTestId(city.suggestionId)).first();

    // На под-страницах (/ltl, /ftl) инпут требует ввода текста для появления подсказок.
    // На главной быстрый список появляется сразу после клика.
    const isVisible = await suggestion
      .isVisible({ timeout: 1500 })
      .catch(() => false);
    if (!isVisible) {
      // Печатаем первые 3 символа города — инпут уже в фокусе после клика
      await page.keyboard.type(city.name.substring(0, 3));
      await expect(suggestion).toBeVisible({ timeout: 8000 });
    }

    await suggestion.click({ force: true });
  }

  // ─── Вспомогательная функция: дождаться результатов (до 21 с) ────────────────

  async function waitForCards(page: Page) {
    await page.waitForURL(/\/ltl\/search\/|\/ftl\/search\/|\/air\/search\//, { timeout: 15000 });

    try {
      const progressbar = page.getByRole("progressbar").last();
      await progressbar.waitFor({ state: "visible", timeout: 5000 });
      await progressbar.waitFor({ state: "hidden", timeout: 21000 });
    } catch {
      // прогрессбар не появился — продолжаем
    }

    await expect(
      page.getByRole("button", { name: "Подробнее" }).first(),
    ).toBeVisible({ timeout: 10000 });
  }

  // ─── FTL: параметры (по машине) ──────────────────────────────────────────────

  async function openFtlParamsAndApply(
    page: Page,
    { capacity = "20 тонн", bodyType = "Тент", declaredValue = "100000" } = {},
  ) {
    const trigger = page.locator(byTestId(TEST_IDS.PARAMETERS_TRIGGER)).first();
    await expect(trigger).toBeVisible({ timeout: UI_TIMEOUT });
    await trigger.click({ force: true });

    const dialog = page
      .locator('[role="dialog"]')
      .filter({ has: page.locator(byTestId("ftl-tab-by-vehicle")) })
      .first();
    await expect(dialog).toBeVisible({ timeout: UI_TIMEOUT });

    // Грузоподъёмность — кликаем только если ещё не выбрана
    const capacityBtn = dialog.getByRole("button", { name: capacity }).first();
    const capacityPressed = await capacityBtn
      .evaluate((el) => el.getAttribute("aria-pressed") === "true")
      .catch(() => false);
    if (!capacityPressed) {
      await capacityBtn.click();
    }

    // Тип кузова — кликаем только если ещё не выбран
    const bodyTypeBtn = dialog
      .getByRole("button", { name: bodyType })
      .first();
    const bodyTypePressed = await bodyTypeBtn
      .evaluate((el) => el.getAttribute("aria-pressed") === "true")
      .catch(() => false);
    if (!bodyTypePressed) {
      await bodyTypeBtn.click();
    }

    // Объявленная стоимость
    const valueInput = dialog.getByRole("textbox", {
      name: "Объявленная стоимость груза",
    });
    await valueInput.fill(declaredValue);

    // Прокручиваем к кнопке "Применить" на случай, если она вне вьюпорта
    const applyBtn = dialog.getByRole("button", { name: /применить/i }).first();
    await applyBtn.scrollIntoViewIfNeeded();
    await applyBtn.click();
    await expect(dialog).toBeHidden({ timeout: UI_TIMEOUT });
  }

  // ─── LTL: параметры (несколько мест) ─────────────────────────────────────────

  async function openLtlParamsAndApply(
    page: Page,
    places: Array<{ length: string; width: string; height: string; weight: string }>,
  ) {
    const trigger = page.locator(byTestId(TEST_IDS.PARAMETERS_TRIGGER)).first();
    await expect(trigger).toBeVisible({ timeout: UI_TIMEOUT });
    await trigger.click({ force: true });

    // Диалог — единственный role="dialog" на странице
    const dialog = page.locator('[role="dialog"]').first();
    await expect(dialog).toBeVisible({ timeout: UI_TIMEOUT });

    if (places.length === 1) {
      // ── Режим «Одно место»: data-test-id селекторы ──
      await dialog.locator(byTestId(TEST_IDS.PARAM_LENGTH)).fill(places[0].length);
      await dialog.locator(byTestId(TEST_IDS.PARAM_WIDTH)).fill(places[0].width);
      await dialog.locator(byTestId(TEST_IDS.PARAM_HEIGHT)).fill(places[0].height);
      await dialog.locator(byTestId(TEST_IDS.PARAM_WEIGHT)).fill(places[0].weight);
    } else {
      // ── Режим «Несколько мест»: spinbutton по роли ──
      await dialog.getByRole("button", { name: "Несколько мест" }).first().click();

      const fillRow = async (
        i: number,
        p: { length: string; width: string; height: string; weight: string },
      ) => {
        await dialog.getByRole("spinbutton", { name: "Длина" }).nth(i).fill(p.length);
        await dialog.getByRole("spinbutton", { name: "Ширина" }).nth(i).fill(p.width);
        await dialog.getByRole("spinbutton", { name: "Высота" }).nth(i).fill(p.height);
        await dialog.getByRole("spinbutton", { name: "Вес места" }).nth(i).fill(p.weight);
      };

      await fillRow(0, places[0]);

      for (let i = 1; i < places.length; i++) {
        const addBtn = dialog.getByRole("button", { name: "Добавить строку" }).first();
        await addBtn.scrollIntoViewIfNeeded();
        await addBtn.click();
        await fillRow(i, places[i]);
      }
    }

    // Прокручиваем к "Применить" на случай длинного списка мест
    const applyBtn = dialog.getByRole("button", { name: /применить/i }).first();
    await applyBtn.scrollIntoViewIfNeeded();
    await applyBtn.click();
    await expect(dialog).toBeHidden({ timeout: UI_TIMEOUT });
  }

  // ─── Параметрические тесты: маршруты LTL ─────────────────────────────────────

  const LTL_ROUTES = [
    { from: CITY.MSK, to: CITY.SPB },
    { from: CITY.MSK, to: CITY.KZN },
    { from: CITY.MSK, to: CITY.EKB },
    { from: CITY.SPB, to: CITY.MSK },
    { from: CITY.KZN, to: CITY.NNV },
  ] as const;

  test.describe("Маршруты LTL: наличие карточек в выдаче", () => {
    test.beforeEach(async ({ page }) => {
      await page.goto(`${STAGING_URL}ltl`, { waitUntil: "domcontentloaded" });
      await page.waitForTimeout(1500);
      await closeCookiesIfPresent(page);
    });

    for (const [i, route] of LTL_ROUTES.entries()) {
      const tcNum = String(14 + i).padStart(2, "0");
      test(`TC-${tcNum} — ${route.from.name} → ${route.to.name}`, async ({ page }) => {
        await test.step("Откуда", () =>
          pickCity(page, TEST_IDS.FROM_TRIGGER, route.from));

        await test.step("Куда", () =>
          pickCity(page, TEST_IDS.TO_TRIGGER, route.to));

        await test.step("Параметры груза", () =>
          openLtlParamsAndApply(page, [
            { length: "100", width: "80", height: "80", weight: "200" },
            { length: "60",  width: "40", height: "40", weight: "50"  },
          ]));

        await test.step("Найти", () => submitSearch(page));

        await test.step("Карточки в выдаче", () => waitForCards(page));
      });
    }
  });

  // ─── Параметрические тесты: маршруты FTL ─────────────────────────────────────

  const FTL_ROUTES = [
    { from: CITY.MSK, to: CITY.SPB },
    { from: CITY.MSK, to: CITY.KZN },
    { from: CITY.MSK, to: CITY.EKB },
    { from: CITY.SPB, to: CITY.MSK },
    { from: CITY.KZN, to: CITY.NNV },
  ] as const;

  test.describe("Маршруты FTL: наличие карточек в выдаче", () => {
    test.beforeEach(async ({ page }) => {
      await page.goto(`${STAGING_URL}ftl`, { waitUntil: "domcontentloaded" });
      await page.waitForTimeout(1500);
      await closeCookiesIfPresent(page);
    });

    for (const [i, route] of FTL_ROUTES.entries()) {
      const tcNum = String(19 + i).padStart(2, "0");
      test(`TC-${tcNum} — ${route.from.name} → ${route.to.name}`, async ({ page }) => {
        await test.step("Откуда", () =>
          pickCity(page, TEST_IDS.FROM_TRIGGER, route.from));

        await test.step("Куда", () =>
          pickCity(page, TEST_IDS.TO_TRIGGER, route.to));

        await test.step("Параметры (20т, Тент)", () =>
          openFtlParamsAndApply(page));

        await test.step("Найти", () => submitSearch(page));

        await test.step("Карточки в выдаче", () => waitForCards(page));
      });
    }
  });

  // ─── Полный флоу с авторизацией ─────────────────────────────────────────────

  test.describe("Полный флоу (с авторизацией)", () => {
    test.beforeEach(async ({ page }) => {
      await page.goto(STAGING_URL, { waitUntil: "domcontentloaded" });
      await page.waitForTimeout(1500);
      await closeCookiesIfPresent(page);
      await authorize(page);
    });

    async function runSearchFlow(page: Page) {
      await test.step("Откуда: Москва", async () => {
        await selectCity(
          page,
          TEST_IDS.FROM_TRIGGER,
          TEST_IDS.MOSCOW_SUGGESTION,
          "Москва",
        );
      });

      await test.step("Куда: Санкт-Петербург", async () => {
        await selectCity(
          page,
          TEST_IDS.TO_TRIGGER,
          TEST_IDS.SPB_SUGGESTION,
          "Санкт-Петербург",
        );
      });

      await test.step("Параметры", async () => {
        const dialog = await openParamsDialog(page);
        await fillCargoParams(dialog);
        await applyCargoParams(dialog);
      });

      await test.step("Найти + подождать 30 секунд", async () => {
        await submitSearch(page);
        await page
          .locator('[data-test-id="quote-card"]')
          .filter({
            has: page.locator("p.text-sm.leading-5.text-gray", {
              hasText: "Экспресс-доставка на следующий день",
            }),
          })
          .first()
          .waitFor({ state: "visible", timeout: 40000 });
      });

      await test.step("Фильтры доставки", async () => {
        await applyDeliveryFilters(page);
        await page.waitForTimeout(5500);
      });
    }

    // ─── Общие шаги оформления заявки (отправитель + получатель + опция) ─────────

    interface OrderStepsOpts {
      /** Запрос для поля адреса получателя */
      recipientAddressQuery?: string;
      /** Точный текст подсказки адреса получателя; если не задан — берётся первая подсказка */
      recipientAddressFullText?: string;
    }

    async function runOrderSteps(page: Page, opts: OrderStepsOpts = {}) {
      const {
        recipientAddressQuery = "Револ",
        recipientAddressFullText = "г Санкт-Петербург, шоссе Революции",
      } = opts;

      const fio = randomFioTwoWords();

      await test.step("Оформить заявку", async () => {
        await startOrder(page);
        await page.waitForTimeout(7500);
      });

      await test.step("Отправитель", async () => {
        await fillSenderInn(page, "9719074745");
        await page.waitForTimeout(5500);

        await pickCompanyByText(page, 'ООО "ОТИДО"');
        await page.waitForTimeout(5500);

        await fillSenderAddressQuery(page, "Револ");
        await page.waitForTimeout(5500);

        await pickSuggestionByFullText(page, "г Москва, пл Революции");
        await page.waitForTimeout(5500);

        await pickTomorrow(page);
        await page.waitForTimeout(5500);

        await fillSenderContacts(page, fio, "9965227112", "azat@ot.do");
        await page.waitForTimeout(5500);

        await continueFromStep1(page);
        await page.waitForTimeout(5500);
      });

      await test.step("Получатель", async () => {
        await fillRecipientAddressQuery(page, recipientAddressQuery);
        await page.waitForTimeout(5500);

        if (recipientAddressFullText) {
          await pickSuggestionByFullText(page, recipientAddressFullText);
        } else {
          await pickFirstSuggestion(page);
        }
        await page.waitForTimeout(5500);

        await fillRecipientRequisites(
          page,
          'ООО "ОТИДО"',
          fio,
          "9965227112",
          "azat@ot.do",
        );
        await page.waitForTimeout(5500);

        await continueFromStep2(page);
        await page.waitForTimeout(5500);
      });

      await test.step("Опция и отправка", async () => {
        await chooseOptionOne(page);
        await page.waitForTimeout(5500);
        await submitOrder(page);
        await page.waitForTimeout(2000);
      });
    }

    test("TC-24 — LTL: оформить заявку", async ({ page }) => {
      await runSearchFlow(page);

      await test.step("Подробнее (экспресс на следующий день)", async () => {
        await openExpressNextDayQuoteDetails(page);
      });

      await runOrderSteps(page);
    });

    // ─── TC-46: FTL — полный флоу с авторизацией ─────────────────────────────

    test("TC-25 — FTL: выбор городов, параметры ТС, поиск, фильтры, подробнее, оформить заявку", async ({
      page,
    }) => {
      await test.step("Переход на страницу FTL", async () => {
        await page.goto(`${STAGING_URL}ftl`, { waitUntil: "domcontentloaded" });
        await page.waitForTimeout(1500);
      });

      await test.step("Откуда: Москва", async () => {
        await selectCity(
          page,
          TEST_IDS.FROM_TRIGGER,
          TEST_IDS.MOSCOW_SUGGESTION,
          "Москва",
        );
      });

      await test.step("Куда: Санкт-Петербург", async () => {
        await selectCity(
          page,
          TEST_IDS.TO_TRIGGER,
          TEST_IDS.SPB_SUGGESTION,
          "Санкт-Петербург",
        );
      });

      await test.step("Параметры ТС (20т, Тент)", async () => {
        await openFtlParamsAndApply(page);
      });

      await test.step("Найти + дождаться результатов", async () => {
        await submitSearch(page);
        await page.waitForURL(/\/ftl\/search\//, { timeout: 15000 });
        try {
          const progressbar = page.getByRole("progressbar").last();
          await progressbar.waitFor({ state: "visible", timeout: 5000 });
          await progressbar.waitFor({ state: "hidden", timeout: 30000 });
        } catch {
          // progressbar не появился — продолжаем
        }
        await page.waitForTimeout(2000);
      });

      await test.step("Фильтры доставки (если доступны)", async () => {
        await applyDeliveryFiltersIfPresent(page);
        await page.waitForTimeout(5500);
      });

      await test.step("Подробнее о первом предложении", async () => {
        await openFirstQuoteDetails(page);
      });

      await runOrderSteps(page);
    });

    // ─── TC-47: AIR — полный флоу с авторизацией ─────────────────────────────

    test("TC-26 — AIR: выбор городов, параметры груза, поиск, фильтры, подробнее, оформить заявку", async ({
      page,
    }) => {
      await test.step("Переход на страницу AIR", async () => {
        await page.goto(`${STAGING_URL}air`, { waitUntil: "domcontentloaded" });
        await page.waitForTimeout(1500);
      });

      await test.step("Откуда: Москва", async () => {
        await selectCity(
          page,
          TEST_IDS.FROM_TRIGGER,
          TEST_IDS.MOSCOW_SUGGESTION,
          "Москва",
        );
      });

      // Москва → Новосибирск: реальные AIR-перевозчики есть на этом маршруте.
      // Москва → СПб результатов не даёт — слишком близко для авиа.
      // Используем pickCity: она печатает "Нов" и ждёт DaData-подсказку по ID,
      // т.к. Новосибирска нет в быстром списке (в отличие от Москвы и СПб).
      await test.step("Куда: Новосибирск", async () => {
        await pickCity(page, TEST_IDS.TO_TRIGGER, {
          name: "Новосибирск",
          suggestionId: TEST_IDS.NOVOSIBIRSK_SUGGESTION,
        });
      });

      await test.step("Параметры груза (50×50×50, 50 кг)", async () => {
        await openParamsAndFill(page, {
          length: "50",
          width: "50",
          height: "50",
          weight: "50",
        });
      });

      await test.step("Найти + дождаться результатов", async () => {
        await submitSearch(page);
        await page.waitForURL(/\/air\/search\//, { timeout: 15000 });
        try {
          const progressbar = page.getByRole("progressbar").last();
          await progressbar.waitFor({ state: "visible", timeout: 5000 });
          await progressbar.waitFor({ state: "hidden", timeout: 30000 });
        } catch {
          // progressbar не появился — продолжаем
        }
        await page.waitForTimeout(2000);
      });

      // AIR не имеет фильтров "от двери до двери" — только склад-склад
      await test.step("Дождаться карточек (вкладка 'Все')", async () => {
        await expect(
          page.getByRole("button", { name: "Подробнее" }).first(),
        ).toBeVisible({ timeout: 15000 });
      });

      await test.step("Подробнее о первом предложении", async () => {
        await openFirstQuoteDetails(page);
      });

      // AIR order-форма отличается от LTL/FTL:
      // — вместо адресного инпута: order-sender-terminal-input / order-recipient-terminal-input
      // — терминал авто-заполняется после выбора компании (ООО "ОТИДО" → Москва)
      // — шаг 3 не имеет #option-one; по умолчанию "Отправитель является заказчиком"

      const fio = randomFioTwoWords();

      await test.step("Оформить заявку", async () => {
        await startOrder(page);
        await page.waitForTimeout(7500);
      });

      await test.step("Отправитель", async () => {
        await fillSenderInn(page, "9719074745");
        await page.waitForTimeout(5500);

        await pickCompanyByText(page, 'ООО "ОТИДО"');
        await page.waitForTimeout(5500);

        // Терминал отправления авто-заполняется; если нет — берём первый доступный
        await pickFirstTerminalIfEmpty(page, TEST_IDS.ORDER_SENDER_TERMINAL_INPUT);
        await page.waitForTimeout(2000);

        await pickTomorrow(page);
        await page.waitForTimeout(5500);

        await fillSenderContacts(page, fio, "9965227112", "azat@ot.do");
        await page.waitForTimeout(5500);

        await continueFromStep1(page);
        await page.waitForTimeout(5500);
      });

      await test.step("Получатель", async () => {
        await fillRecipientRequisites(
          page,
          'ООО "ОТИДО"',
          fio,
          "9965227112",
          "azat@ot.do",
        );
        await page.waitForTimeout(5500);

        // Терминал назначения (Новосибирск) — выбираем первый доступный
        await pickFirstTerminalIfEmpty(page, TEST_IDS.ORDER_RECIPIENT_TERMINAL_INPUT);
        await page.waitForTimeout(2000);

        await continueFromStep2(page);
        await page.waitForTimeout(5500);
      });

      await test.step("Отправка заявки и проверка подтверждения", async () => {
        // Шаг 3: явно выбираем плательщика — без этого форма не сабмитится
        // (показывает alert "Выберите плательщика")
        await page
          .getByRole("radio", { name: /Отправитель является заказчиком/i })
          .first()
          .click({ force: true });
        await page.waitForTimeout(1000);

        await submitOrder(page);

        // URL не меняется — появляется модальный диалог подтверждения
        await expect(
          page.getByText("Заказ успешно оформлен!"),
        ).toBeVisible({ timeout: 20000 });
      });
    });

    // ─── TC-48: CEP — полный флоу с авторизацией ─────────────────────────────

    test("TC-27 — CEP: выбор городов, параметры коробки, поиск, подробнее, оформить заявку", async ({
      page,
    }) => {
      await test.step("Переход на страницу CEP", async () => {
        await page.goto(`${STAGING_URL}cep`, { waitUntil: "domcontentloaded" });
        await page.waitForTimeout(1500);
      });

      await test.step("Откуда: Москва", async () => {
        await selectCity(
          page,
          TEST_IDS.FROM_TRIGGER,
          TEST_IDS.MOSCOW_SUGGESTION,
          "Москва",
        );
      });

      await test.step("Куда: Санкт-Петербург", async () => {
        await selectCity(
          page,
          TEST_IDS.TO_TRIGGER,
          TEST_IDS.SPB_SUGGESTION,
          "Санкт-Петербург",
        );
      });

      await test.step("Параметры коробки (30×20×20 см, 5 кг)", async () => {
        const trigger = page.locator(byTestId(TEST_IDS.PARAMETERS_TRIGGER)).first();
        await expect(trigger).toBeVisible({ timeout: UI_TIMEOUT });
        await trigger.click({ force: true });

        // Ждём диалог курьерки по заголовку (всегда присутствует, вне зависимости от таба)
        const cepDialog = page
          .locator('[role="dialog"]')
          .filter({ hasText: "Курьерская доставка" })
          .first();
        await expect(cepDialog).toBeVisible({ timeout: 8000 });

        // Кликаем вкладку «Коробка» безусловно — она всегда есть в диалоге
        await cepDialog.getByRole("tab", { name: "Коробка" }).click();

        // Поля появляются после переключения таба — ждём первое из них
        const lengthInput = cepDialog.locator(byTestId(TEST_IDS.CEP_PARAMS_LENGTH));
        await expect(lengthInput).toBeVisible({ timeout: UI_TIMEOUT });

        await lengthInput.fill("30");
        await cepDialog.locator(byTestId(TEST_IDS.CEP_PARAMS_WIDTH)).fill("20");
        await cepDialog.locator(byTestId(TEST_IDS.CEP_PARAMS_HEIGHT)).fill("20");
        await cepDialog.locator(byTestId(TEST_IDS.CEP_PARAMS_WEIGHT)).fill("5");

        const applyBtn = cepDialog.getByRole("button", { name: /применить/i }).first();
        await applyBtn.scrollIntoViewIfNeeded();
        await applyBtn.click();
        await expect(cepDialog).toBeHidden({ timeout: UI_TIMEOUT });

        // Триггер должен отражать введённые параметры
        await expect(trigger).toContainText("5 кг");
      });

      await test.step("Найти + дождаться результатов", async () => {
        await submitSearch(page);
        await page.waitForURL(/\/cep\/search\//, { timeout: 15000 });
        try {
          const progressbar = page.getByRole("progressbar").last();
          await progressbar.waitFor({ state: "visible", timeout: 5000 });
          await progressbar.waitFor({ state: "hidden", timeout: 30000 });
        } catch {
          // progressbar не появился — продолжаем
        }
        await page.waitForTimeout(2000);
      });

      await test.step("Дождаться карточки тарифа", async () => {
        await expect(
          page.locator(byTestId(TEST_IDS.QUOTE_CARD)).first(),
        ).toBeVisible({ timeout: 40000 });
      });

      await test.step("Подробнее о первом предложении", async () => {
        await openFirstQuoteDetails(page);
      });

      const fio = randomFioTwoWords();

      await test.step("Оформить заявку", async () => {
        await startOrder(page);
        await page.waitForURL(/\/cep\/order\//, { timeout: 15000 });
        await page.waitForTimeout(3000);
      });

      await test.step("Шаг 1 — Отправитель (адрес «от двери»)", async () => {
        await fillSenderInn(page, "9719074745");
        await page.waitForTimeout(5500);

        await pickCompanyByText(page, 'ООО "ОТИДО"');
        await page.waitForTimeout(5500);

        await fillSenderAddressQuery(page, "Револ");
        await page.waitForTimeout(5500);

        await pickSuggestionByFullText(page, "г Москва, пл Революции");
        await page.waitForTimeout(5500);

        await pickTomorrow(page);
        await page.waitForTimeout(5500);

        await fillSenderContacts(page, fio, "9965227112", "azat@ot.do");
        await page.waitForTimeout(5500);

        await continueFromStep1(page);
        await page.waitForTimeout(5500);
      });

      await test.step("Шаг 2 — Получатель (адрес «до двери»)", async () => {
        await fillRecipientAddressQuery(page, "Невский");
        await page.waitForTimeout(5500);

        await pickFirstSuggestion(page);
        await page.waitForTimeout(5500);

        await fillRecipientRequisites(
          page,
          'ООО "ОТИДО"',
          fio,
          "9965227112",
          "azat@ot.do",
        );
        await page.waitForTimeout(5500);

        await continueFromStep2(page);
        await page.waitForTimeout(5500);
      });

      await test.step("Шаг 3 — Заказчик и отправка", async () => {
        await page
          .getByRole("radio", { name: /Отправитель является заказчиком/i })
          .first()
          .click({ force: true });
        await page.waitForTimeout(1000);

        await submitOrder(page);

        await expect(
          page.getByText("Заказ успешно оформлен!"),
        ).toBeVisible({ timeout: 20000 });
      });
    });
  });

  // ─── Operations Portal — обработка заказов ───────────────────────────────

  const OPERATIONS_URL = "https://staging.operations.otdo.net";
  const OPERATIONS_EMAIL = "admin@carrier.com";
  const OPERATIONS_PASSWORD = "v4N8yeW4Ky4SAtg";

  async function loginToOperations(page: Page) {
    await page.goto(`${OPERATIONS_URL}/login`, { waitUntil: "domcontentloaded" });
    await page.getByRole("textbox", { name: "Email" }).fill(OPERATIONS_EMAIL);
    await page.locator('input[type="password"]').fill(OPERATIONS_PASSWORD);
    await page.getByRole("button", { name: "Войти" }).click();
    await page.waitForURL(/\/order/, { timeout: 15000 });
  }

  async function goToOrdersList(page: Page) {
    await page.goto(`${OPERATIONS_URL}/order?pageSize=200&currentPage=1`, {
      waitUntil: "domcontentloaded",
    });
    // Ждём появления таблицы заказов
    await expect(page.getByRole("table").first()).toBeVisible({ timeout: 10000 });
  }

  /** Загружает старые заказы (сортировка по дате создания ASC, 3-я страница).
   *  Используется в TC-53: старые неподтверждённые заказы не затрагиваются TC-49–52,
   *  которые подтверждают только свежесозданные заказы. */
  async function goToOldOrdersForCancel(page: Page) {
    // sorts[0][field]=createdAt&sorts[0][direction]=asc — от старых к новым
    await page.goto(
      `${OPERATIONS_URL}/order?pageSize=50&currentPage=3&sorts%5B0%5D%5Bfield%5D=createdAt&sorts%5B0%5D%5Bdirection%5D=asc`,
      { waitUntil: "domcontentloaded" },
    );
    await expect(page.getByRole("table").first()).toBeVisible({ timeout: 10000 });
  }

  /** Находит первую неподтверждённую строку («Нет») в статусе «Создан» —
   *  только для таких заказов доступен пункт «Подтвердить» в меню «Действия». */
  async function openFirstUnconfirmedOrder(page: Page, loadType: string): Promise<string> {
    const row = page
      .getByRole("row")
      .filter({ hasText: loadType })
      .filter({ hasText: "Создан" })
      .filter({ hasText: "Нет" })
      .first();

    await expect(row).toBeVisible({ timeout: 10000 });
    await row.click();
    await page.waitForURL(/\/order\/show\//, { timeout: 10000 });
    return page.url();
  }

  /** Находит первую строку в статусе «Создан» (любую, в т.ч. уже подтверждённую) —
   *  пункт «Отменить» доступен для всех «Создан»-заказов. */
  async function openFirstCreatedOrder(page: Page, loadType: string): Promise<string> {
    const row = page
      .getByRole("row")
      .filter({ hasText: loadType })
      .filter({ hasText: "Создан" })
      .first();

    await expect(row).toBeVisible({ timeout: 10000 });
    await row.click();
    await page.waitForURL(/\/order\/show\//, { timeout: 10000 });
    return page.url();
  }

  /** Нажимает «Действия» → «Подтвердить», подтверждает диалог,
   *  проверяет что заказ перешёл в статус «Подтверждён». */
  async function confirmCurrentOrder(page: Page) {
    await page.getByRole("button", { name: "Действия" }).click();
    const confirmItem = page.getByRole("menuitem", { name: "Подтвердить" });
    await expect(confirmItem).toBeVisible({ timeout: 5000 });
    await confirmItem.click();

    const dialog = page.getByRole("alertdialog");
    await expect(dialog).toBeVisible({ timeout: 5000 });
    await dialog.getByRole("button", { name: "Подтвердить" }).click();

    // Статус «Подтвержден» появляется в шапке заказа
    await expect(
      page.getByText("Подтвержден", { exact: true }).first(),
    ).toBeVisible({ timeout: 10000 });
  }

  /** Нажимает «Действия» → «Отменить», подтверждает диалог,
   *  проверяет что заказ перешёл в статус «Отменён». */
  async function cancelCurrentOrder(page: Page) {
    await page.getByRole("button", { name: "Действия" }).click();
    const cancelItem = page.getByRole("menuitem", { name: "Отменить" });
    await expect(cancelItem).toBeVisible({ timeout: 5000 });
    await cancelItem.click();

    const dialog = page.getByRole("alertdialog");
    await expect(dialog).toBeVisible({ timeout: 5000 });
    await dialog.getByRole("button", { name: "Отменить" }).click();

    // Статус «Отменен» появляется в шапке заказа
    await expect(
      page.getByText("Отменен").first(),
    ).toBeVisible({ timeout: 10000 });
  }

  test.describe("Operations Portal — обработка заказов", () => {
    test.use({ viewport: { width: 1920, height: 1080 } });
    // Тесты меняют состояние данных — выполняем строго последовательно
    test.describe.configure({ mode: "serial", timeout: 120000 });

    test.beforeEach(async ({ context, page }) => {
      await context.route(
        /https?:\/\/(mc\.yandex\.(ru|com)|mc\.webvisor\.org)\//i,
        async (route) => route.abort(),
      );
      await loginToOperations(page);
      await goToOrdersList(page);
    });

    // ─── TC-49: подтвердить — Курьерская доставка ────────────────────────────

    test("TC-28 — Operations: подтвердить заказ «Курьерская доставка»", async ({ page }) => {
      await test.step("Открыть первый неподтверждённый «Создан» — Курьерская доставка", async () => {
        await openFirstUnconfirmedOrder(page, "Курьерская доставка");
      });

      await test.step("Подтвердить заказ через меню «Действия»", async () => {
        await confirmCurrentOrder(page);
      });
    });

    // ─── TC-50: подтвердить — Выделенный транспорт ───────────────────────────

    test("TC-29 — Operations: подтвердить заказ «Выделенный транспорт»", async ({ page }) => {
      await test.step("Открыть первый неподтверждённый «Создан» — Выделенный транспорт", async () => {
        await openFirstUnconfirmedOrder(page, "Выделенный транспорт");
      });

      await test.step("Подтвердить заказ через меню «Действия»", async () => {
        await confirmCurrentOrder(page);
      });
    });

    // ─── TC-51: подтвердить — Сборный груз ───────────────────────────────────

    test("TC-30 — Operations: подтвердить заказ «Сборный груз»", async ({ page }) => {
      await test.step("Открыть первый неподтверждённый «Создан» — Сборный груз", async () => {
        await openFirstUnconfirmedOrder(page, "Сборный груз");
      });

      await test.step("Подтвердить заказ через меню «Действия»", async () => {
        await confirmCurrentOrder(page);
      });
    });

    // ─── TC-52: подтвердить — Авиаперевозки ──────────────────────────────────

    test("TC-31 — Operations: подтвердить заказ «Авиаперевозки»", async ({ page }) => {
      await test.step("Открыть первый неподтверждённый «Создан» — Авиаперевозки", async () => {
        await openFirstUnconfirmedOrder(page, "Авиаперевозки");
      });

      await test.step("Подтвердить заказ через меню «Действия»", async () => {
        await confirmCurrentOrder(page);
      });
    });

    // ─── TC-53: отменить 2 заказа ────────────────────────────────────────────
    // Используем старые заказы (старше текущего прогона), чтобы не конфликтовать
    // с TC-49–52, которые подтверждают только свежесозданные заказы.
    // Старые «Сборный груз» и «Выделенный транспорт» «Нет» стабильно присутствуют
    // в базе (orders ~700-й серии, март 2026).

    test("TC-32 — Operations: отменить 2 заказа (Выделенный транспорт + Сборный груз)", async ({ page }) => {
      await test.step("Перейти к старым неподтверждённым заказам", async () => {
        await goToOldOrdersForCancel(page);
      });

      await test.step("Отменить 1-й заказ — Выделенный транспорт (старый)", async () => {
        await openFirstUnconfirmedOrder(page, "Выделенный транспорт");
        await cancelCurrentOrder(page);
      });

      await test.step("Вернуться к старым заказам", async () => {
        await goToOldOrdersForCancel(page);
      });

      await test.step("Отменить 2-й заказ — Сборный груз (старый)", async () => {
        await openFirstUnconfirmedOrder(page, "Сборный груз");
        await cancelCurrentOrder(page);
      });
    });
  });

  // ─── Admin Portal — полный цикл обработки заказа ─────────────────────────

  const ADMIN_URL = "https://staging.admin.otdo.net";
  const ADMIN_EMAIL = "admin@carrier.com";
  const ADMIN_PASSWORD = "v4N8yeW4Ky4SAtg";

  async function loginToAdmin(page: Page) {
    await page.goto(`${ADMIN_URL}/`, { waitUntil: "domcontentloaded" });
    await page.getByRole("textbox", { name: "Введите почту" }).fill(ADMIN_EMAIL);
    await page.getByRole("textbox", { name: "Введите пароль" }).fill(ADMIN_PASSWORD);
    await page.getByRole("button", { name: "Войти в систему" }).click();
    await page.waitForURL(/\/dashboard/, { timeout: 15000 });
  }

  async function openFirstAdminOrder(page: Page, loadType: string): Promise<string> {
    await page.goto(`${ADMIN_URL}/order`, { waitUntil: "domcontentloaded" });
    await expect(page.getByRole("table").first()).toBeVisible({ timeout: 10000 });

    const row = page
      .getByRole("row")
      .filter({ hasText: loadType })
      .filter({ hasText: "Ожидает" })
      .first();

    await expect(row).toBeVisible({ timeout: 10000 });
    await row.click();
    await page.waitForURL(/\/order\/show\//, { timeout: 10000 });
    return page.url();
  }

  async function acceptOrder(page: Page) {
    const btn = page.getByRole("button", { name: "Принять в обработку" });
    await expect(btn).toBeVisible({ timeout: UI_TIMEOUT });
    await btn.click();
    await expect(
      page.getByRole("button", { name: "Оформить заказ" }),
    ).toBeVisible({ timeout: 10000 });
  }

  async function placeOrder(page: Page) {
    await page.getByRole("button", { name: "Оформить заказ" }).click();

    // Читаем сумму «Итого» из диалога оформления
    const totalSpan = page.locator(".flex.justify-between.pt-2 span:last-child");
    await expect(totalSpan).toBeVisible({ timeout: 5000 });
    const totalText = (await totalSpan.textContent()) ?? "";
    const amount = totalText.replace(/\D/g, "");

    await page.locator('input[name="realCost"]').fill(amount);
    await page.getByRole("button", { name: "Подтвердить оформления" }).click();

    await expect(
      page.getByRole("button", { name: "Начать исполнение заказа" }),
    ).toBeVisible({ timeout: 10000 });
  }

  async function startExecution(page: Page) {
    await page.getByRole("button", { name: "Начать исполнение заказа" }).click();
    await expect(
      page.getByRole("button", { name: "+ Добавить промежуточный статус" }),
    ).toBeVisible({ timeout: 10000 });
  }

  /** Добавляет промежуточный статус.
   *  Если withDate=true — кликает кнопку даты и выбирает сегодня.
   *  Нажимает кнопку с иконкой «галочка» (lucide-check). */
  async function addIntermediateStatus(page: Page, statusText: string, withDate: boolean) {
    await page.getByRole("button", { name: "+ Добавить промежуточный статус" }).click();

    const statusInput = page.getByRole("textbox", { name: "Введите статус" });
    await expect(statusInput).toBeVisible({ timeout: UI_TIMEOUT });
    await statusInput.fill(statusText);

    if (withDate) {
      // Кнопка даты показывает «дд.мм.гг» когда не выбрана
      const dateBtn = page.getByRole("button", { name: "дд.мм.гг" });
      await expect(dateBtn).toBeVisible({ timeout: UI_TIMEOUT });
      await dateBtn.click();

      // В календаре выбираем первую доступную (не disabled) дату
      const calendar = page.getByRole("dialog");
      await expect(calendar).toBeVisible({ timeout: 5000 });
      const todayBtn = calendar
        .getByRole("button")
        .filter({ hasNot: page.locator("[disabled]") })
        .filter({ hasNotText: /следующий|предыдущий|next|prev/i })
        .first();
      await expect(todayBtn).toBeVisible({ timeout: 3000 });
      await todayBtn.click();
      await expect(calendar).toBeHidden({ timeout: 3000 }).catch(() => {});
    }

    // Кликаем кнопку «галочка» (svg с классом lucide-check) — глобальный поиск
    const checkBtn = page.locator("button").filter({
      has: page.locator("svg.lucide-check"),
    });
    await expect(checkBtn).toBeEnabled({ timeout: UI_TIMEOUT });
    await checkBtn.click();

    // Убеждаемся, что статус появился в списке
    await expect(page.getByText(statusText, { exact: true }).first()).toBeVisible({
      timeout: 5000,
    });
  }

  async function finishExecution(page: Page) {
    await page.getByRole("button", { name: "Завершить исполнение заказа" }).click();
    await expect(page.getByText("Выполнен").first()).toBeVisible({ timeout: 10000 });
  }

  test.describe("Admin Portal — полный цикл заказа", () => {
    test.use({ viewport: { width: 1920, height: 1080 } });
    test.describe.configure({ mode: "serial", timeout: 180000 });

    test.beforeEach(async ({ context, page }) => {
      await context.route(
        /https?:\/\/(mc\.yandex\.(ru|com)|mc\.webvisor\.org)\//i,
        async (route) => route.abort(),
      );
      await loginToAdmin(page);
    });

    // ─── TC-54: Выделенный транспорт ─────────────────────────────────────────

    test("TC-33 — Admin: полный цикл заказа «Выделенный транспорт»", async ({ page }) => {
      await test.step("Открыть первый «Ожидает» — Выделенный транспорт", async () => {
        await openFirstAdminOrder(page, "Выделенный транспорт");
      });

      await test.step("Принять в обработку", async () => {
        await acceptOrder(page);
      });

      await test.step("Оформить заказ (сумма = Итого)", async () => {
        await placeOrder(page);
      });

      await test.step("Начать исполнение заказа", async () => {
        await startExecution(page);
      });

      await test.step("Промежуточный статус: autotest1", async () => {
        await addIntermediateStatus(page, "autotest1", false);
      });

      await test.step("Промежуточный статус: autotest2 с датой", async () => {
        await addIntermediateStatus(page, "autotest2", true);
      });

      await test.step("Завершить исполнение заказа", async () => {
        await finishExecution(page);
      });
    });

    // ─── TC-55: Авиаперевозки ─────────────────────────────────────────────────

    test("TC-34 — Admin: полный цикл заказа «Авиаперевозки»", async ({ page }) => {
      await test.step("Открыть первый «Ожидает» — Авиаперевозки", async () => {
        await openFirstAdminOrder(page, "Авиаперевозки");
      });

      await test.step("Принять в обработку", async () => {
        await acceptOrder(page);
      });

      await test.step("Оформить заказ (сумма = Итого)", async () => {
        await placeOrder(page);
      });

      await test.step("Начать исполнение заказа", async () => {
        await startExecution(page);
      });

      await test.step("Промежуточный статус: autotest1", async () => {
        await addIntermediateStatus(page, "autotest1", false);
      });

      await test.step("Промежуточный статус: autotest2 с датой", async () => {
        await addIntermediateStatus(page, "autotest2", true);
      });

      await test.step("Завершить исполнение заказа", async () => {
        await finishExecution(page);
      });
    });
  });
});
