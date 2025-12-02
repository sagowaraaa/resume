// tests/service/regression/routes/constants.ts

// --- data-test-id и таймауты для LTL-регресса -----------------------------

// data-test-id, которые мы используем в LTL-тестах маршрутов
export const REGRESSION_TEST_IDS = {
  // Поля маршрута
  DESTINATION_INPUT_FROM: "destination-input-from",
  DESTINATION_INPUT_TO: "destination-input-to",

  // Кнопка "Параметры"
  PARAMETERS_INPUT_TRIGGER: "parameters-input-trigger",

  // Вкладка "Объем / вес" в попапе параметров LTL
  LTL_TAB_VOLUME: "ltl-tab-volume",

  // Кнопка "Найти"
  SEARCH_SUBMIT_BUTTON: "search-submit-button",

  // Карточка тарифа
  QUOTE_CARD: "quote-card",
} as const;

export type RegressionTestId =
  (typeof REGRESSION_TEST_IDS)[keyof typeof REGRESSION_TEST_IDS];

// Общий таймаут для ожиданий UI в LTL-регрессе (поля, DaData и т.п.)
export const REGRESSION_TIMEOUT = 60000;

// Таймаут ожидания появления логотипа ТК в выдаче
export const SEARCH_TIMEOUT = 25000;

// --- Города и маршруты LTL -------------------------------------------------

export type CityName =
  | "Москва"
  | "Санкт-Петербург"
  | "Казань"
  | "Нижний Новгород"
  | "Екатеринбург"
  | "Новомосковск"
  | "Иркутск"
  | "Новосибирск";

export type LtlRoute = {
  from: CityName;
  to: CityName;
};

// Базовая матрица маршрутов (Москва, СПб, Казань, НН, Екатеринбург, Новосибирск)
export const LTL_TEST_ROUTES: readonly LtlRoute[] = [
  { from: "Москва", to: "Санкт-Петербург" },
  { from: "Санкт-Петербург", to: "Москва" },
  { from: "Москва", to: "Казань" },
  { from: "Казань", to: "Москва" },
  { from: "Москва", to: "Нижний Новгород" },
  { from: "Нижний Новгород", to: "Москва" },
  { from: "Москва", to: "Екатеринбург" },
  { from: "Москва", to: "Новосибирск" },
] as const;

// Отдельный маршрут под проверку КИТ / Возовоз (Новомосковск → Иркутск)
export const NOVOMOSKOVSK_IRKUTSK_ROUTE: LtlRoute = {
  from: "Новомосковск",
  to: "Иркутск",
};

// Отдельный маршрут под массовую проверку логотипов (Москва → Новосибирск)
export const MOSCOW_NOVOSIBIRSK_ROUTE: LtlRoute = {
  from: "Москва",
  to: "Новосибирск",
};

// --- Перевозчики и логотипы -----------------------------------------------

// Добавить новую ТК:
// 1) Добавить запись в CARRIER_LOGO_ALT.
// 2) Добавить код в LTL_CARRIERS_UNDER_TEST или в отдельные тесты.
// 3) (Опционально) задать свой набор маршрутов в CARRIER_SPECIFIC_ROUTES.
export const CARRIER_LOGO_ALT = {
  BSD: "Логотип ТК БСД",
  GLAVTRASSA: "Логотип ТК Главтрасса",
  WERNER: "Логотип ТК Вернер Логистика",
  CTSGROUP: "Логотип ТК Центральная Транспортная Служба (ЦТС)",
  TKKIT: "Логотип ТК КИТ",
  VOZOVOZ: "Логотип ТК Возовоз",
  MAGISTRALTK: "Логотип ТК Магистраль",
  SIBTEHNOTRANS: "Логотип ТК Сибтехнотранс",
  RTKBAZIS: "Логотип ТК РТК Базис",
} as const;

export type CarrierCode = keyof typeof CARRIER_LOGO_ALT;

// Специальные маршруты для отдельных перевозчиков.
// Если записи нет — ТК едет по полному LTL_TEST_ROUTES.
export const CARRIER_SPECIFIC_ROUTES: Partial<
  Record<CarrierCode, readonly LtlRoute[]>
> = {
  // Вернер возит только из Москвы.
  WERNER: LTL_TEST_ROUTES.filter((route) => route.from === "Москва"),

  CTSGROUP: [
    { from: "Москва", to: "Екатеринбург" },
    { from: "Москва", to: "Казань" },
    { from: "Москва", to: "Санкт-Петербург" },
  ],

  BSD: [
    { from: "Казань", to: "Санкт-Петербург" },
    { from: "Москва", to: "Казань" },
    { from: "Москва", to: "Санкт-Петербург" },
  ],

  // Остальные (MAGISTRALTK, SIBTEHNOTRANS, RTKBAZIS, TKKIT, VOZOVOZ)
  // сейчас не ограничиваем: либо добавим позже, либо проверяем
  // отдельными тестами по конкретным маршрутам (см. MOSCOW_NOVOSIBIRSK_ROUTE,
  // NOVOMOSKOVSK_IRKUTSK_ROUTE и т.п.).
};

// Основной пул ТК, который проверяем по матрице LTL_TEST_ROUTES.
// Остальных можно добивать отдельными тестами.
export const LTL_CARRIERS_UNDER_TEST: CarrierCode[] = [
  "BSD",
  "GLAVTRASSA",
  "WERNER",
  "CTSGROUP",
];

// Для заданного маршрута вернуть список ТК, которые должны его обслуживать.
export function getCarriersForRoute(route: LtlRoute): CarrierCode[] {
  return LTL_CARRIERS_UNDER_TEST.filter((carrier) => {
    const routesForCarrier =
      CARRIER_SPECIFIC_ROUTES[carrier] ?? LTL_TEST_ROUTES;

    return routesForCarrier.some(
      (r) => r.from === route.from && r.to === route.to
    );
  });
}

// Отдельный список ТК, которых мы точно видели на маршруте Москва → Новосибирск.
// Используем для точечной проверки логотипов.
export const MOSCOW_NOVOSIBIRSK_CARRIERS: readonly CarrierCode[] = [
  "GLAVTRASSA",
  "WERNER",
  "MAGISTRALTK",
  "SIBTEHNOTRANS",
  "RTKBAZIS",
  "TKKIT",
  "VOZOVOZ",
];

// --- Параметры LTL-груза ---------------------------------------------------

export const LTL_PARAMETERS = {
  volumeM3: 3,
  weightKg: 300,
  declaredValueMin: 10000,
  declaredValueMax: 20000,
} as const;

// --- DaData -----------------------------------------------------------------

// data-test-id подсказок DaData для городов.
// Формат: dadata-suggestion-<cityFiasId>
export const DADATA_TEST_IDS: Record<CityName, string> = {
  Москва: "dadata-suggestion-0c5b2444-70a0-4932-980c-b4dc0d3f02b5",
  "Санкт-Петербург": "dadata-suggestion-c2deb16a-0330-4f05-821f-1d09c93331e6",
  Казань: "dadata-suggestion-93b3df57-4c89-44df-ac42-96f05e9cd3b9",
  "Нижний Новгород": "dadata-suggestion-555e7d61-d9a7-4ba6-9770-6caa8198c483",
  Екатеринбург: "dadata-suggestion-2763c110-cb8b-416a-9dac-ad28a55b4402",
  Новомосковск: "dadata-suggestion-0b6e326e-74ca-4e24-93d4-2c385c292bb5",
  Иркутск: "dadata-suggestion-8eeed222-72e7-47c3-ab3a-9a553c31cf72",
  Новосибирск: "dadata-suggestion-8dea00e3-9aab-4d8e-887c-ef2aaa546456",
};

// --- FTL pecom.ru (staging, ПЭК) -------------------------------------------

export const PECOM_FTL_LOGO_ALT = "Логотип ТК ПЭК";

export const PECOM_FTL_RESULTS_TIMEOUT = 20000;

export type PecomFtlRouteConfig = {
  title: string; // используется в названии теста
  url: string;
};

export const PECOM_FTL_STAGING_ROUTES: readonly PecomFtlRouteConfig[] = [
  {
    title: "Москва-Санкт-Петербург",
    url: "https://staging.otdo.net/ftl/search/ae93fd54-88ea-4a8c-a732-ad30aa5eaf77",
  },
  {
    title: "Москва-Челябинск",
    url: "https://staging.otdo.net/ftl/search/ab584d7b-bcf6-4f90-b656-43669d4e4167",
  },
  {
    title: "Москва-Ростов-на-Дону",
    url: "https://staging.otdo.net/ftl/search/fd84a71c-19bf-4386-b1b0-fd459435e624",
  },
  {
    title: "Москва-Краснодар",
    url: "https://staging.otdo.net/ftl/search/c0cccc38-0450-4edc-aee3-8f6a5ec6602d",
  },
  {
    title: "Москва-Новосибирск",
    url: "https://staging.otdo.net/ftl/search/729a60c7-3fcd-4b68-a86b-c24605f3cf0b",
  },
  {
    title: "Москва-Казань",
    url: "https://staging.otdo.net/ftl/search/0dd96b96-4741-4250-af62-d1169499b810",
  },
  {
    title: "Москва-Тюмень",
    url: "https://staging.otdo.net/ftl/search/9d63c4c5-451b-450c-a0d2-ef7598af830d",
  },
  {
    title: "Москва-Мурманск",
    url: "https://staging.otdo.net/ftl/search/68b336dd-04c1-4bf1-8fe1-b51837c8b82d",
  },
  {
    title: "Москва-Омск",
    url: "https://staging.otdo.net/ftl/search/7c959f92-76b9-4eea-8020-01574db336b9",
  },
  {
    title: "Москва-Уфа",
    url: "https://staging.otdo.net/ftl/search/079578d3-8188-492f-aff9-0add9b321b0a",
  },
  {
    title: "Москва-Самара",
    url: "https://staging.otdo.net/ftl/search/a898fb9f-17be-4ab4-9d13-354d771edd15",
  },
  {
    title: "Москва-Красноярск",
    url: "https://staging.otdo.net/ftl/search/ce659a67-3823-4ebb-a83c-8afa233c5445",
  },
  {
    title: "Москва-Пермь",
    url: "https://staging.otdo.net/ftl/search/4c5bc7e7-eaa5-4f70-9d8e-b73e87252bd3",
  },
  {
    title: "Маршрут Москва-Воронеж (FTL ПЭК)",
    url: "https://staging.otdo.net/ftl/search/1b9f5c63-eadf-4c3b-b9fd-64175920f9a3",
  },
] as const;

