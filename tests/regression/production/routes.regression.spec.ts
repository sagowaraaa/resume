import { test, expect } from "@playwright/test";
import fs from "fs";
import { LTL_URL_2_200, LTL_URL_1_60 } from "./constants";

const routes = [
  { name: "LTL_2_200", url: LTL_URL_2_200 },
  { name: "LTL_1_60", url: LTL_URL_1_60 },
];

for (const route of routes) {
  test.describe(`Additional services - ${route.name}`, () => {
    test.beforeEach(async ({ page }) => {
      await page.goto(route.url, { waitUntil: "domcontentloaded" });
      await page.waitForTimeout(21000);
    });

    test.afterEach(async ({ page }, testInfo) => {
      if (testInfo.status !== testInfo.expectedStatus) {
        const failedUrlPath = testInfo.outputPath("failed-url.txt");

        const errorMessage =
          testInfo.errors
            ?.map((error) => error.message)
            .filter(Boolean)
            .join("\n\n") || "Ошибка не найдена";

        fs.writeFileSync(
          failedUrlPath,
          `${testInfo.title} - FAILED\nURL: ${page.url()}\n\n${errorMessage}\n`,
          "utf-8"
        );

        await testInfo.attach("failed-url", {
          path: failedUrlPath,
          contentType: "text/plain",
        });
      }
    });

    test("Werner: отображаются все дополнительные услуги", async ({ page }) => {
      const wernerLogo = page
        .locator('img[alt="Логотип ТК Вернер Логистика"]')
        .nth(0);

      await expect(wernerLogo).toBeVisible({ timeout: 30000 });
      await wernerLogo.click();

      await expect(
        page.getByRole("heading", { name: "Подробнее о предложении" })
      ).toBeVisible();

      const dialogCount = await page.getByRole("dialog").count();
      const scope =
        dialogCount > 0 ? page.getByRole("dialog").nth(0) : page.locator("body");

      await expect(
        scope.getByRole("heading", { name: "Дополнительные услуги" })
      ).toBeVisible();

      const services = [
        "Обрешетка",
        "Паллетный борт",
        "Пузырчатая пленка",
        "Мягкая упаковка (стрейч-пленка)",
        "Паллетирование",
        "Возврат документов",
        "Сейф-пакет для документов",
        "Страхование",
      ];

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

      expect(
        missingServices,
        missingServices.length
          ? `Отсутствуют доп. услуги: ${missingServices.join(", ")}`
          : "Все доп. услуги отображаются"
      ).toEqual([]);
    });

    test("Главтрасса: отображаются все дополнительные услуги", async ({ page }) => {
      const glavtrassaLogo = page
        .locator('img[alt="Логотип ТК Главтрасса"]')
        .nth(0);

      await expect(glavtrassaLogo).toBeVisible({ timeout: 30000 });
      await glavtrassaLogo.click();

      await expect(
        page.getByRole("heading", { name: "Подробнее о предложении" })
      ).toBeVisible();

      const dialogCount = await page.getByRole("dialog").count();
      const scope =
        dialogCount > 0 ? page.getByRole("dialog").nth(0) : page.locator("body");

      await expect(
        scope.getByRole("heading", { name: "Дополнительные услуги" })
      ).toBeVisible();

      const services = [
        "Пузырчатая пленка",
        "Мягкая упаковка (стрейч-пленка)",
        "Паллетирование",
        "Возврат документов",
        "Страхование",
      ];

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

      expect(
        missingServices,
        missingServices.length
          ? `Отсутствуют доп. услуги: ${missingServices.join(", ")}`
          : "Все доп. услуги отображаются"
      ).toEqual([]);
    });

    test("ЦТС: отображаются все дополнительные услуги", async ({ page }) => {
      const ctsLogo = page
        .locator('img[alt="Логотип ТК Центральная Транспортная Служба (ЦТС)"]')
        .nth(0);

      await expect(ctsLogo).toBeVisible({ timeout: 30000 });
      await ctsLogo.click();

      await expect(
        page.getByRole("heading", { name: "Подробнее о предложении" })
      ).toBeVisible();

      const dialogCount = await page.getByRole("dialog").count();
      const scope =
        dialogCount > 0 ? page.getByRole("dialog").nth(0) : page.locator("body");

      await expect(
        scope.getByRole("heading", { name: "Дополнительные услуги" })
      ).toBeVisible();

      const services = [
        "Пузырчатая пленка",
        "Мягкая упаковка (стрейч-пленка)",
        "Страхование",
      ];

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

      expect(
        missingServices,
        missingServices.length
          ? `Отсутствуют доп. услуги: ${missingServices.join(", ")}`
          : "Все доп. услуги отображаются"
      ).toEqual([]);
    });

    test("БСД: отображаются все дополнительные услуги", async ({ page }) => {
      const bsdLogo = page.locator('img[alt="Логотип ТК БСД"]').nth(0);

      await expect(bsdLogo).toBeVisible({ timeout: 30000 });
      await bsdLogo.click();

      await expect(
        page.getByRole("heading", { name: "Подробнее о предложении" })
      ).toBeVisible();

      const dialogCount = await page.getByRole("dialog").count();
      const scope =
        dialogCount > 0 ? page.getByRole("dialog").nth(0) : page.locator("body");

      await expect(
        scope.getByRole("heading", { name: "Дополнительные услуги" })
      ).toBeVisible();

      const services = [
        "Пузырчатая пленка",
        "Мягкая упаковка (стрейч-пленка)",
        "Паллетирование",
        "Возврат документов",
        "Страхование",
      ];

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

      expect(
        missingServices,
        missingServices.length
          ? `Отсутствуют доп. услуги: ${missingServices.join(", ")}`
          : "Все доп. услуги отображаются"
      ).toEqual([]);
    });

    test("Возовоз: отображаются все дополнительные услуги", async ({ page }) => {
      const vozovozLogo = page
        .locator('img[alt="Логотип ТК Возовоз"]')
        .nth(0);

      await expect(vozovozLogo).toBeVisible({ timeout: 30000 });
      await vozovozLogo.click();

      await expect(
        page.getByRole("heading", { name: "Подробнее о предложении" })
      ).toBeVisible();

      const dialogCount = await page.getByRole("dialog").count();
      const scope =
        dialogCount > 0 ? page.getByRole("dialog").nth(0) : page.locator("body");

      await expect(
        scope.getByRole("heading", { name: "Дополнительные услуги" })
      ).toBeVisible();

      const services = [
        "Обрешетка",
        "Паллетный борт",
        "Пузырчатая пленка",
        "Мягкая упаковка (стрейч-пленка)",
        "Паллетирование",
        "Страхование",
      ];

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

      expect(
        missingServices,
        missingServices.length
          ? `Отсутствуют доп. услуги: ${missingServices.join(", ")}`
          : "Все доп. услуги отображаются"
      ).toEqual([]);
    });

    test("Новая Линия: отображаются все дополнительные услуги", async ({ page }) => {
      const newLineLogo = page
        .locator('img[alt="Логотип ТК Новая Линия"]')
        .nth(0);

      await expect(newLineLogo).toBeVisible({ timeout: 30000 });
      await newLineLogo.click();

      await expect(
        page.getByRole("heading", { name: "Подробнее о предложении" })
      ).toBeVisible();

      const dialogCount = await page.getByRole("dialog").count();
      const scope =
        dialogCount > 0 ? page.getByRole("dialog").nth(0) : page.locator("body");

      await expect(
        scope.getByRole("heading", { name: "Дополнительные услуги" })
      ).toBeVisible();

      const services = [
        "Обрешетка",
        "Паллетный борт",
        "Пузырчатая пленка",
        "Мягкая упаковка (стрейч-пленка)",
        "Паллетирование",
        "Возврат документов",
        "test",
      ];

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

      expect(
        missingServices,
        missingServices.length
          ? `Отсутствуют доп. услуги: ${missingServices.join(", ")}`
          : "Все доп. услуги отображаются"
      ).toEqual([]);
    });

    test("РТК Базис: отображается дополнительная услуга Обрешетка", async ({ page }) => {
      const basisLogo = page
        .locator('img[alt="Логотип ТК РТК Базис"]')
        .nth(0);

      await expect(basisLogo).toBeVisible({ timeout: 30000 });
      await basisLogo.click();

      await expect(
        page.getByRole("heading", { name: "Подробнее о предложении" })
      ).toBeVisible();

      const dialogCount = await page.getByRole("dialog").count();
      const scope =
        dialogCount > 0 ? page.getByRole("dialog").nth(0) : page.locator("body");

      await expect(
        scope.getByRole("heading", { name: "Дополнительные услуги" })
      ).toBeVisible();

      const services = ["Обрешетка"];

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

      expect(
        missingServices,
        missingServices.length
          ? `Отсутствуют доп. услуги: ${missingServices.join(", ")}`
          : "Все доп. услуги отображаются"
      ).toEqual([]);
    });

    test("Курьер Сервис Экспресс: отображаются все дополнительные услуги", async ({ page }) => {
      const cseLogo = page
        .locator('img[alt="Логотип ТК Курьер Сервис Экспресс"]')
        .nth(0);

      await expect(cseLogo).toBeVisible({ timeout: 30000 });
      await cseLogo.click();

      await expect(
        page.getByRole("heading", { name: "Подробнее о предложении" })
      ).toBeVisible();

      const dialogCount = await page.getByRole("dialog").count();
      const scope =
        dialogCount > 0 ? page.getByRole("dialog").nth(0) : page.locator("body");

      await expect(
        scope.getByRole("heading", { name: "Дополнительные услуги" })
      ).toBeVisible();

      const services = [
        "Пузырчатая пленка",
        "Мягкая упаковка (стрейч-пленка)",
        "Страхование",
      ];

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

      expect(
        missingServices,
        missingServices.length
          ? `Отсутствуют доп. услуги: ${missingServices.join(", ")}`
          : "Все доп. услуги отображаются"
      ).toEqual([]);
    });

    test("СДЭК: отображаются все дополнительные услуги", async ({ page }) => {
      const cdekLogo = page.locator('img[alt="Логотип ТК СДЭК"]').nth(0);

      await expect(cdekLogo).toBeVisible({ timeout: 30000 });
      await cdekLogo.click();

      await expect(
        page.getByRole("heading", { name: "Подробнее о предложении" })
      ).toBeVisible();

      const dialogCount = await page.getByRole("dialog").count();
      const scope =
        dialogCount > 0 ? page.getByRole("dialog").nth(0) : page.locator("body");

      await expect(
        scope.getByRole("heading", { name: "Дополнительные услуги" })
      ).toBeVisible();

      const services = [
        "Пузырчатая пленка",
        "Страхование",
      ];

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

      expect(
        missingServices,
        missingServices.length
          ? `Отсутствуют доп. услуги: ${missingServices.join(", ")}`
          : "Все доп. услуги отображаются"
      ).toEqual([]);
    });
  });
}