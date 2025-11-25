// tests/smoke/constants.ts

export const URL = {
  DEMO_LOGIN_URL: 'https://demo.otdo.net/demo-login',
  STAGING_ROOT_URL: 'https://staging.otdo.net/',
  PRODUCTION_ROOT_URL: 'https://ot.do/',
} as const;

// креды для демо — сначала пробуем взять из env, иначе дефолт
export const DEMO = {
  PASSWORD: process.env.DEMO_PASSWORD ?? '12DEMO21',
} as const;

// общий таймаут, если нужно подождать тяжёлую загрузку
export const TIMEOUT = 2000;

export const TEST_IDS = {
  SEARCH_SUBMIT_BUTTON: 'search-submit-button',
  PRIMARY_SERVICE_TABS: 'primary-service-tabs',
  TAB_LTL: 'load-tab-ltl',
  TAB_FTL: 'load-tab-ftl',
  TAB_FCL: 'load-tab-fcl',
  TAB_AIR: 'load-tab-air',
  TAB_AI_BUTTON: 'primary-service-tabs-ai-button',
} as const;
