import {
  test,
  expect,
  type Locator,
  type Page,
  type TestInfo,
} from "@playwright/test";
import fs from "fs";
import {
  LTL_URL_2_200_MSK_SPB,
  LTL_URL_1_60_MSK_SPB,
  FTL_URL_20T_TENT_PROGRUZ_RUTRANS,
  FTL_URL_20T_TENT_CHELYABINSK_MOSCOW,
  AIR_URL_3_100_MSK_SPB,
  AIR_URL_5_400_KZN_MSK,
  LTL_URL_2_200_MSK_KGD_GURJEVSK,
} from "./constants";

test.describe.configure({ timeout: 300000 });

test.beforeEach(async ({ context }) => {
  // Помечаем все запросы как автотест — бэкенд может фильтровать их из аналитики и SEO-статистики.
  await context.setExtraHTTPHeaders({ "X-Playwright-Test": "1" });

  // Блокируем Яндекс Метрику и смежные трекеры.
  await context.route(
    /https?:\/\/(mc\.yandex\.(ru|com)|mc\.webvisor\.org|an\.yandex\.ru|yandex\.ru\/clck)\//i,
    async (route) => {
      await route.abort();
    },
  );
});

const SCROLL_STEP_PX = 1200;
const SCROLL_PAUSE_MS = 500;
const MAX_SCROLL_ATTEMPTS = 8;
const DECLARED_VALUE_MIN = 15000;
const DECLARED_VALUE_MAX = 16000;

// scroll для lazy
async function scrollUntilVisible(
  page: Page,
  locator: Locator,
): Promise<boolean> {
  let isVisible = await locator.isVisible().catch(() => false);

  if (isVisible) {
    return true;
  }

  for (let i = 0; i < MAX_SCROLL_ATTEMPTS; i++) {
    await page.mouse.wheel(0, SCROLL_STEP_PX);
    await page.waitForTimeout(SCROLL_PAUSE_MS);

    isVisible = await locator.isVisible().catch(() => false);

    if (isVisible) {
      return true;
    }
  }

  return false;
}

function getRandomDeclaredValue(): number {
  return (
    Math.floor(
      Math.random() * (DECLARED_VALUE_MAX - DECLARED_VALUE_MIN + 1),
    ) + DECLARED_VALUE_MIN
  );
}

type AdditionalServicesCarrier = {
  carrierName: string;
  logoAlt: string;
  services: string[];
};

type LtlAdditionalServicesCase = {
  routeName: string;
  url: string;
  carriers: AdditionalServicesCarrier[];
};

type LogoCase = {
  name: string;
  url: string;
  expectedLogos: string[];
};

// Кейсы для LTL additional services храним по маршрутам.
// Это удобно, когда набор перевозчиков и/или набор доп. услуг отличается от маршрута к маршруту.
// Если появится новый маршрут — добавляем новый объект в массив.
// Если на конкретном маршруте есть уникальный перевозчик (например, Сократ только для Калининграда) —
// добавляем его только в carriers этого маршрута.
const ltlAdditionalServicesCases: LtlAdditionalServicesCase[] = [
  {
    routeName: "LTL_2_200_MSK_SPB",
    url: LTL_URL_2_200_MSK_SPB,
    carriers: [
      {
        carrierName: "Werner",
        logoAlt: "Логотип ТК Вернер Логистика",
        services: [
          "Обрешетка",
          "Паллетный борт",
          "Пузырчатая пленка",
          "Мягкая упаковка (стрейч-пленка)",
          "Паллетирование",
          "Возврат документов",
          "Сейф-пакет для документов",
          "Страхование",
        ],
      },
      {
        carrierName: "Главтрасса",
        logoAlt: "Логотип ТК Главтрасса",
        services: [
          "Пузырчатая пленка",
          "Мягкая упаковка (стрейч-пленка)",
          "Паллетирование",
          "Возврат документов",
          "Страхование",
        ],
      },
      {
        carrierName: "ЦТС",
        logoAlt: "Логотип ТК Центральная Транспортная Служба (ЦТС)",
        services: [
          "Пузырчатая пленка",
          "Мягкая упаковка (стрейч-пленка)",
          "Страхование",
        ],
      },
      {
        carrierName: "БСД",
        logoAlt: "Логотип ТК БСД",
        services: [
          "Пузырчатая пленка",
          "Мягкая упаковка (стрейч-пленка)",
          "Паллетирование",
          "Возврат документов",
          "Страхование",
        ],
      },
      {
        carrierName: "Возовоз",
        logoAlt: "Логотип ТК Возовоз",
        services: [
          "Обрешетка",
          "Паллетный борт",
          "Пузырчатая пленка",
          "Мягкая упаковка (стрейч-пленка)",
          "Паллетирование",
          "Страхование",
        ],
      },
      {
        carrierName: "Новая Линия",
        logoAlt: "Логотип ТК Новая Линия",
        services: [
          "Обрешетка",
          "Паллетный борт",
          "Пузырчатая пленка",
          "Мягкая упаковка (стрейч-пленка)",
          "Паллетирование",
          "Возврат документов",
        ],
      },
      {
        carrierName: "РТК Базис",
        logoAlt: "Логотип ТК РТК Базис",
        services: ["Обрешетка"],
      },
      {
        carrierName: "Курьер Сервис Экспресс",
        logoAlt: "Логотип ТК Курьер Сервис Экспресс",
        services: [
          "Пузырчатая пленка",
          "Мягкая упаковка (стрейч-пленка)",
          "Страхование",
        ],
      },
      {
        carrierName: "СДЭК",
        logoAlt: "Логотип ТК СДЭК",
        services: ["Пузырчатая пленка", "Страхование"],
      },
    ],
  },
  {
    routeName: "LTL_1_60_MSK_SPB",
    url: LTL_URL_1_60_MSK_SPB,
    carriers: [
      {
        carrierName: "Werner",
        logoAlt: "Логотип ТК Вернер Логистика",
        services: [
          "Обрешетка",
          "Паллетный борт",
          "Пузырчатая пленка",
          "Мягкая упаковка (стрейч-пленка)",
          "Паллетирование",
          "Возврат документов",
          "Сейф-пакет для документов",
          "Страхование",
        ],
      },
      {
        carrierName: "Главтрасса",
        logoAlt: "Логотип ТК Главтрасса",
        services: [
          "Пузырчатая пленка",
          "Мягкая упаковка (стрейч-пленка)",
          "Паллетирование",
          "Возврат документов",
          "Страхование",
        ],
      },
      {
        carrierName: "ЦТС",
        logoAlt: "Логотип ТК Центральная Транспортная Служба (ЦТС)",
        services: [
          "Пузырчатая пленка",
          "Мягкая упаковка (стрейч-пленка)",
          "Страхование",
        ],
      },
      {
        carrierName: "БСД",
        logoAlt: "Логотип ТК БСД",
        services: [
          "Пузырчатая пленка",
          "Мягкая упаковка (стрейч-пленка)",
          "Паллетирование",
          "Возврат документов",
          "Страхование",
        ],
      },
      {
        carrierName: "Возовоз",
        logoAlt: "Логотип ТК Возовоз",
        services: [
          "Обрешетка",
          "Паллетный борт",
          "Пузырчатая пленка",
          "Мягкая упаковка (стрейч-пленка)",
          "Паллетирование",
          "Страхование",
        ],
      },
      {
        carrierName: "Новая Линия",
        logoAlt: "Логотип ТК Новая Линия",
        services: [
          "Обрешетка",
          "Паллетный борт",
          "Пузырчатая пленка",
          "Мягкая упаковка (стрейч-пленка)",
          "Паллетирование",
          "Возврат документов",
        ],
      },
      {
        carrierName: "РТК Базис",
        logoAlt: "Логотип ТК РТК Базис",
        services: ["Обрешетка"],
      },
      {
        carrierName: "Курьер Сервис Экспресс",
        logoAlt: "Логотип ТК Курьер Сервис Экспресс",
        services: [
          "Пузырчатая пленка",
          "Мягкая упаковка (стрейч-пленка)",
          "Страхование",
        ],
      },
      {
        carrierName: "СДЭК",
        logoAlt: "Логотип ТК СДЭК",
        services: ["Пузырчатая пленка", "Страхование"],
      },
    ],
  },
  {
    routeName: "LTL_2_200_MSK_KGD_GURJEVSK",
    url: LTL_URL_2_200_MSK_KGD_GURJEVSK,
    carriers: [
      {
        carrierName: "Главтрасса",
        logoAlt: "Логотип ТК Главтрасса",
        services: [
          "Обрешетка",
          "Пузырчатая пленка",
          "Мягкая упаковка (стрейч-пленка)",
          "Паллетирование",
          "Возврат документов",
          "Страхование",
        ],
      },
      {
        carrierName: "Werner",
        logoAlt: "Логотип ТК Вернер Логистика",
        services: [
          "Обрешетка",
          "Паллетный борт",
          "Пузырчатая пленка",
          "Мягкая упаковка (стрейч-пленка)",
          "Паллетирование",
          "Возврат документов",
          "Сейф-пакет для документов",
          "Страхование",
        ],
      },
      {
        carrierName: "СДЭК",
        logoAlt: "Логотип ТК СДЭК",
        services: ["Пузырчатая пленка", "Страхование"],
      },
      {
        carrierName: "Сократ",
        logoAlt: "Логотип ТК Сократ",
        services: ["Паллетирование", "Страхование"],
      },
      {
        carrierName: "КИТ",
        logoAlt: "Логотип ТК КИТ",
        services: [
          "Обрешетка",
          "Пузырчатая пленка",
          "Мягкая упаковка (стрейч-пленка)",
          "Паллетирование",
          "Сейф-пакет для документов",
          "Страхование",
        ],
      },
      {
        carrierName: "Курьер Сервис Экспресс",
        logoAlt: "Логотип ТК Курьер Сервис Экспресс",
        services: ["Страхование"],
      },
    ],
  },
];

// Один кейс = одна выдача + набор логотипов, которые должны присутствовать на странице.
// Для нового маршрута мониторинга логотипов обычно достаточно добавить новый объект сюда.
const logoCases: LogoCase[] = [
  {
    name: "FTL 20т Тент: отображаются нужные логотипы в выдаче Волгоград - Усть-Кут",
    url: FTL_URL_20T_TENT_PROGRUZ_RUTRANS,
    expectedLogos: ["Логотип ТК Прогруз", "Логотип ТК РУТРАНС"],
  },
  {
    name: "FTL 20т Тент: отображаются нужные логотипы в выдаче [Челябинск-Москва]",
    url: FTL_URL_20T_TENT_CHELYABINSK_MOSCOW,
    expectedLogos: [
      "Логотип ТК КЛЕВЕР ЛОГИСТИК",
      "Логотип ТК РУСВЭЙ ЛОГИСТИК",
      "Логотип ТК РУТРАНС",
      "Логотип ТК Прогруз",
    ],
  },
  {
    name: "AIR 100kg 3m: отображаются нужные логотипы в выдаче [Москва-СПБ]",
    url: AIR_URL_3_100_MSK_SPB,
    expectedLogos: [
      "Логотип ТК Карго Джет",
      "Логотип ТК Главтрасса",
      "Логотип ТК КаргоБукинг",
      "Логотип ТК ТК Старт",
      "Логотип ТК КИТ",
    ],
  },
  {
    name: "AIR 400kg 5m: отображаются нужные логотипы в выдаче [Казань-Москва]",
    url: AIR_URL_5_400_KZN_MSK,
    expectedLogos: ["Логотип ТК Главтрасса"],
  },
  {
    name: "LTL 500kg 5m: отображаются нужные логотипы в выдаче [Москва-КалининградскаяОбласть п.Заозерье]",
    url: LTL_URL_2_200_MSK_KGD_GURJEVSK,
    expectedLogos: [
      "Логотип ТК Главтрасса",
      "Логотип ТК Вернер Логистика",
      "Логотип ТК СДЭК",
      "Логотип ТК Сократ",
      "Логотип ТК КИТ",
      "Логотип ТК Курьер Сервис Экспресс",
    ],
  },
];

async function openSearchAndRefreshIfNeeded(
  page: Page,
  url: string,
): Promise<void> {
  await page.goto(url, { waitUntil: "domcontentloaded" });

  // Даём странице стартовый буфер после перехода по URL.
  await page.waitForTimeout(4000);

  const refreshButton = page
    .locator('button[data-slot="button"]')
    .filter({ hasText: /^Обновить$/ })
    .last();

  try {
    // На части маршрутов после открытия сохраненного поиска нужно отдельно прожать "Обновить".
    await refreshButton.waitFor({ state: "visible", timeout: 2000 });
    await refreshButton.evaluate((el: HTMLButtonElement) => el.click());
    await page.waitForTimeout(3000);
  } catch {}

  try {
    const progressbar = page.getByRole("progressbar").last();

    await progressbar.waitFor({ state: "visible", timeout: 2000 });
    await progressbar.waitFor({ state: "hidden", timeout: 30000 });
  } catch {
    // Если progressbar не появился или не удалось дождаться его состояния,
    // продолжаем тест без падения.
  }
  await page.waitForTimeout(3000);
}

async function dismissModalIfOpen(page: Page): Promise<void> {
  const overlay = page.locator(
    '[data-state="open"][aria-describedby="dialog-overlay"]',
  );
  try {
    await overlay.waitFor({ state: "visible", timeout: 1000 });
    await page.keyboard.press("Escape");
    await overlay.waitFor({ state: "hidden", timeout: 3000 });
  } catch {}
}

async function randomizeDeclaredValueAndApply(page: Page): Promise<void> {
  const declaredValue = getRandomDeclaredValue();

  await dismissModalIfOpen(page);

  const parametersTrigger = page.locator(
    '[data-test-id="parameters-input-trigger"]',
  );
  await expect(parametersTrigger).toBeVisible({ timeout: 2000 });

  try {
    await parametersTrigger.click({ timeout: 3000 });
  } catch {
    await dismissModalIfOpen(page);
    await page.waitForTimeout(2000);
    await expect(parametersTrigger).toBeVisible({ timeout: 3000 });
    await parametersTrigger.click({ timeout: 5000 });
  }

  const loadValueInput = page.locator(
    '#load-value-input[placeholder="от 1000 до 100 000 000 ₽"]',
  );

  try {
    await expect(loadValueInput).toBeVisible({ timeout: 2000 });
  } catch {
    // Панель параметров не открылась — кликаем по триггеру ещё раз.
    await page.waitForTimeout(1000);
    await parametersTrigger.click({ timeout: 3000 });
    await expect(loadValueInput).toBeVisible({ timeout: 5000 });
  }

  await loadValueInput.click();
  await loadValueInput.press(
    process.platform === "darwin" ? "Meta+A" : "Control+A",
  );
  await loadValueInput.press("Backspace");
  await loadValueInput.fill(String(declaredValue));

  const applyButton = page.getByRole("button", {
    name: "Применить",
    exact: true,
  });
  await expect(applyButton).toBeVisible({ timeout: 2000 });
  await applyButton.click();

  const searchSubmitButton = page.locator(
    '[data-test-id="search-submit-button"]',
  );
  await expect(searchSubmitButton).toBeVisible({ timeout: 2000 });
  await searchSubmitButton.click();

  try {
    const progressbar = page.getByRole("progressbar").last();
    await progressbar.waitFor({ state: "visible", timeout: 2000 });
    await progressbar.waitFor({ state: "hidden", timeout: 30000 });
  } catch {}
}

async function openSearchAndPrepareState(
  page: Page,
  url: string,
): Promise<void> {
  await openSearchAndRefreshIfNeeded(page, url);
  await randomizeDeclaredValueAndApply(page);
}

async function getOfferScope(page: Page, logoAlt: string): Promise<Locator> {
  const logo = page.locator(`img[alt="${logoAlt}"]:visible`).first();

  await scrollUntilVisible(page, logo);

  try {
    await expect(logo).toBeVisible({ timeout: 3000 });
  } catch {
    // Логотип не найден — скроллим в начало и повторяем поиск.
    await page.mouse.wheel(0, -(MAX_SCROLL_ATTEMPTS * SCROLL_STEP_PX));
    await page.waitForTimeout(SCROLL_PAUSE_MS);
    await scrollUntilVisible(page, logo);
    await expect(logo).toBeVisible({ timeout: 5000 });
  }

  await logo.click();

  await expect(
    page.getByRole("heading", { name: "Подробнее о предложении" }),
  ).toBeVisible();

  const dialogs = page.getByRole("dialog");
  const dialogCount = await dialogs.count();

  return dialogCount > 0 ? dialogs.nth(0) : page.locator("body");
}

async function assertAdditionalServices(
  scope: Locator,
  services: string[],
): Promise<void> {
  await expect(
    scope.getByRole("heading", { name: "Дополнительные услуги" }),
  ).toBeVisible();

  const missingServices: string[] = [];

  for (const service of services) {
    const isVisible = await scope
      .getByText(service, { exact: true })
      .isVisible()
      .catch(() => false);

    if (!isVisible) {
      missingServices.push(service);
    }
  }

  if (missingServices.length > 0) {
    // Повторная проверка: ждём и перепроверяем только те услуги, которые не нашли.
    await scope.page().waitForTimeout(2000);

    const stillMissing: string[] = [];

    for (const service of missingServices) {
      const isVisible = await scope
        .getByText(service, { exact: true })
        .isVisible()
        .catch(() => false);

      if (!isVisible) {
        stillMissing.push(service);
      }
    }

    if (stillMissing.length > 0) {
      throw new Error(`Отсутствуют доп. услуги: ${stillMissing.join(", ")}`);
    }
  }
}

async function assertLogosVisible(
  page: Page,
  expectedLogos: string[],
): Promise<void> {
  const missingLogos: string[] = [];

  for (const alt of expectedLogos) {
    const logo = page.locator(`img[alt="${alt}"]:visible`).first();
    const isVisible = await scrollUntilVisible(page, logo);

    if (!isVisible) {
      missingLogos.push(alt);
    }
  }

  if (missingLogos.length > 0) {
    // Повторная проверка: скроллим в начало и ищем только не найденные логотипы.
    await page.mouse.wheel(0, -(MAX_SCROLL_ATTEMPTS * SCROLL_STEP_PX));
    await page.waitForTimeout(SCROLL_PAUSE_MS);

    const stillMissing: string[] = [];

    for (const alt of missingLogos) {
      const logo = page.locator(`img[alt="${alt}"]:visible`).first();
      const isVisible = await scrollUntilVisible(page, logo);

      if (!isVisible) {
        stillMissing.push(alt);
      }
    }

    if (stillMissing.length > 0) {
      throw new Error(
        `В выдаче отсутствуют логотипы: ${stillMissing.join(", ")}`,
      );
    }
  }
}

test.afterEach(async ({ page }, testInfo: TestInfo) => {
  const configuredRetries =
    typeof testInfo.project.retries === "number" ? testInfo.project.retries : 0;

  const isFailed = testInfo.status !== testInfo.expectedStatus;
  const isFinalAttempt = testInfo.retry === configuredRetries;

  if (!isFailed || !isFinalAttempt) {
    return;
  }

  const failedUrlPath = testInfo.outputPath("failed-url.txt");

  const rawErrorMessage =
    testInfo.errors
      ?.map((error) => error.message)
      .filter(Boolean)
      .join("\n\n") || "Ошибка не найдена";

  const cleanErrorMessage = rawErrorMessage
    .replace(/\u001b\[[0-9;]*m/g, "")
    .replace(/^(Error:\s*)+/i, "")
    .trim();

  fs.writeFileSync(
    failedUrlPath,
    `${testInfo.title} - FAILED\nURL: ${page.url()}\n\nError: ${cleanErrorMessage}\n`,
    "utf-8",
  );

  // Прикладываем URL и текст ошибки только на последней неуспешной попытке,
  // чтобы в артефактах не было лишнего шума от промежуточных retry.
  await testInfo.attach("failed-url", {
    path: failedUrlPath,
    contentType: "text/plain",
  });
});

test.describe("LTL additional services", () => {
  for (const routeCase of ltlAdditionalServicesCases) {
    for (const carrier of routeCase.carriers) {
      test(`${carrier.carrierName}: отображаются все дополнительные услуги [${routeCase.routeName}]`, async ({
        page,
      }) => {
        await openSearchAndPrepareState(page, routeCase.url);

        const scope = await getOfferScope(page, carrier.logoAlt);
        await assertAdditionalServices(scope, carrier.services);
      });
    }
  }
});

test.describe("Search logos monitoring", () => {
  for (const logoCase of logoCases) {
    test(logoCase.name, async ({ page }) => {
      await openSearchAndPrepareState(page, logoCase.url);
      await assertLogosVisible(page, logoCase.expectedLogos);
    });
  }
});
