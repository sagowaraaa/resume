// tests/service/regression/routes/routesProductionTests.spec.ts

/**
 * Production-тесты LTL-маршрутов ot.do.
 *
 * Что здесь проверяем:
 *  - для набора маршрутов (LTL_TEST_ROUTES) и базового набора ТК
 *    (LTL_CARRIERS_UNDER_TEST) убеждаемся, что в выдаче появляются логотипы;
 *  - отдельный спец-маршрут Новомосковск → Иркутск для КИТ/Возовоз;
 *  - отдельный маршрут Москва → Новосибирск — массовая проверка логотипов.
 *
 * Как добавить новую ТК или маршрут:
 *  1) Открыть tests/service/regression/routes/constants.ts.
 *  2) Добавить/обновить записи:
 *     - CARRIER_LOGO_ALT;
 *     - LTL_TEST_ROUTES / CARRIER_SPECIFIC_ROUTES / LTL_CARRIERS_UNDER_TEST;
 *  3) (Опционально) Добавить отдельный тест ниже, если маршрут "особенный".
 */

import { test } from "@playwright/test";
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

// Небольшой паузой после каждого теста разгружаем ot.do / CI.
test.afterEach(async ({ page }) => {
  await page.waitForTimeout(60000);
});
