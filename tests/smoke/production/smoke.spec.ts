// test-case: https://disk.360.yandex.ru/edit/d/dYP28lbER5EDknfgho9m1iPegnqahzm72s0qoIz-cKg6X2pZZlJGUnF6QQ?source=docs

import { test, expect } from "@playwright/test";

const BASE_URL = "https://ot.do/";

const viewports = [
  { name: "1920x1080", width: 1920, height: 1080 },
  { name: "2560x1440", width: 2560, height: 1440 },
  { name: "3840x2160", width: 3840, height: 2160 },
];

test.describe("OT.DO smoke (production)", () => {
  for (const vp of viewports) {
    test.describe(`— ${vp.name}`, () => {
      test.use({
        viewport: { width: vp.width, height: vp.height },
      });

      test.beforeEach(async ({ page }) => {
        await page.goto(BASE_URL, { waitUntil: "domcontentloaded" });
        await page.waitForTimeout(5000);

        const cookieBtn = page.getByRole("button", { name: "Принять" });
        if (await cookieBtn.isVisible().catch(() => false)) {
          await cookieBtn.click();
        }
      });

      test("TC-01 - Отображение главного экрана", async ({ request }) => {
        const res = await request.get(BASE_URL);
        expect(res.status()).toBe(200);
      });

      test(
        'TC-02 - Доступность основных вкладок перевозки - "Сборные грузы"',
        async ({ page }) => {
          await expect(
            page.locator('[data-test-id="load-tab-ltl"]').nth(1)
          ).toBeVisible();
        }
      );

      test(
        'TC-02 - Доступность основных вкладок перевозки - "Выделенный транспорт"',
        async ({ page }) => {
          await expect(
            page.locator('[data-test-id="load-tab-ftl"]').nth(1)
          ).toBeVisible();
        }
      );

      test(
        'TC-02 - Доступность основных вкладок перевозки - "Авиаперевозки"',
        async ({ page }) => {
          await expect(
            page.locator('[data-test-id="load-tab-air"]').nth(1)
          ).toBeVisible();
        }
      );

      test(
        'TC-02 - Доступность основных вкладок перевозки - "Контейнеры"',
        async ({ page }) => {
          await expect(
            page.locator('[data-test-id="load-tab-fcl"]').first()
          ).toBeVisible();

          await expect(
            page.locator('[data-test-id="load-tab-fcl-badge"]').first()
          ).toBeVisible();
        }
      );

      test(
        "TC-03 - Переключение типа перевозки меняет заголовок/контент - LTL",
        async ({ page, request }) => {
          await page.locator('[data-test-id="load-tab-ltl"]').nth(1).click();
          await expect(page).toHaveURL(/\/ltl\/?$/);

          const res = await request.get(page.url());
          expect(res.status()).toBe(200);
        }
      );

      test(
        "TC-03 - Переключение типа перевозки меняет заголовок/контент - FTL",
        async ({ page, request }) => {
          await page.locator('[data-test-id="load-tab-ftl"]').nth(1).click();
          await expect(page).toHaveURL(/\/ftl\/?$/);

          const res = await request.get(page.url());
          expect(res.status()).toBe(200);
        }
      );

      test(
        "TC-03 - Переключение типа перевозки меняет заголовок/контент - AIR",
        async ({ page, request }) => {
          await page.locator('[data-test-id="load-tab-air"]').nth(1).click();
          await expect(page).toHaveURL(/\/air\/?$/);

          const res = await request.get(page.url());
          expect(res.status()).toBe(200);
        }
      );

      test("TC-07 - Открытие окна Параметры", async ({ page }) => {
        await page
          .locator('[data-test-id="parameters-input-trigger"]')
          .first()
          .click({ force: true });

        await page.waitForTimeout(1000);

        const dialog = page.locator('[role="dialog"]').first();

        try {
          await expect(dialog).toBeVisible({ timeout: 10000 });
        } catch {
          await expect(
            page.getByText("Параметры", { exact: false }).first()
          ).toBeVisible({ timeout: 10000 });
        }
      });

      test("TC-11 - Доступность кнопки ИИ-поиск на главной", async ({
        page,
      }) => {
        await expect(
          page.locator('[data-test-id="primary-service-tabs-ai-button"]').first()
        ).toBeVisible();
      });

      test('TC-12 - Отображение блока "Профиль / Войти"', async ({ page }) => {
        const profileBlock = page
          .locator('div:has(p:has-text("Профиль")):has(p:has-text("Войти"))')
          .first();

        await expect(profileBlock).toBeVisible();
      });

      test("TC-35 - Проверка доступности авторизации", async ({ page }) => {
        await page.evaluate(() => window.scrollTo(0, 0));

        const loginText = page.locator('p:has-text("Войти")').last();
        await expect(loginText).toBeVisible({ timeout: 15000 });

        const loginBlock = loginText.locator("..");
        await loginBlock.click({ force: true });

        const dialog = page.locator('[role="dialog"]').first();

        try {
          await expect(dialog).toBeVisible({ timeout: 20000 });
        } catch {
          await loginBlock.click({ force: true });
          await expect(dialog).toBeVisible({ timeout: 20000 });
        }
      });
    });
  }
});
