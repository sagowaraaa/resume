// tests/service/regression/routesLTL/constants.ts

// --- Города и маршруты LTL -------------------------------------------------

export type CityName =
  | "Москва"
  | "Санкт-Петербург"
  | "Казань"
  | "Нижний Новгород"
  | "Екатеринбург";

export type LtlRoute = {
  from: CityName;
  to: CityName;
};

// Маршруты, которые гоняем для логотипов ТК (LTL).
// Добавить маршрут → дописать элемент массива.
export const LTL_TEST_ROUTES: readonly LtlRoute[] = [
  { from: "Москва", to: "Санкт-Петербург" },
  { from: "Санкт-Петербург", to: "Москва" },
  { from: "Москва", to: "Казань" },
  { from: "Казань", to: "Москва" },
  { from: "Москва", to: "Нижний Новгород" },
  { from: "Нижний Новгород", to: "Москва" },
  { from: "Москва", to: "Екатеринбург" },
] as const;

// --- Перевозчики и логотипы -------------------------------------------------

// Добавить новую ТК:
// 1) Добавить запись в CARRIER_LOGO_ALT.
// 2) Добавить код в LTL_CARRIERS_UNDER_TEST.
// 3) (Опционально) задать свой набор маршрутов в CARRIER_SPECIFIC_ROUTES.
export const CARRIER_LOGO_ALT = {
  BSD: "Логотип ТК БСД",
  GLAVTRASSA: "Логотип ТК Главтрасса",
  WERNER: "Логотип ТК Вернер Логистика",
  CTSGROUP: "Логотип ТК Центральная Транспортная Служба (ЦТС)",
  // TKKIT: "Логотип ТК КИТ",
  // VOZOVOZ: "Логотип ТК Возовоз",
  // SIBTEHNOTRANS: "Логотип ТК Сибтехнотранс",
  // MAGISTRALTK: "Логотип ТК Магистраль",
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
};

export const LTL_CARRIERS_UNDER_TEST: CarrierCode[] = [
  "BSD",
  "GLAVTRASSA",
  "WERNER",
  "CTSGROUP",
  // "TKKIT",
  // "VOZOVOZ",
  // "SIBTEHNOTRANS",
  // "MAGISTRALTK",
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

// --- Параметры LTL-груза ----------------------------------------------------

export const LTL_PARAMETERS = {
  volumeM3: 3,
  weightKg: 300,
  declaredValueMin: 10000,
  declaredValueMax: 20000,
} as const;

export const LTL_SEARCH_TIMEOUT = 80000;

// --- DaData-------------------------------------------

export const DADATA_TEST_IDS: Record<CityName, string> = {
  Москва: "dadata-suggestion-0c5b2444-70a0-4932-980c-b4dc0d3f02b5",
  "Санкт-Петербург": "dadata-suggestion-c2deb16a-0330-4f05-821f-1d09c93331e6",
  Казань: "dadata-suggestion-93b3df57-4c89-44df-ac42-96f05e9cd3b9",
  "Нижний Новгород": "dadata-suggestion-555e7d61-d9a7-4ba6-9770-6caa8198c483",
  Екатеринбург: "dadata-suggestion-2763c110-cb8b-416a-9dac-ad28a55b4402",
};
