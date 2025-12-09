// tests/service/regression/routes/routesProductionTests.spec.ts

/**
 * Production-тесты маршрутов ot.do.
 *
 * Что здесь проверяем:
 *  - LTL:
 *    - для набора маршрутов (LTL_TEST_ROUTES) и базового набора ТК
 *      (LTL_CARRIERS_UNDER_TEST) убеждаемся, что в выдаче появляются логотипы;
 *    - отдельный спец-маршрут Новомосковск → Иркутск для КИТ/Возовоз;
 *    - отдельный маршрут Москва → Новосибирск — массовая проверка логотипов.
 *
 *  - FTL (CLEVER, 1.5т Тент):
 *    - для выборки маршрутов из Excel убеждаемся, что в выдаче появляется
 *      карточка перевозчика с логотипом "КЛЕВЕР ЛОГИСТИК".
 *
 * Как добавить новую ТК или маршрут (LTL):
 *  1) Открыть tests/service/regression/routes/constants.ts.
 *  2) Добавить/обновить записи:
 *     - CARRIER_LOGO_ALT;
 *     - LTL_TEST_ROUTES / CARRIER_SPECIFIC_ROUTES / LTL_CARRIERS_UNDER_TEST;
 *  3) (Опционально) Добавить отдельный тест ниже, если маршрут "особенный".
 */

import { test, expect, Page } from "@playwright/test";
import { openProductionRoot } from "../../../common/env";
import {
  LTL_TEST_ROUTES,
  CARRIER_LOGO_ALT,
  getCarriersForRoute,
  NOVOMOSKOVSK_IRKUTSK_ROUTE,
  MOSCOW_NOVOSIBIRSK_ROUTE,
  MOSCOW_NOVOSIBIRSK_CARRIERS,
  type LtlRoute,
  type CarrierCode,
  searchLtlForRouteAndExpectLogo,
  expectCarrierLogoVisible,
} from "./";

import {
  loadFtlTariffs,
  sampleTariffs,
  FtlTariffRow,
} from "../../helpers/ftlExcel";

// базовый URL фронта OT.DO для FTL
const BASE_URL = process.env.OTDO_BASE_URL ?? "https://ot.do";

// ---------------------------------------------------------------------------
// LTL: маршруты и логотипы ТК (production)
// ---------------------------------------------------------------------------

test.describe("LTL: маршруты и логотипы ТК (production)", () => {
  test.describe.configure({ timeout: 180000, mode: "parallel" });

  // -------------------------------------------------------------------------
  // Базовая матрица маршрутов (Москва, СПб, Казань, НН, Екатеринбург, Новосиб)
  // -------------------------------------------------------------------------

  LTL_TEST_ROUTES.forEach((route: LtlRoute) => {
    const carriersForRoute: CarrierCode[] = getCarriersForRoute(route);

    // Если для маршрута нет ожидаемых перевозчиков — тест не создаём.
    if (!carriersForRoute.length) {
      return;
    }

    const title = `${route.from} → ${route.to}`;

    test(`Маршрут: ${title} [production]`, async ({ page }) => {
      await openProductionRoot(page);

      // Берём первого перевозчика как "primary",
      // чтобы гарантированно дождаться появления выдачи.
      const primaryCarrier = carriersForRoute[0];
      const primaryAlt = CARRIER_LOGO_ALT[primaryCarrier];

      await test.step(`Поиск LTL по маршруту ${title}`, async () => {
        await searchLtlForRouteAndExpectLogo(page, route, primaryAlt);
      });

      // После первичного ожидания выдачи проверяем всех перевозчиков на маршруте.
      for (const carrier of carriersForRoute) {
        const altText = CARRIER_LOGO_ALT[carrier];

        await test.step(
          `Проверка логотипа ${carrier} для маршрута ${title}`,
          async () => {
            await expectCarrierLogoVisible(page, altText);
          },
        );
      }
    });
  });

  // -------------------------------------------------------------------------
  // Отдельный маршрут: Новомосковск → Иркутск (КИТ и Возовоз)
  // -------------------------------------------------------------------------

  test(
    "Маршрут: Новомосковск → Иркутск (ТК КИТ и ТК Возовоз) [production]",
    async ({ page }) => {
      const title = "Новомосковск → Иркутск";

      await openProductionRoot(page);

      await test.step(`Поиск LTL по маршруту ${title}`, async () => {
        // Берём КИТ как primary-перевозчика, чтобы дождаться появления карточек.
        await searchLtlForRouteAndExpectLogo(
          page,
          NOVOMOSKOVSK_IRKUTSK_ROUTE,
          CARRIER_LOGO_ALT.TKKIT,
        );
      });

      await test.step("Проверка логотипа ТК КИТ", async () => {
        await expectCarrierLogoVisible(page, CARRIER_LOGO_ALT.TKKIT);
      });

      await test.step("Проверка логотипа ТК Возовоз", async () => {
        await expectCarrierLogoVisible(page, CARRIER_LOGO_ALT.VOZOVOZ);
      });
    },
  );

  // -------------------------------------------------------------------------
  // Отдельный маршрут: Москва → Новосибирск (массовая проверка логотипов)
  // -------------------------------------------------------------------------

  test(
    "Маршрут: Москва → Новосибирск (массовая проверка логотипов) [production]",
    async ({ page }) => {
      const title = "Москва → Новосибирск";

      await openProductionRoot(page);

      const primaryCarrier = MOSCOW_NOVOSIBIRSK_CARRIERS[0];
      const primaryAlt = CARRIER_LOGO_ALT[primaryCarrier];

      await test.step(`Поиск LTL по маршруту ${title}`, async () => {
        await searchLtlForRouteAndExpectLogo(
          page,
          MOSCOW_NOVOSIBIRSK_ROUTE,
          primaryAlt,
        );
      });

      for (const carrier of MOSCOW_NOVOSIBIRSK_CARRIERS) {
        const altText = CARRIER_LOGO_ALT[carrier];

        await test.step(
          `Проверка логотипа ${carrier} для маршрута ${title}`,
          async () => {
            await expectCarrierLogoVisible(page, altText);
          },
        );
      }
    },
  );
});

// ---------------------------------------------------------------------------
// FTL: CLEVER 1.5т Тент — проверка наличия карточки в выдаче (production)
// ---------------------------------------------------------------------------

/**
 * Здесь не считаем цены и НДС.
 * Задача: для выборки маршрутов из Excel (1.5т Тент) убедиться,
 * что в выдаче FTL видна карточка перевозчика с логотипом "КЛЕВЕР ЛОГИСТИК".
 */

// Подготовка данных из Excel — один раз на файл.
const allFtlTariffs = loadFtlTariffs();

// только 1.5т Тент
const clever15tTent: FtlTariffRow[] = allFtlTariffs.filter((row) => {
  const bodyLower = row.body.toLowerCase();
  return row.capacityTons === 1.5 && bodyLower.includes("тент");
});

// сколько маршрутов дергаем за прогон
const MAX_CLEVER_TESTS = Number(process.env.FTL_EXCEL_MAX_TESTS ?? "120");

// детерминированный поднабор
const cleverTestsData = sampleTariffs(clever15tTent, MAX_CLEVER_TESTS);

// --- утилиты для FTL -------------------------------------------------------

async function disableJivo(page: Page) {
  await page.addInitScript(() => {
    try {
      const style = document.createElement("style");
      style.textContent = `
        [id^="jivo"], [class*="jivo"], iframe[src*="jivo"] {
          display: none !important;
          visibility: hidden !important;
          opacity: 0 !important;
          pointer-events: none !important;
        }
      `;
      document.documentElement.appendChild(style);
    } catch {
    }
  });
}

async function acceptCookiesIfPresent(page: Page) {
  const cookieButton = page.getByRole("button", { name: "Принять" });
  try {
    if (await cookieButton.isVisible()) {
      await cookieButton.click();
    }
  } catch {
  }
}

async function fillFtlRoute(page: Page, from: string, to: string) {

  const fromInput = page.locator("#departureData");
  await expect(fromInput, '"Откуда" не видно').toBeVisible();
  await fromInput.click();
  await fromInput.fill(from);
  await page.getByText(from, { exact: false }).first().click();


  const toInput = page.locator("#arrivalData");
  await expect(toInput, '"Куда" не видно').toBeVisible();
  await toInput.click();
  await toInput.fill(to);
  await page.getByText(to, { exact: false }).first().click();
}

async function openFtlParams(page: Page) {
  const capacityLabel = page.getByText("Грузоподъёмность");
  if (await capacityLabel.isVisible().catch(() => false)) {
    return;
  }

  const paramsButton = page.getByRole("button", { name: /Параметры/i });
  await expect(paramsButton).toBeVisible();
  await paramsButton.click();

  await capacityLabel.waitFor({ state: "visible", timeout: 10_000 });
}

async function setFtlParams15tTent(page: Page) {
  await openFtlParams(page);

  // грузоподъёмность 1.5 тонны
  const capacity15 = page.locator('button:has-text("1.5 тон")').first();
  await expect(capacity15, 'Кнопка "1.5 тонны" не видна').toBeVisible();
  const capacityState = await capacity15.getAttribute("data-state");
  if (capacityState !== "on") {
    await capacity15.click();
  }
  // тип кузова: Тент
  const tentButton = page.locator('button:has-text("Тент")').first();
  await expect(tentButton, 'Кнопка "Тент" не видна').toBeVisible();
  const tentState = await tentButton.getAttribute("data-state");
  if (tentState !== "on") {
    await tentButton.click();
  }

  const applyButton = page.getByRole("button", { name: /Применить/i });
  await expect(applyButton).toBeVisible();
  await applyButton.click({ force: true });
}

async function expectCleverCardVisible(
  page: Page,
  from: string,
  to: string,
) {
  const cleverCard = page
    .locator('[data-test-id="quote-card"]')
    .filter({
      has: page.locator('img[alt*="КЛЕВЕР ЛОГИСТИК"]'),
    })
    .first();

  await expect(
    cleverCard,
    `Для маршрута ${from} → ${to} карточка "КЛЕВЕР ЛОГИСТИК" не найдена`,
  ).toBeVisible({ timeout: 30000 });
}

async function runCleverFtlScenario(page: Page, row: FtlTariffRow) {
  // 1. заходим прямо на /ftl
  await page.goto(`${BASE_URL}/ftl`);
  await page.waitForTimeout(15_000); // даём фронту прогрузиться
  await acceptCookiesIfPresent(page);

  // 2. маршрут
  await fillFtlRoute(page, row.from, row.to);

  // 3. параметры: 1.5т Тент
  await setFtlParams15tTent(page);

  // 4. жмём "Найти"
  const searchButton = page.getByRole("button", { name: "Найти" });
  await expect(searchButton).toBeVisible();
  await searchButton.click();

  // 5. ждём выдачу 25 секунд
  await page.waitForTimeout(25000);

  // 6. убеждаемся, что карточка CLEVER есть
  await expectCleverCardVisible(page, row.from, row.to);
}

test.describe("@ftl @excel @carriers @clever (production)", () => {
  test.describe.configure({ timeout: 120_000, mode: "parallel" });

  test.beforeEach(async ({ page }) => {
    await disableJivo(page);
  });

  for (const t of cleverTestsData) {
    const title = `КЛЕВЕР ЛОГИСТИК: ${t.from} → ${t.to}, ${t.capacityTons}т Тент`;

    test(title, async ({ page }) => {
      await runCleverFtlScenario(page, t);
    });
  }
});


test.afterEach(async ({ page }) => {
  await page.waitForTimeout(60000);
});
