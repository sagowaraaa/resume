// tests/smoke/staging/smoke.staging.spec.ts
//
// Smoke-тесты для трёх staging-окружений:
//   • staging.otdo.net          — основное приложение (поиск грузоперевозок)
//   • staging.operations.otdo.net — портал перевозчика
//   • staging.admin.otdo.net    — административная панель
//
// Цель: убедиться, что сервисы живы, отвечают 2xx, авторизация работает
// и ключевые UI-элементы присутствуют на экране.

import { test, expect, type Page } from "@playwright/test";

// ─── Константы ────────────────────────────────────────────────────────────────

const URLS = {
  STAGING_ROOT: "https://staging.otdo.net/",
  OPERATIONS: "https://staging.operations.otdo.net",
  OPERATIONS_LOGIN: "https://staging.operations.otdo.net/login",
  OPERATIONS_ORDERS: "https://staging.operations.otdo.net/order?pageSize=10&currentPage=1",
  ADMIN: "https://staging.admin.otdo.net",
  ADMIN_LOGIN: "https://staging.admin.otdo.net/login",
  ADMIN_ORDERS: "https://staging.admin.otdo.net/order",
} as const;

const AUTH = {
  EMAIL: "admin@carrier.com",
  PASSWORD: "v4N8yeW4Ky4SAtg",
} as const;

const TIMEOUT = {
  PAGE: 15000,
  ELEMENT: 8000,
  RESPONSE: 10000,
} as const;

const TEST_IDS = {
  SEARCH_SUBMIT: "search-submit-button",
  PRIMARY_TABS: "primary-service-tabs",
  TAB_LTL: "load-tab-ltl",
  TAB_FTL: "load-tab-ftl",
  TAB_AIR: "load-tab-air",
  DESTINATION_FROM: "destination-input-from",
  DESTINATION_TO: "destination-input-to",
  PARAMETERS_TRIGGER: "parameters-input-trigger",
  HEADER_AUTH: "header-auth-button",
} as const;

// ─── Хелперы ──────────────────────────────────────────────────────────────────

async function loginToOperations(page: Page) {
  await page.goto(URLS.OPERATIONS_LOGIN, { waitUntil: "domcontentloaded" });
  await page.getByRole("textbox", { name: "Email" }).fill(AUTH.EMAIL);
  await page.locator('input[type="password"]').fill(AUTH.PASSWORD);
  await page.getByRole("button", { name: "Войти" }).click();
  await page.waitForURL(/\/order/, { timeout: TIMEOUT.PAGE });
}

async function loginToAdmin(page: Page) {
  await page.goto(URLS.ADMIN_LOGIN, { waitUntil: "domcontentloaded" });
  await page.getByRole("textbox", { name: "Введите почту" }).fill(AUTH.EMAIL);
  await page.getByRole("textbox", { name: "Введите пароль" }).fill(AUTH.PASSWORD);
  await page.getByRole("button", { name: "Войти в систему" }).click();
  await page.waitForURL(/\/dashboard/, { timeout: TIMEOUT.PAGE });
}

// ─── SM-01 — SM-07: staging.otdo.net ─────────────────────────────────────────

test.describe("Smoke — staging.otdo.net", () => {
  test.describe.configure({ mode: "serial" });

  test.beforeEach(async ({ context }) => {
    await context.route(/mc\.yandex/, (r) => r.abort());
  });

  test("SM-01 — страница отвечает 2xx", async ({ page }) => {
    const response = await page.goto(URLS.STAGING_ROOT, {
      waitUntil: "domcontentloaded",
      timeout: TIMEOUT.RESPONSE,
    });
    expect(response, "Нет HTTP-ответа").not.toBeNull();
    expect(
      response!.ok(),
      `Статус ответа ${response!.status()} — ожидался 2xx`,
    ).toBeTruthy();
  });

  test("SM-02 — title и заголовок страницы корректны", async ({ page }) => {
    await page.goto(URLS.STAGING_ROOT, { waitUntil: "domcontentloaded" });
    const title = await page.title();
    expect(title).toMatch(/ot\.do|ОТ\.ДО|отидо/i);
  });

  test("SM-03 — блок вкладок сервисов виден", async ({ page }) => {
    await page.goto(URLS.STAGING_ROOT, { waitUntil: "domcontentloaded" });
    const tabs = page.locator(`[data-test-id="${TEST_IDS.PRIMARY_TABS}"]`).first();
    await expect(tabs).toBeVisible({ timeout: TIMEOUT.ELEMENT });
  });

  test("SM-04 — вкладки LTL / FTL / AIR и кнопка «Найти» видны", async ({ page }) => {
    await page.goto(URLS.STAGING_ROOT, { waitUntil: "domcontentloaded" });

    await expect(
      page.locator(`[data-test-id="${TEST_IDS.TAB_LTL}"]`).first(),
    ).toBeVisible({ timeout: TIMEOUT.ELEMENT });

    await expect(
      page.locator(`[data-test-id="${TEST_IDS.TAB_FTL}"]`).first(),
    ).toBeVisible({ timeout: TIMEOUT.ELEMENT });

    await expect(
      page.locator(`[data-test-id="${TEST_IDS.TAB_AIR}"]`).first(),
    ).toBeVisible({ timeout: TIMEOUT.ELEMENT });

    await expect(
      page.locator(`[data-test-id="${TEST_IDS.SEARCH_SUBMIT}"]`).first(),
    ).toBeVisible({ timeout: TIMEOUT.ELEMENT });
  });

  test("SM-05 — поля «Откуда» / «Куда» и «Параметры» видны", async ({ page }) => {
    await page.goto(URLS.STAGING_ROOT, { waitUntil: "domcontentloaded" });

    await expect(
      page.locator(`[data-test-id="${TEST_IDS.DESTINATION_FROM}"]`).first(),
    ).toBeVisible({ timeout: TIMEOUT.ELEMENT });

    await expect(
      page.locator(`[data-test-id="${TEST_IDS.DESTINATION_TO}"]`).first(),
    ).toBeVisible({ timeout: TIMEOUT.ELEMENT });

    await expect(
      page.locator(`[data-test-id="${TEST_IDS.PARAMETERS_TRIGGER}"]`).first(),
    ).toBeVisible({ timeout: TIMEOUT.ELEMENT });
  });

  test("SM-06 — кнопка авторизации в шапке видна", async ({ page }) => {
    await page.goto(URLS.STAGING_ROOT, { waitUntil: "domcontentloaded" });
    await expect(
      page.locator(`[data-test-id="${TEST_IDS.HEADER_AUTH}"]`).first(),
    ).toBeVisible({ timeout: TIMEOUT.ELEMENT });
  });

  test("SM-07 — страница /cep отвечает 2xx и содержит форму поиска", async ({ page }) => {
    const response = await page.goto("https://staging.otdo.net/cep", {
      waitUntil: "domcontentloaded",
    });
    expect(response!.ok(), `Статус ${response!.status()}`).toBeTruthy();
    await expect(
      page.locator(`[data-test-id="${TEST_IDS.SEARCH_SUBMIT}"]`).first(),
    ).toBeVisible({ timeout: TIMEOUT.ELEMENT });
  });
});

// ─── SM-08 — SM-13: staging.operations.otdo.net ──────────────────────────────

test.describe("Smoke — staging.operations.otdo.net", () => {
  test.describe.configure({ mode: "serial" });

  test("SM-08 — страница логина отвечает 2xx", async ({ page }) => {
    const response = await page.goto(URLS.OPERATIONS_LOGIN, {
      waitUntil: "domcontentloaded",
    });
    expect(response!.ok(), `Статус ${response!.status()}`).toBeTruthy();
  });

  test("SM-09 — форма логина содержит поля Email и Пароль", async ({ page }) => {
    await page.goto(URLS.OPERATIONS_LOGIN, { waitUntil: "domcontentloaded" });
    await expect(page.getByRole("textbox", { name: "Email" })).toBeVisible({
      timeout: TIMEOUT.ELEMENT,
    });
    await expect(page.locator('input[type="password"]')).toBeVisible({
      timeout: TIMEOUT.ELEMENT,
    });
    await expect(page.getByRole("button", { name: "Войти" })).toBeVisible({
      timeout: TIMEOUT.ELEMENT,
    });
  });

  test("SM-10 — авторизация выполняется успешно", async ({ page }) => {
    await loginToOperations(page);
    expect(page.url()).toMatch(/staging\.operations\.otdo\.net\/order/);
  });

  test("SM-11 — таблица заказов отображается после логина", async ({ page }) => {
    await loginToOperations(page);
    await expect(page.getByRole("table").first()).toBeVisible({
      timeout: TIMEOUT.ELEMENT,
    });
  });

  test("SM-12 — таблица содержит колонки Статус и Тип загрузки", async ({ page }) => {
    await loginToOperations(page);
    const header = page.getByRole("row").first();
    await expect(header).toContainText("Статус", { timeout: TIMEOUT.ELEMENT });
    await expect(header).toContainText("Тип загрузки", { timeout: TIMEOUT.ELEMENT });
  });

  test("SM-13 — навигация «Транзакции» и «Клиенты» присутствует", async ({ page }) => {
    await loginToOperations(page);
    await expect(page.getByRole("link", { name: "Транзакции" })).toBeVisible({
      timeout: TIMEOUT.ELEMENT,
    });
    await expect(page.getByRole("link", { name: "Клиенты" })).toBeVisible({
      timeout: TIMEOUT.ELEMENT,
    });
  });
});

// ─── SM-14 — SM-20: staging.admin.otdo.net ───────────────────────────────────

test.describe("Smoke — staging.admin.otdo.net", () => {
  test.describe.configure({ mode: "serial" });

  test("SM-14 — страница логина отвечает 2xx", async ({ page }) => {
    const response = await page.goto(URLS.ADMIN_LOGIN, {
      waitUntil: "domcontentloaded",
    });
    expect(response!.ok(), `Статус ${response!.status()}`).toBeTruthy();
  });

  test("SM-15 — форма логина содержит поля почты и пароля", async ({ page }) => {
    await page.goto(URLS.ADMIN_LOGIN, { waitUntil: "domcontentloaded" });
    await expect(
      page.getByRole("textbox", { name: "Введите почту" }),
    ).toBeVisible({ timeout: TIMEOUT.ELEMENT });
    await expect(
      page.getByRole("textbox", { name: "Введите пароль" }),
    ).toBeVisible({ timeout: TIMEOUT.ELEMENT });
    await expect(
      page.getByRole("button", { name: "Войти в систему" }),
    ).toBeVisible({ timeout: TIMEOUT.ELEMENT });
  });

  test("SM-16 — авторизация выполняется успешно", async ({ page }) => {
    await loginToAdmin(page);
    expect(page.url()).toMatch(/staging\.admin\.otdo\.net\/dashboard/);
  });

  test("SM-17 — дашборд содержит навигацию по разделам", async ({ page }) => {
    await loginToAdmin(page);
    await expect(page.getByRole("link", { name: "Главная" })).toBeVisible({
      timeout: TIMEOUT.ELEMENT,
    });
    await expect(page.getByRole("link", { name: "Заказы" })).toBeVisible({
      timeout: TIMEOUT.ELEMENT,
    });
  });

  test("SM-18 — страница /order доступна и содержит таблицу заказов", async ({ page }) => {
    await loginToAdmin(page);
    await page.goto(URLS.ADMIN_ORDERS, { waitUntil: "domcontentloaded" });
    await expect(page.getByRole("table").first()).toBeVisible({
      timeout: TIMEOUT.ELEMENT,
    });
  });

  test("SM-19 — таблица заказов содержит колонки Статус и Тип заказа", async ({ page }) => {
    await loginToAdmin(page);
    await page.goto(URLS.ADMIN_ORDERS, { waitUntil: "domcontentloaded" });
    const header = page.getByRole("row").first();
    await expect(header).toContainText("Статус", { timeout: TIMEOUT.ELEMENT });
    await expect(header).toContainText("Тип заказа", { timeout: TIMEOUT.ELEMENT });
  });

  test("SM-20 — в таблице есть хотя бы одна строка заказа со статусом «Ожидает»", async ({ page }) => {
    await loginToAdmin(page);
    await page.goto(URLS.ADMIN_ORDERS, { waitUntil: "domcontentloaded" });
    const waitingRow = page
      .getByRole("row")
      .filter({ hasText: "Ожидает" })
      .first();
    await expect(waitingRow).toBeVisible({ timeout: TIMEOUT.ELEMENT });
  });
});
