// tests/smoke/production/smoke.spec.ts
import { test, expect, type Page } from "@playwright/test";
import {
  BASE_URL,
  DASHBOARD,
  DASHBOARD_TEXT,
  VIEWPORTS,
  INDICES,
  TIMEOUTS,
  byTestId,
} from "./constants";

async function closeCookiesIfPresent(page: Page) {
  const cookieBtn = page.getByRole("button", {
    name: DASHBOARD_TEXT.COOKIE_ACCEPT,
  });
  if (await cookieBtn.isVisible().catch(() => false)) {
    await cookieBtn.click();
  }
}

function stickyTab(page: Page, tabTestId: string) {
  return page.locator(byTestId(tabTestId)).nth(INDICES.STICKY_TAB);
}

function firstByTestId(page: Page, testId: string) {
  return page.locator(byTestId(testId)).first();
}

test.describe("OT.DO smoke (production)", () => {
  for (const vp of VIEWPORTS) {
    test.describe(`— ${vp.name}`, () => {
      test.use({
        viewport: { width: vp.width, height: vp.height },
      });

      test.beforeEach(async ({ page }) => {
        await page.goto(BASE_URL, { waitUntil: "domcontentloaded" });
        await page.waitForTimeout(TIMEOUTS.AFTER_GOTO);
        await closeCookiesIfPresent(page);
      });

      test("TC-01 - Отображение главного экрана", async ({ request }) => {
        const res = await request.get(BASE_URL);
        expect(res.status()).toBe(200);
      });

      test('TC-02 - Доступность основных вкладок перевозки - "Сборные грузы"', async ({
        page,
      }) => {
        await expect(stickyTab(page, DASHBOARD.TAB_LTL)).toBeVisible();
      });

      test('TC-02 - Доступность основных вкладок перевозки - "Выделенный транспорт"', async ({
        page,
      }) => {
        await expect(stickyTab(page, DASHBOARD.TAB_FTL)).toBeVisible();
      });

      test('TC-02 - Доступность основных вкладок перевозки - "Авиаперевозки"', async ({
        page,
      }) => {
        await expect(stickyTab(page, DASHBOARD.TAB_AIR)).toBeVisible();
      });

      test('TC-02 - Доступность основных вкладок перевозки - "Контейнеры"', async ({
        page,
      }) => {
        await expect(firstByTestId(page, DASHBOARD.TAB_FCL)).toBeVisible();
        await expect(
          firstByTestId(page, DASHBOARD.TAB_FCL_BADGE),
        ).toBeVisible();
      });

      test("TC-03 - Переключение типа перевозки меняет заголовок/контент - LTL", async ({
        page,
        request,
      }) => {
        await stickyTab(page, DASHBOARD.TAB_LTL).click();
        await expect(page).toHaveURL(/\/ltl\/?$/);

        const res = await request.get(page.url());
        expect(res.status()).toBe(200);
      });

      test("TC-03 - Переключение типа перевозки меняет заголовок/контент - FTL", async ({
        page,
        request,
      }) => {
        await stickyTab(page, DASHBOARD.TAB_FTL).click();
        await expect(page).toHaveURL(/\/ftl\/?$/);

        const res = await request.get(page.url());
        expect(res.status()).toBe(200);
      });

      test("TC-03 - Переключение типа перевозки меняет заголовок/контент - AIR", async ({
        page,
        request,
      }) => {
        await stickyTab(page, DASHBOARD.TAB_AIR).click();
        await expect(page).toHaveURL(/\/air\/?$/);

        const res = await request.get(page.url());
        expect(res.status()).toBe(200);
      });

      test("TC-07 - Открытие окна Параметры", async ({ page }) => {
        await firstByTestId(page, DASHBOARD.PARAMETERS_TRIGGER).click({
          force: true,
        });
        await page.waitForTimeout(TIMEOUTS.SHORT_UI_WAIT);

        const dialog = page.locator('[role="dialog"]').first();

        try {
          await expect(dialog).toBeVisible({
            timeout: TIMEOUTS.PARAMETERS_OPEN_TIMEOUT,
          });
        } catch {
          await expect(
            page.getByText(DASHBOARD_TEXT.PARAMETERS, { exact: false }).first(),
          ).toBeVisible({ timeout: TIMEOUTS.PARAMETERS_OPEN_TIMEOUT });
        }
      });

      test("TC-13 - Закрытие окна Параметры через ESC", async ({ page }) => {
        await firstByTestId(page, DASHBOARD.PARAMETERS_TRIGGER).click({
          force: true,
        });
        await page.waitForTimeout(TIMEOUTS.SHORT_UI_WAIT);

        await page.keyboard.press("Escape");

        const dialog = page.locator('[role="dialog"]').first();
        await expect(dialog).toBeHidden({
          timeout: TIMEOUTS.PARAMETERS_CLOSE_TIMEOUT,
        });
      });

      test("TC-11 - Доступность кнопки ИИ-поиск на главной", async ({
        page,
      }) => {
        await expect(firstByTestId(page, DASHBOARD.AI_BUTTON)).toBeVisible();
      });

      test('TC-12 - Отображение блока "Профиль / Войти"', async ({ page }) => {
        const profileBlock = page
          .locator(
            `div:has(p:has-text("${DASHBOARD_TEXT.PROFILE}")):has(p:has-text("${DASHBOARD_TEXT.LOGIN}"))`,
          )
          .first();

        await expect(profileBlock).toBeVisible();
      });

      test("TC-35 - Проверка доступности авторизации", async ({ page }) => {
        await page.evaluate(() => window.scrollTo(0, 0));

        const loginText = page
          .locator(`p:has-text("${DASHBOARD_TEXT.LOGIN}")`)
          .last();
        await expect(loginText).toBeVisible({
          timeout: TIMEOUTS.LOGIN_TEXT_VISIBLE_TIMEOUT,
        });

        const loginBlock = loginText.locator("..");
        await loginBlock.click({ force: true });

        const dialog = page.locator('[role="dialog"]').first();

        try {
          await expect(dialog).toBeVisible({
            timeout: TIMEOUTS.DIALOG_VISIBLE_TIMEOUT,
          });
        } catch {
          await loginBlock.click({ force: true });
          await expect(dialog).toBeVisible({
            timeout: TIMEOUTS.DIALOG_VISIBLE_TIMEOUT,
          });
        }
      });
    });
  }
});
