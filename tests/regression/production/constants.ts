// tests/regression/production/constants.ts

export const BASE_URL = "https://ot.do/";

// ВАЖНО: ты написал data-test-id, значит селектор такой:
export const byTestId = (id: string) => `[data-test-id="${id}"]`;

export const TEST_IDS = {
  FROM_TRIGGER: "destination-input-from",
  TO_TRIGGER: "destination-input-to",

  MOSCOW_SUGGESTION: "dadata-suggestion-0c5b2444-70a0-4932-980c-b4dc0d3f02b5",
  SPB_SUGGESTION: "dadata-suggestion-c2deb16a-0330-4f05-821f-1d09c93331e6",

  PARAMETERS_TRIGGER: "parameters-input-trigger",

    PARAM_LENGTH: "load-params-length-input",
  PARAM_WIDTH: "load-params-width-input",
  PARAM_HEIGHT: "load-params-height-input",
  PARAM_WEIGHT: "load-params-weight-input",

} as const;

export const SELECTORS = {
  dialog: '[role="dialog"]',
} as const;
