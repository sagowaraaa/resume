// tests/service/regression/routesLTL/routesLTLStagingTests.spec.ts
// не доделано, рассинхронизировано с production

import { test } from "@playwright/test";
import { openStagingRoot } from "../../../common/env";
import {
  LTL_TEST_ROUTES,
  CARRIER_LOGO_ALT,
  getCarriersForRoute,
  NOVOMOSKOVSK_IRKUTSK_ROUTE,
  type LtlRoute,
  type CarrierCode,
} from "./constants";
import {
  searchLtlForRouteAndExpectLogo,
  expectCarrierLogoVisible,
} from "./helpers";

test.describe("LTL: маршруты и логотипы ТК (staging)", () => {
  test.describe.configure({ timeout: 180_000, mode: "serial" });

  LTL_TEST_ROUTES.forEach((route: LtlRoute) => {
    const carriersForRoute: CarrierCode[] = getCarriersForRoute(route);

    if (!carriersForRoute.length) {
      return;
    }

    const title = `${route.from} → ${route.to}`;

    test(`Маршрут: ${title} [staging]`, async ({ page }) => {
      await openStagingRoot(page);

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

  test("Маршрут: Новомосковск → Иркутск (ТК КИТ и ТК Возовоз) [staging]", async ({
    page,
  }) => {
    const title = "Новомосковск → Иркутск";

    await openStagingRoot(page);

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

  test.afterEach(async ({ page }, testInfo) => {
    if (testInfo.status === "failed") {
      await page.waitForTimeout(60000);
    }
  });
});
