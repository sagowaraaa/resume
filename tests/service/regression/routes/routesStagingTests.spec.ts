// tests/service/regression/routes/routesStagingTests.spec.ts

/**
 * Staging-тесты FTL-маршрутов.
 *
 * Сейчас здесь только ПЭК (pecom.ru), но структура рассчитана на добавление
 * других FTL-перевозчиков.
 *
 * Test-steps:
 *  - заходим по заранее сохранённой FTL-ссылке (PECOM_FTL_STAGING_ROUTES);
 *  - открываем "Параметры", меняем оценочную стоимость, жмём "Найти";
 *  - ждём обновления результатов и проверяем, что на странице есть логотип ТК.
 *
 * Чтобы добавить нового FTL-перевозчика:
 *  1) В constants.ts завести:
 *       XYZ_FTL_LOGO_ALT = "Логотип ТК ...";
 *       XYZ_FTL_STAGING_ROUTES: readonly FtlRouteConfig[] = [ { title, url }, ... ];
 *  2) Ниже добавить новый describe по аналогии с ПЭК и использовать
 *       runFtlStagingRoute(page, route.url, XYZ_FTL_LOGO_ALT).
 */

import { test } from "@playwright/test";
import {
  PECOM_FTL_STAGING_ROUTES,
  PECOM_FTL_LOGO_ALT,
  runFtlStagingRoute,
} from "./";

//
// FTL: pecom.ru [ПЭК], вес 20 тонн (staging)
//
test.describe("FTL: pecom.ru [ПЭК], вес 20 тонн (staging)", () => {
  test.describe.configure({ timeout: 180000, mode: "parallel" });

  PECOM_FTL_STAGING_ROUTES.forEach((route) => {
    test(`${route.title}, pecom.ru [ПЭК], вес: 20 тонн`, async ({ page }) => {
      await runFtlStagingRoute(page, route.url, PECOM_FTL_LOGO_ALT);
    });
  });
});

// Пауза в конце каждого теста — чтобы не долбить staging подряд.
test.afterEach(async ({ page }, testInfo) => {
  if (testInfo.status === "passed" || testInfo.status === "failed") {
    await page.waitForTimeout(60000);
  }
});
