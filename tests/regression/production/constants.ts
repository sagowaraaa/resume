// tests/regression/production/constants.ts

export const BASE_URL = "https://ot.do/";
export const LTL_URL_2_200_MSK_SPB = "https://ot.do/ltl/search/992c6a3e-e1d3-4a01-bde7-ea24436c3fd7?dk=717.75&ftlRfqId=6ddf1395-2063-4b86-9dd3-efdeb246bff8&airRfqId=34c22076-21d5-465d-8926-62862a0be798";
export const LTL_URL_1_60_MSK_SPB =
  "https://ot.do/ltl/search/16219fef-d71d-4102-a081-dd0a9b64e6d3?dk=717.75&ftlRfqId=dd748fbc-7f48-459e-8607-fe8bdd44d0b6&airRfqId=cb9c8dbf-6ab3-424d-88b4-c768733d1fae";
export const FTL_URL_20T_TENT_PROGRUZ_RUTRANS =
  "https://ot.do/ftl/search/ca24bf22-fd45-45fe-a212-bb5f4c4b846e?vs=xl&vb=tent";
export const FTL_URL_20T_TENT_CHELYABINSK_MOSCOW = "https://ot.do/ftl/search/65c26018-e15b-4101-979a-26309fc0c488?vs=xl&vb=tent";
export const AIR_URL_3_100_MSK_SPB = "https://ot.do/air/search/a2a0d96c-8f48-4c39-8f4d-deed75bfd186?dk=717.75&ltlRfqId=ce8b1ccb-9a29-4ce1-9a26-18c771e871ce&ftlRfqId=abf7893c-6ff7-4852-b3eb-90b0f054a05e";
export const AIR_URL_5_400_KZN_MSK = "https://ot.do/air/search/33527a85-bc43-4d67-95df-12b4399511d8?dk=818.49&ltlRfqId=9a20ac96-96a1-4041-be67-22fb81f472eb&ftlRfqId=b586db7c-ced5-4a94-b0f3-ddea41a13460";
export const LTL_URL_2_200_MSK_KGD_GURJEVSK = "https://ot.do/ltl/search/d5292df1-2b9b-4121-a7be-dccbc61f747b?dk=1080.78";
export const byTestId = (id: string) => `[data-test-id="${id}"]`;

export const TEST_IDS = {
  FROM_TRIGGER: "destination-input-from",
  TO_TRIGGER: "destination-input-to",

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
} as const;

export const SELECTORS = {
  dialog: '[role="dialog"]',
} as const;
