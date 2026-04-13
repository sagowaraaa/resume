// tests/regression/staging/constants.ts

export const STAGING_URL = "https://staging.otdo.net/";

export const byTestId = (id: string) => `[data-test-id="${id}"]`;

export const UI_TIMEOUT = 3500;

export const TEST_IDS = {
  FROM_TRIGGER: "destination-input-from",
  TO_TRIGGER: "destination-input-to",
  FILTER_GROUP_BY_DELIVERY_TRIGGER: "filter-group-byDelivery-trigger",
  FILTER_BY_DELIVERY_OT_D: "filter-byDelivery-ot_d",
  FILTER_BY_DELIVERY_DO_D: "filter-byDelivery-do_d",

  MOSCOW_SUGGESTION: "dadata-suggestion-0c5b2444-70a0-4932-980c-b4dc0d3f02b5",
  SPB_SUGGESTION: "dadata-suggestion-c2deb16a-0330-4f05-821f-1d09c93331e6",
  NOVOSIBIRSK_SUGGESTION: "dadata-suggestion-8dea00e3-9aab-4d8e-887c-ef2aaa546456",

  PARAMETERS_TRIGGER: "parameters-input-trigger",
  PARAM_LENGTH: "load-params-length-input",
  PARAM_WIDTH: "load-params-width-input",
  PARAM_HEIGHT: "load-params-height-input",
  PARAM_WEIGHT: "load-params-weight-input",

  SEARCH_SUBMIT_BUTTON: "search-submit-button",

  AI_BUTTON: "primary-service-tabs-ai-button",

  QUOTE_CARD: "quote-card",
  OFFER_BUTTON: "offer-button",

  HEADER_AUTH_BUTTON: "header-auth-button",
  AUTH_PHONE_INPUT: "auth-phone-input",
  AUTH_LOGIN_SUBMIT_BUTTON: "auth-login-submit-button",
  AUTH_OTP_INPUT: "auth-phone-code-verify-otp-input",
  AUTH_PHONE_VERIFY: "auth-phone-code-verify-submit-button",

  ORDER_SENDER_COMPANY_INN_INPUT: "order-sender-company-input",
  ORDER_SENDER_ADDRESS_INPUT: "order-sender-address-input",
  ORDER_DATE_PICKER: "order-date-picker",
  ORDER_SENDER_CONTACT_FIO_INPUT: "order-sender-contact-fio-input",
  ORDER_SENDER_CONTACT_PHONE_INPUT: "order-sender-contact-phone-input",
  ORDER_SENDER_CONTACT_EMAIL_INPUT: "order-sender-contact-email-input",

  ORDER_SENDER_TERMINAL_INPUT: "order-sender-terminal-input",
  ORDER_RECIPIENT_TERMINAL_INPUT: "order-recipient-terminal-input",

  ORDER_RECIPIENT_COMPANY_INPUT: "order-recipient-company-input",
  ORDER_RECIPIENT_ADDRESS_INPUT: "order-recipient-address-input",
  ORDER_RECIPIENT_CONTACT_FIO_INPUT: "order-recipient-contact-fio-input",
  ORDER_RECIPIENT_CONTACT_PHONE_INPUT: "order-recipient-contact-phone-input",
  ORDER_RECIPIENT_CONTACT_EMAIL_INPUT: "order-recipient-contact-email-input",
  ORDER_STEP_1_CONTINUE_BUTTON: "order-step-1-continue-button",
  ORDER_STEP_2_CONTINUE_BUTTON: "order-step-2-continue-button",
  ORDER_SUBMIT_BUTTON: "order-submit-button",

  // CEP (курьерские услуги) — параметры груза
  CEP_PARAMS_LENGTH: "cep-params-length-input",
  CEP_PARAMS_WIDTH: "cep-params-width-input",
  CEP_PARAMS_HEIGHT: "cep-params-height-input",
  CEP_PARAMS_WEIGHT: "cep-params-weight-input",
} as const;

export const SELECTORS = {
  dialog: '[role="dialog"]',
} as const;

export const IDS = {
  OPTION_ONE: "option-one",
} as const;

export const TEXT = {
  QUOTE_EXPRESS_NEXT_DAY: "1-2 рабочих дня",
} as const;
