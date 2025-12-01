// tests/service/regression/routesLTL/routesLTLProductionTests.spec.ts

import { test } from "@playwright/test";
import { openProductionRoot } from "../../../common/env";
import {
  LTL_TEST_ROUTES,
  CARRIER_LOGO_ALT,
  getCarriersForRoute,
  type LtlRoute,
  type CarrierCode,
} from "./constants";
import {
  searchLtlForRouteAndExpectLogo,
  expectCarrierLogoVisible,
} from "./helpers";

test.describe("LTL: маршруты и логотипы ТК (production)", () => {
  test.describe.configure({ timeout: 180000 });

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

  test.afterEach(async ({ page }, testInfo) => {
    if (testInfo.status === "failed") {
      await page.waitForTimeout(60000);
    }
  });
});
