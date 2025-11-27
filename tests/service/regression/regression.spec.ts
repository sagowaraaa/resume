import { test } from '@playwright/test';
import { REGRESSION_TIMEOUT } from './constants';
import {
  openDemoAndWaitForRouteForm,
  openStagingAndWaitForRouteForm,
  fillRouteAndScroll,
} from './helpers';

// нет айдишников для параметров, нет тестового аккаунта


// test.describe.configure({ mode: 'parallel' });

// test.describe('Regression: demo environment', () => {
//   test.only('route form keeps values after scroll (demo)', async ({ page }) => {
//     await openDemoAndWaitForRouteForm(page);
//     await fillRouteAndScroll(page);
//     await page.waitForTimeout(REGRESSION_TIMEOUT);
//   });
// });

// test.describe('Regression: staging environment', () => {
//   test('route form keeps values after scroll (staging)', async ({ page }) => {
//     await openStagingAndWaitForRouteForm(page);
//     await fillRouteAndScroll(page);
//     await page.waitForTimeout(REGRESSION_TIMEOUT);
//   });
// });
