// tests/smoke/production/constants.ts
export const BASE_URL = "https://ot.do/";

export const DASHBOARD = {
  TAB_LTL: "load-tab-ltl",
  TAB_FTL: "load-tab-ftl",
  TAB_AIR: "load-tab-air",

  TAB_FCL: "load-tab-fcl",
  TAB_FCL_BADGE: "load-tab-fcl-badge",

  PARAMETERS_TRIGGER: "parameters-input-trigger",
  AI_BUTTON: "primary-service-tabs-ai-button",
} as const;

export const DASHBOARD_TEXT = {
  COOKIE_ACCEPT: "Принять",
  LOGIN: "Войти",
  PROFILE: "Профиль",
  PARAMETERS: "Параметры",
} as const;

export const VIEWPORTS = [
  { name: "1920x1080", width: 1920, height: 1080 },
  { name: "2560x1440", width: 2560, height: 1440 },
  { name: "3840x2160", width: 3840, height: 2160 },
] as const;

export const INDICES = {
  STICKY_TAB: 1,
} as const;

export const TIMEOUTS = {
  AFTER_GOTO: 5000,
  SHORT_UI_WAIT: 1000,

  PARAMETERS_OPEN_TIMEOUT: 10_000,
  PARAMETERS_CLOSE_TIMEOUT: 10_000,

  LOGIN_TEXT_VISIBLE_TIMEOUT: 15_000,
  DIALOG_VISIBLE_TIMEOUT: 20_000,
} as const;

export const byTestId = (id: string) => `[data-test-id="${id}"]`;
