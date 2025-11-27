// tests/admin/constants.ts

export const ADMIN_URL = 'https://staging.admin.otdo.net/';

export const ADMIN_CREDENTIALS = {
  LOGIN: 'demotrans@demo.com',
  PASSWORD: 'pPwy97qEa5gAPtz',
} as const;

export const ADMIN_STABILIZATION_TIMEOUT = 1000;
export const ADMIN_TIMEOUT = 5000;
export const TIMEOUT = 5000;

export const ADMIN_VIEWPORT = {
  width: 1920,
  height: 1080,
};

// селекторы только для формы логина
export const LOGIN_SELECTORS = {
  INPUT: '[data-slot="input"]',
  SUBMIT_BUTTON: 'button[type="submit"]',
} as const;

// селекторы сайдбара
export const SIDEBAR_ADMIN_SELECTORS = {
  GROUP_CONTENT: '[data-sidebar="group-content"]',
  MENU_SUB_BUTTON: '[data-sidebar="menu-sub-button"]',
} as const;

// селекторы для страницы /ltl/discounts
export const LTL_DISCOUNTS_SELECTORS = {
  BASE_DISCOUNT_PERCENTAGE_INPUT: 'input[name="values.discountPercentage"]',
  MAX_DISCOUNT_AMOUNT_INPUT: 'input[name="values.maxDiscountAmount"]',
  SUBMIT_BUTTON: 'button[type="submit"]',
} as const;

// селекторы уведомлений (sonner)
export const NOTIFICATION_SELECTORS = {
  TOASTER: '[data-sonner-toaster="true"]',
  SUCCESS_TOAST: 'li[data-sonner-toast][data-type="success"]',
} as const;
