// tests/service/regression/routesLTL/constants.ts

// --- Города и маршруты LTL -------------------------------------------------

// Названия городов, с которыми работаем в маршрутах
export type CityName =
  | "Москва"
  | "Санкт-Петербург"
  | "Казань"
  | "Нижний Новгород";

export type LtlRoute = {
  from: CityName;
  to: CityName;
};

// Маршруты, которые гоняем для логотипов ТК (LTL)
//
// 💡 Как добавить ещё маршрут:
//    просто допиши новую пару { from: 'Город A', to: 'Город B' } в массив.
//    Все тесты (staging/prod, все ТК из LTL_CARRIERS_UNDER_TEST) подхватят его автоматически.
export const LTL_TEST_ROUTES: readonly LtlRoute[] = [
  { from: "Москва", to: "Санкт-Петербург" },
  { from: "Санкт-Петербург", to: "Москва" },
  { from: "Москва", to: "Казань" },
  { from: "Казань", to: "Москва" },
  { from: "Москва", to: "Нижний Новгород" },
  { from: "Нижний Новгород", to: "Москва" },
] as const;

// --- Перевозчики и логотипы -------------------------------------------------

// Alt-тексты логотипов ТК.
//
// 💡 Как добавить новую ТК в LTL-набор:
//    1) Добавь сюда новую пару код → alt, например:
//         PEK: 'Логотип ТК ПЭК',
//         DELLIN: 'Логотип Деловые Линии',
//    2) Добавь код этой ТК в массив LTL_CARRIERS_UNDER_TEST ниже.
//    3) Готово: тесты сами создадутся для всех маршрутов и обоих окружений.
export const CARRIER_LOGO_ALT = {
  BSD: "Логотип ТК БСД",
  GLAVTRASSA: "Логотип ТК Главтрасса",
  WERNER: "Логотип ТК Вернер Логистика",
  TKKIT: "Логотип ТК КИТ",
  VOZOVOZ: "Логотип ТК Возовоз",
  CTSGROUP: "Логотип ТК Центральная Транспортная Служба (ЦТС)",
  SIBTEHNOTRANS: "Логотип ТК Сибтехнотранс",
  MAGISTRALTK: "Логотип ТК Магистраль",
  // PEK: 'Логотип ТК ПЭК',
  // DELLIN: 'Логотип Деловые Линии',
} as const;

export type CarrierCode = keyof typeof CARRIER_LOGO_ALT;

// Какие ТК сейчас гоняем в LTL-наборе.
//
// Инструкция от Азатки, вдруг шо:
//   - Добавили новую ТК в CARRIER_LOGO_ALT (например, PEK).
//   - Подставили её сюда: ['BSD', 'PEK'].
//   - Всё: новый перевозчик автоматически поедет по всем маршрутам,
//     и на стейдже, и на проде, без правок в спеках и index.ts.
export const LTL_CARRIERS_UNDER_TEST: CarrierCode[] = [
  "BSD",
  "GLAVTRASSA",
  "WERNER",
  "TKKIT",
  "VOZOVOZ",
  "CTSGROUP",
  "SIBTEHNOTRANS",
  "MAGISTRALTK",
];

// --- Параметры LTL-груза ----------------------------------------------------

export const LTL_PARAMETERS = {
  volumeM3: 3,
  weightKg: 300,
  declaredValueMin: 10000,
  declaredValueMax: 20000,
} as const;

// Таймаут ожидания результатов поиска
export const LTL_SEARCH_TIMEOUT = 80000;

// --- DaData-подсказки для городов ------------------------------------------

// Жёсткое сопоставление: город → data-test-id подсказки DaData.
export const CITY_SUGGESTION_TEST_IDS: Record<CityName, string> = {
  Москва: "dadata-suggestion-0c5b2444-70a0-4932-980c-b4dc0d3f02b5",
  "Санкт-Петербург": "dadata-suggestion-c2deb16a-0330-4f05-821f-1d09c93331e6",
  Казань: "dadata-suggestion-93b3df57-4c89-44df-ac42-96f05e9cd3b9",
  "Нижний Новгород": "dadata-suggestion-555e7d61-d9a7-4ba6-9770-6caa8198c483",
};
