// tests/service/regression/routesLTL/routesLtlStagingTests.spec.ts

import { test } from '@playwright/test';
import { openStagingRoot } from '../../../common/env';
import { registerLtlLogoTests } from './index';

// LTL-наборы для стейджа (все ТК из LTL_CARRIERS_UNDER_TEST)
registerLtlLogoTests({
  test,
  envName: 'staging',
  openRoot: openStagingRoot,
});
