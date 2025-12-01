import { test } from '@playwright/test';
import { openProductionRoot } from '../../../common/env';

import {
  LTL_TEST_ROUTES,
  LTL_CARRIERS_UNDER_TEST,
  CARRIER_LOGO_ALT,
  type CarrierCode,
} from './constants';
import { searchLtlForRouteAndExpectLogo } from './helpers';

// Все LTL-тесты для прода выполняем последовательно
test.describe.serial('LTL: логотипы ТК (production)', () => {
  LTL_CARRIERS_UNDER_TEST.forEach((carrier: CarrierCode) => {
    const altText = CARRIER_LOGO_ALT[carrier];

    test.describe(`ТК: ${carrier}`, () => {
      LTL_TEST_ROUTES.forEach((route) => {
        const title = `${route.from} → ${route.to}`;

        test(`${carrier}: ${title} [production]`, async ({ page }) => {
          await openProductionRoot(page);
          await searchLtlForRouteAndExpectLogo(page, route, altText);
        });
      });
    });
  });
});
