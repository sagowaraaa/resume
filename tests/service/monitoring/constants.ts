// tests/service/monitoring/constants.ts

export type MonitoredUrlConfig = {
  name: string;
  url: string;
};

// Таймауты именно для FTL-страницы с результатами поиска в мониторинге
export const PROD_FTL_MONITORING_BOOT_TIMEOUT_MS = 35000;
export const PROD_FTL_MONITORING_REFRESH_TIMEOUT_MS = 20000;

export const PROD_MONITORED_URLS: readonly MonitoredUrlConfig[] = [
  { name: "Главная OTDO", url: "https://ot.do/" },
  { name: "FTL: форма поиска", url: "https://ot.do/ftl" },
  { name: "AIR: форма поиска", url: "https://ot.do/air" },
  {
    name: "AIR: форма с открытым чатом",
    url: "https://ot.do/air?chatOpen=true",
  },

  {
    name: "LTL: страница поиска с RFQ/FTL/AIR",
    url: "https://ot.do/ltl/search/c6f4747c-7229-4efc-8a3d-8b1c3929a7c8?dk=717.75&ftlRfqId=00a12911-4c4e-4676-a0c8-e1e288b695b6&airRfqId=e96d1d98-8b1d-4433-82ac-3b2b740a8bdd",
  },
  {
    name: "FTL: результаты поиска (RFQ)",
    url: "https://ot.do/ftl/search/a54869ef-cfef-43fd-a7ab-fc6a6e9f9fcc",
  },
  {
    name: "AIR: результаты поиска (только dk)",
    url: "https://ot.do/air/search/24c830cd-7276-42f3-9785-055890679be5?dk=717.75",
  },
  {
    name: "AIR: результаты (LTL+FTL+chatOpen)",
    url: "https://ot.do/air/search/24c830cd-7276-42f3-9785-055890679be5?dk=717.75&ltlRfqId=e0a897ce-5535-469b-a08e-dc2a2947514e&ftlRfqId=e88eaade-e267-4bf3-8730-1acd78c0496f&chatOpen=true",
  },
  {
    name: "AIR: результаты (LTL+FTL+quoteId)",
    url: "https://ot.do/air/search/24c830cd-7276-42f3-9785-055890679be5?dk=717.75&ltlRfqId=e0a897ce-5535-469b-a08e-dc2a2947514e&ftlRfqId=e88eaade-e267-4bf3-8730-1acd78c0496f&quoteId=13eea298-7256-479e-80e1-38b0d26b6572",
  },
  {
    name: "AIR: оформление заказа",
    url: "https://ot.do/air/order/24c830cd-7276-42f3-9785-055890679be5/13eea298-7256-479e-80e1-38b0d26b6572",
  },
] as const;
