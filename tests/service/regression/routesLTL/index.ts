// tests/service/regression/routesLTL/index.ts

import type { Page } from '@playwright/test';
import {
  LTL_TEST_ROUTES,
  CARRIER_LOGO_ALT,
  LTL_CARRIERS_UNDER_TEST,
  type CarrierCode,
} from './constants';
import { searchLtlForRouteAndExpectLogo } from './helpers';

// Тип для test, чтобы не тянуть его напрямую в модуль
type PlaywrightTest = typeof import('@playwright/test').test;

interface RegisterLtlLogoTestsOptions {
  test: PlaywrightTest;
  envName: 'staging' | 'production' | string;
  openRoot: (page: Page) => Promise<unknown>;
}

/**
 * Регистрирует LTL-набор:
 * для каждого перевозчика из LTL_CARRIERS_UNDER_TEST
 * и каждого маршрута из LTL_TEST_ROUTES проверяем наличие его логотипа.
 */
export function registerLtlLogoTests(
  options: RegisterLtlLogoTestsOptions,
): void {
  const { test, envName, openRoot } = options;

  test.describe(`LTL: логотипы ТК (${envName})`, () => {
    LTL_CARRIERS_UNDER_TEST.forEach((carrier: CarrierCode) => {
      const altText = CARRIER_LOGO_ALT[carrier];

      test.describe(`ТК: ${carrier}`, () => {
        LTL_TEST_ROUTES.forEach((route) => {
          const title = `${route.from} → ${route.to}`;

          test(`${carrier}: ${title} [${envName}]`, async ({ page }) => {
            await openRoot(page);
            await searchLtlForRouteAndExpectLogo(page, route, altText);
          });
        });
      });
    });
  });
}
