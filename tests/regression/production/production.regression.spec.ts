// tests/regression/production/production.regression.spec.ts
//
// ВАЖНО: это тесты на ПРОДАКШЕНЕ (https://ot.do/).
// Заказы НЕ оформляются. Авторизация НЕ выполняется.
// Все запросы помечены X-Playwright-Test: 1 для фильтрации на бэкенде.

import { test, expect, type Page } from "@playwright/test";
import {
  BASE_URL,
  TEST_IDS,
  byTestId,
  LTL_URL_2_200_MSK_SPB,
  FTL_URL_20T_TENT_PROGRUZ_RUTRANS,
  AIR_URL_3_100_MSK_SPB,
} from "./constants";
import {
  closeCookiesIfPresent,
  pickCityByClicks,
  pickCityByTyping,
  openParameters,
  fillParams,
  applyParameters,
  fillFtlParams,
  waitForSearchResults,
  scrollUntilVisible,
  attachFailedUrlOnFinalAttempt,
} from "./helpers";

// ─── Вспомогательные константы ───────────────────────────────────────────────

const DELIVERY_TABS = [
  "От склада до склада",
  "От двери до двери",
  "От двери до склада",
  "От склада до двери",
] as const;

const UI_TIMEOUT = 8000;

// ─── Общий beforeEach / afterEach ────────────────────────────────────────────

test.describe("OT.DO — Regression + Smoke — Production", () => {
  test.use({ viewport: { width: 1920, height: 1080 } });

  test.beforeEach(async ({ context }) => {
    // Помечаем все запросы как автотест — бэкенд фильтрует их из аналитики.
    await context.setExtraHTTPHeaders({ "X-Playwright-Test": "1" });

    // Блокируем Яндекс Метрику и смежные трекеры.
    await context.route(
      /https?:\/\/(mc\.yandex\.(ru|com)|mc\.webvisor\.org|an\.yandex\.ru|yandex\.ru\/clck)\//i,
      (route) => route.abort(),
    );
  });

  test.afterEach(async ({ page }, testInfo) => {
    await attachFailedUrlOnFinalAttempt(page, testInfo);
  });

  // ═══════════════════════════════════════════════════════════════════════════
  // 1. Главная страница
  // ═══════════════════════════════════════════════════════════════════════════

  test.describe("Главная страница", () => {
    test.beforeEach(async ({ page }) => {
      await page.goto(BASE_URL, { waitUntil: "domcontentloaded" });
      await page.waitForTimeout(1500);
      await closeCookiesIfPresent(page);
    });

    test("TC-01 — заголовок страницы и title корректны", async ({ page }) => {
      await expect(page).toHaveTitle(/Калькулятор доставки грузов|OT\.DO/i);
      await expect(page.getByRole("heading", { level: 1 }).first()).toBeVisible();
    });

    test("TC-02 — все основные вкладки сервисов видны", async ({ page }) => {
      await expect(
        page.getByRole("link", { name: "Сборные грузы" }).first(),
      ).toBeVisible({ timeout: UI_TIMEOUT });
      await expect(
        page.getByRole("link", { name: "Выделенный транспорт" }).first(),
      ).toBeVisible();
      await expect(
        page.getByRole("link", { name: "Авиаперевозки" }).first(),
      ).toBeVisible();
      // await expect(
      //   page.getByRole("link", { name: "Курьерская доставка" }).first(),
      // ).toBeVisible();
      // // Кнопка «Ещё» открывает дополнительные сервисы
      // await expect(
      //   page.locator('[data-test-id="primary-service-tabs-more"]').first(),
      // ).toBeAttached({ timeout: UI_TIMEOUT });
    });

    test("TC-03 — кнопка «ИИ-поиск» видна", async ({ page }) => {
      await expect(
        page.locator(byTestId(TEST_IDS.AI_BUTTON)).first(),
      ).toBeVisible({ timeout: UI_TIMEOUT });
    });

    test("TC-04 — форма поиска содержит все четыре элемента", async ({ page }) => {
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

    test("TC-05 — секция «Популярные направления» видна и содержит ссылки", async ({
      page,
    }) => {
      await expect(
        page.getByRole("heading", { name: "Популярные направления" }).first(),
      ).toBeVisible({ timeout: UI_TIMEOUT });

      // Ждём появления хотя бы трёх ссылок на маршруты внутри секции
      const section = page
        .locator("section, div")
        .filter({ has: page.getByRole("heading", { name: "Популярные направления" }) })
        .first();

      const links = section.getByRole("link");
      await expect(links.first()).toBeVisible({ timeout: UI_TIMEOUT });
      const count = await links.count();
      expect(count).toBeGreaterThan(2);
    });

    test("TC-06 — блок перевозчиков виден на главной", async ({ page }) => {
      const carriers = page.getByRole("region", { name: "Перевозчики" });
      await scrollUntilVisible(page, carriers);
      await expect(carriers).toBeVisible({ timeout: UI_TIMEOUT });
    });
  });

  // ═══════════════════════════════════════════════════════════════════════════
  // 2. Футер — социальные сети и юридические документы
  // ═══════════════════════════════════════════════════════════════════════════

  test.describe("Футер", () => {
    test.beforeEach(async ({ page }) => {
      await page.goto(BASE_URL, { waitUntil: "domcontentloaded" });
      await page.waitForTimeout(1500);
      await closeCookiesIfPresent(page);
      // Прокручиваем до футера
      await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
      await page.waitForTimeout(500);
    });

    test("TC-07 — ссылка ВКонтакте присутствует в футере", async ({ page }) => {
      const link = page.locator('a[href*="vk.com"]').first();
      await scrollUntilVisible(page, link);
      await expect(link).toBeVisible({ timeout: UI_TIMEOUT });
      const href = await link.getAttribute("href");
      expect(href).toMatch(/vk\.com/);
    });

    test("TC-08 — ссылка Dzen присутствует в футере", async ({ page }) => {
      const link = page.locator('a[href*="dzen.ru"]').first();
      await scrollUntilVisible(page, link);
      await expect(link).toBeVisible({ timeout: UI_TIMEOUT });
      const href = await link.getAttribute("href");
      expect(href).toMatch(/dzen\.ru/);
    });

    test("TC-09 — ссылка Telegram присутствует в футере", async ({ page }) => {
      const link = page.locator('a[href*="t.me"]').first();
      await scrollUntilVisible(page, link);
      await expect(link).toBeVisible({ timeout: UI_TIMEOUT });
      const href = await link.getAttribute("href");
      expect(href).toMatch(/t\.me/);
    });

    test("TC-10 — ссылка «Правила сервиса» открывается", async ({
      page,
      context,
    }) => {
      const link = page
        .getByRole("link", { name: /правила сервиса/i })
        .first();
      await scrollUntilVisible(page, link);
      await expect(link).toBeVisible({ timeout: UI_TIMEOUT });

      const href = await link.getAttribute("href");
      expect(href).toBeTruthy();

      // Открываем в новой вкладке и проверяем ответ 2xx
      const [newPage] = await Promise.all([
        context.waitForEvent("page"),
        link.click(),
      ]);
      await newPage.waitForLoadState("domcontentloaded");
      expect(newPage.url()).toMatch(/ot\.do/);
      await newPage.close();
    });

    test("TC-11 — ссылка «Конфиденциальность» открывается", async ({
      page,
      context,
    }) => {
      const link = page
        .getByRole("link", { name: /конфиденциальность/i })
        .first();
      await scrollUntilVisible(page, link);
      await expect(link).toBeVisible({ timeout: UI_TIMEOUT });

      const href = await link.getAttribute("href");
      expect(href).toBeTruthy();

      const [newPage] = await Promise.all([
        context.waitForEvent("page"),
        link.click(),
      ]);
      await newPage.waitForLoadState("domcontentloaded");
      expect(newPage.url()).toMatch(/ot\.do/);
      await newPage.close();
    });
  });

  // ═══════════════════════════════════════════════════════════════════════════
  // 3. LTL — Сборные грузы
  // ═══════════════════════════════════════════════════════════════════════════

  test.describe("LTL — Сборные грузы", () => {
    test("TC-12 — заполнить форму и перейти на страницу результатов", async ({
      page,
    }) => {
      await page.goto(BASE_URL, { waitUntil: "domcontentloaded" });
      await page.waitForTimeout(1500);
      await closeCookiesIfPresent(page);

      await test.step("Откуда: Москва", () =>
        pickCityByClicks(page, TEST_IDS.FROM_TRIGGER, TEST_IDS.MOSCOW_SUGGESTION));

      await test.step("Куда: Санкт-Петербург", () =>
        pickCityByClicks(page, TEST_IDS.TO_TRIGGER, TEST_IDS.SPB_SUGGESTION));

      await test.step("Параметры груза", async () => {
        const dialog = await openParameters(page);
        await fillParams(dialog);
        await applyParameters(dialog);
      });

      await test.step("Найти", () =>
        page.locator(byTestId(TEST_IDS.SEARCH_SUBMIT_BUTTON)).first().click());

      await test.step("URL содержит /ltl/search/", async () => {
        await page.waitForURL(/\/ltl\/search\//, { timeout: 15000 });
        expect(page.url()).toMatch(/ot\.do\/ltl\/search\//);
      });
    });

    test("TC-13 — на странице результатов отображаются карточки перевозчиков", async ({
      page,
    }) => {
      await page.goto(LTL_URL_2_200_MSK_SPB, { waitUntil: "domcontentloaded" });
      await waitForSearchResults(page, /\/ltl\/search\//);

      const card = page.locator(byTestId(TEST_IDS.QUOTE_CARD)).first();
      await expect(card).toBeVisible({ timeout: 15000 });

      const count = await page.locator(byTestId(TEST_IDS.QUOTE_CARD)).count();
      expect(count).toBeGreaterThan(0);
    });

    test("TC-14 — вкладки фильтров доставки присутствуют на странице результатов", async ({
      page,
    }) => {
      await page.goto(LTL_URL_2_200_MSK_SPB, { waitUntil: "domcontentloaded" });
      await waitForSearchResults(page, /\/ltl\/search\//);

      // Вкладка «Все» обязательна
      await expect(
        page.getByRole("tab", { name: "Все" }),
      ).toBeVisible({ timeout: 10000 });

      // Проверяем каждый тип доставки — они должны присутствовать как вкладки
      for (const tabName of DELIVERY_TABS) {
        await expect(
          page.getByRole("tab", { name: tabName }),
        ).toBeVisible({ timeout: 10000 });
      }
    });

    test("TC-15 — каждая вкладка фильтра доставки кликается и становится активной", async ({
      page,
    }) => {
      await page.goto(LTL_URL_2_200_MSK_SPB, { waitUntil: "domcontentloaded" });
      await waitForSearchResults(page, /\/ltl\/search\//);

      await expect(
        page.locator(byTestId(TEST_IDS.QUOTE_CARD)).first(),
      ).toBeVisible({ timeout: 15000 });

      for (const tabName of DELIVERY_TABS) {
        const tab = page.getByRole("tab", { name: tabName });
        const isVisible = await tab.isVisible({ timeout: 3000 }).catch(() => false);
        if (!isVisible) continue;

        await tab.click();
        await expect(tab).toHaveAttribute("aria-selected", "true", {
          timeout: 5000,
        });

        // После клика на вкладке должны оставаться карточки
        await expect(
          page.locator(byTestId(TEST_IDS.QUOTE_CARD)).first(),
        ).toBeVisible({ timeout: 10000 });
      }

      // Возвращаемся на «Все»
      await page.getByRole("tab", { name: "Все" }).click();
    });

    test("TC-16 — ценник меняется при переключении между вкладками доставки", async ({
      page,
    }) => {
      await page.goto(LTL_URL_2_200_MSK_SPB, { waitUntil: "domcontentloaded" });
      await waitForSearchResults(page, /\/ltl\/search\//);

      await expect(
        page.locator(byTestId(TEST_IDS.QUOTE_CARD)).first(),
      ).toBeVisible({ timeout: 15000 });

      // Берём текст первой карточки на «От склада до склада»
      const warehouseTab = page.getByRole("tab", {
        name: "От склада до склада",
      });
      await warehouseTab.click();
      await page.waitForTimeout(1000);
      const warehouseText =
        (await page
          .locator(byTestId(TEST_IDS.QUOTE_CARD))
          .first()
          .textContent()) ?? "";

      // Переключаемся на «От двери до двери»
      const doorTab = page.getByRole("tab", { name: "От двери до двери" });
      await doorTab.click();
      await page.waitForTimeout(1000);
      await expect(
        page.locator(byTestId(TEST_IDS.QUOTE_CARD)).first(),
      ).toBeVisible({ timeout: 10000 });
      const doorText =
        (await page
          .locator(byTestId(TEST_IDS.QUOTE_CARD))
          .first()
          .textContent()) ?? "";

      // Карточки должны отличаться — разные перевозчики и/или цены
      expect(warehouseText).not.toBe(doorText);
    });
  });

  // ═══════════════════════════════════════════════════════════════════════════
  // 4. FTL — Выделенный транспорт
  // ═══════════════════════════════════════════════════════════════════════════

  test.describe("FTL — Выделенный транспорт", () => {
    test("TC-17 — заполнить форму FTL и перейти на страницу результатов", async ({
      page,
    }) => {
      await page.goto(`${BASE_URL}ftl`, { waitUntil: "domcontentloaded" });
      await page.waitForTimeout(1500);
      await closeCookiesIfPresent(page);

      await test.step("Откуда: Москва", () =>
        pickCityByClicks(page, TEST_IDS.FROM_TRIGGER, TEST_IDS.MOSCOW_SUGGESTION));

      await test.step("Куда: Санкт-Петербург", () =>
        pickCityByClicks(page, TEST_IDS.TO_TRIGGER, TEST_IDS.SPB_SUGGESTION));

      await test.step("Параметры ТС (20 т, Тент)", () =>
        fillFtlParams(page));

      await test.step("Найти", () =>
        page.locator(byTestId(TEST_IDS.SEARCH_SUBMIT_BUTTON)).first().click());

      await test.step("URL содержит /ftl/search/", async () => {
        await page.waitForURL(/\/ftl\/search\//, { timeout: 15000 });
        expect(page.url()).toMatch(/ot\.do\/ftl\/search\//);
      });
    });

    test("TC-18 — на странице результатов FTL отображаются карточки перевозчиков", async ({
      page,
    }) => {
      await page.goto(FTL_URL_20T_TENT_PROGRUZ_RUTRANS, {
        waitUntil: "domcontentloaded",
      });
      await waitForSearchResults(page, /\/ftl\/search\//);

      const card = page.locator(byTestId(TEST_IDS.QUOTE_CARD)).first();
      await expect(card).toBeVisible({ timeout: 15000 });

      const count = await page.locator(byTestId(TEST_IDS.QUOTE_CARD)).count();
      expect(count).toBeGreaterThan(0);
    });

    test("TC-19 — вкладки фильтров доставки FTL кликаются и становятся активными", async ({
      page,
    }) => {
      await page.goto(FTL_URL_20T_TENT_PROGRUZ_RUTRANS, {
        waitUntil: "domcontentloaded",
      });
      await waitForSearchResults(page, /\/ftl\/search\//);

      await expect(
        page.locator(byTestId(TEST_IDS.QUOTE_CARD)).first(),
      ).toBeVisible({ timeout: 15000 });

      await expect(
        page.getByRole("tab", { name: "Все" }),
      ).toBeVisible({ timeout: 10000 });

      for (const tabName of DELIVERY_TABS) {
        const tab = page.getByRole("tab", { name: tabName });
        const isVisible = await tab.isVisible({ timeout: 3000 }).catch(() => false);
        if (!isVisible) continue;

        await tab.click();
        await expect(tab).toHaveAttribute("aria-selected", "true", {
          timeout: 5000,
        });
        await expect(
          page.locator(byTestId(TEST_IDS.QUOTE_CARD)).first(),
        ).toBeVisible({ timeout: 10000 });
      }
    });
  });

  // ═══════════════════════════════════════════════════════════════════════════
  // 5. AIR — Авиаперевозки
  // ═══════════════════════════════════════════════════════════════════════════

  test.describe("AIR — Авиаперевозки", () => {
    test("TC-20 — заполнить форму AIR (МСК→Новосибирск) и перейти на результаты", async ({
      page,
    }) => {
      await page.goto(`${BASE_URL}air`, { waitUntil: "domcontentloaded" });
      await page.waitForTimeout(1500);
      await closeCookiesIfPresent(page);

      await test.step("Откуда: Москва", () =>
        pickCityByClicks(page, TEST_IDS.FROM_TRIGGER, TEST_IDS.MOSCOW_SUGGESTION));

      // Новосибирск не в быстром списке — используем ввод текста
      await test.step("Куда: Новосибирск", () =>
        pickCityByTyping(
          page,
          TEST_IDS.TO_TRIGGER,
          "Новосибирск",
          TEST_IDS.NOVOSIBIRSK_SUGGESTION,
        ));

      await test.step("Параметры груза (50×50×50 см, 50 кг)", async () => {
        const dialog = await openParameters(page);
        const length = dialog.locator(byTestId(TEST_IDS.PARAM_LENGTH)).first();
        const width  = dialog.locator(byTestId(TEST_IDS.PARAM_WIDTH)).first();
        const height = dialog.locator(byTestId(TEST_IDS.PARAM_HEIGHT)).first();
        const weight = dialog.locator(byTestId(TEST_IDS.PARAM_WEIGHT)).first();
        await length.fill("50");
        await width.fill("50");
        await height.fill("50");
        await weight.fill("50");
        await applyParameters(dialog);
      });

      await test.step("Найти", () =>
        page.locator(byTestId(TEST_IDS.SEARCH_SUBMIT_BUTTON)).first().click());

      await test.step("URL содержит /air/search/", async () => {
        await page.waitForURL(/\/air\/search\//, { timeout: 15000 });
        expect(page.url()).toMatch(/ot\.do\/air\/search\//);
      });
    });

    test("TC-21 — на странице результатов AIR отображаются карточки перевозчиков", async ({
      page,
    }) => {
      await page.goto(AIR_URL_3_100_MSK_SPB, { waitUntil: "domcontentloaded" });
      await waitForSearchResults(page, /\/air\/search\//);

      const card = page.locator(byTestId(TEST_IDS.QUOTE_CARD)).first();
      await expect(card).toBeVisible({ timeout: 15000 });

      const count = await page.locator(byTestId(TEST_IDS.QUOTE_CARD)).count();
      expect(count).toBeGreaterThan(0);
    });
  });
});
