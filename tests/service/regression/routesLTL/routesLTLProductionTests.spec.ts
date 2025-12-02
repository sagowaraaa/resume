// tests/service/regression/routesLTL/routesLTLProductionTests.spec.ts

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
} from "./constants";
import {
  searchLtlForRouteAndExpectLogo,
  expectCarrierLogoVisible,
} from "./helpers";

test.describe("LTL: маршруты и логотипы ТК (production)", () => {
  test.describe.configure({ timeout: 180000, mode: "parallel" });

  LTL_TEST_ROUTES.forEach((route: LtlRoute) => {
    const carriersForRoute: CarrierCode[] = getCarriersForRoute(route);

    if (!carriersForRoute.length) {
      return;
    }

    const title = `${route.from} → ${route.to}`;

    test(`Маршрут: ${title} [production]`, async ({ page }) => {
      await openProductionRoot(page);

      const primaryCarrier = carriersForRoute[0];
      const primaryAlt = CARRIER_LOGO_ALT[primaryCarrier];

      await test.step(`Поиск LTL по маршруту ${title}`, async () => {
        await searchLtlForRouteAndExpectLogo(page, route, primaryAlt);
      });

      for (const carrier of carriersForRoute) {
        const altText = CARRIER_LOGO_ALT[carrier];

        await test.step(`Проверка логотипа ${carrier} для маршрута ${title}`, async () => {
          await expectCarrierLogoVisible(page, altText);
        });
      }
    });
  });

  test("Маршрут: Новомосковск → Иркутск (ТК КИТ и ТК Возовоз) [production]", async ({
    page,
  }) => {
    const title = "Новомосковск → Иркутск";

    await openProductionRoot(page);

    await test.step(`Поиск LTL по маршруту ${title}`, async () => {
      await searchLtlForRouteAndExpectLogo(
        page,
        NOVOMOSKOVSK_IRKUTSK_ROUTE,
        CARRIER_LOGO_ALT.TKKIT
      );
    });

    await test.step("Проверка логотипа ТК КИТ", async () => {
      await expectCarrierLogoVisible(page, CARRIER_LOGO_ALT.TKKIT);
    });

    await test.step("Проверка логотипа ТК Возовоз", async () => {
      await expectCarrierLogoVisible(page, CARRIER_LOGO_ALT.VOZOVOZ);
    });
  });

  test("Маршрут: Москва → Новосибирск (массовая проверка логотипов) [production]", async ({
    page,
  }) => {
    const title = "Москва → Новосибирск";

    await openProductionRoot(page);

    const primaryCarrier = MOSCOW_NOVOSIBIRSK_CARRIERS[0];
    const primaryAlt = CARRIER_LOGO_ALT[primaryCarrier];

    await test.step(`Поиск LTL по маршруту ${title}`, async () => {
      await searchLtlForRouteAndExpectLogo(
        page,
        MOSCOW_NOVOSIBIRSK_ROUTE,
        primaryAlt
      );
    });

    for (const carrier of MOSCOW_NOVOSIBIRSK_CARRIERS) {
      const altText = CARRIER_LOGO_ALT[carrier];

      await test.step(`Проверка логотипа ${carrier} для маршрута ${title}`, async () => {
        await expectCarrierLogoVisible(page, altText);
      });
    }
  });

  test.afterEach(async ({ page }) => {
    await page.waitForTimeout(60000);
  });
});
