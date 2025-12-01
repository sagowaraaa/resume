// tests/service/regression/routesLTL/routesLtlProductionTests.spec.ts

import { test } from '@playwright/test';
import { openProductionRoot } from '../../../common/env';
import { registerLtlLogoTests } from './index';

// LTL-наборы для прода (все ТК из LTL_CARRIERS_UNDER_TEST)
registerLtlLogoTests({
  test,
  envName: 'production',
  openRoot: openProductionRoot,
});
