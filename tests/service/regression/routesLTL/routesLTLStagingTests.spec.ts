// tests/service/regression/routesLTL/routesLTLStagingTests.spec.ts

import { test } from '@playwright/test';
import { openStagingRoot } from '../../../common/env';

import {
  LTL_TEST_ROUTES,
  LTL_CARRIERS_UNDER_TEST,
  CARRIER_LOGO_ALT,
  type CarrierCode,
} from './constants';
import { searchLtlForRouteAndExpectLogo } from './helpers';


test.describe.serial('LTL: логотипы ТК (staging)', () => {
  LTL_CARRIERS_UNDER_TEST.forEach((carrier: CarrierCode) => {
    const altText = CARRIER_LOGO_ALT[carrier];

    test.describe(`ТК: ${carrier}`, () => {
      LTL_TEST_ROUTES.forEach((route) => {
        const title = `${route.from} → ${route.to}`;

        test(`${carrier}: ${title} [staging]`, async ({ page }) => {
          await openStagingRoot(page);
          await searchLtlForRouteAndExpectLogo(page, route, altText);
        });
      });
    });
  });
});
