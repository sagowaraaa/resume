import { test, expect } from "@playwright/test";
import fs from "fs";
import {
  LTL_URL_2_200,
  LTL_URL_1_60,
  FTL_URL_20T_TENT_PROGRUZ_RUTRANS,
  FTL_URL_20T_TENT_CHELYABINSK_MOSCOW,
} from "./constants";
test.describe.configure({ timeout: 500000 });

const routes = [
  { name: "LTL_2_200", url: LTL_URL_2_200 },
  { name: "LTL_1_60", url: LTL_URL_1_60 },
];

for (const route of routes) {
  test.describe(`Additional services - ${route.name}`, () => {
    test.beforeEach(async ({ page }) => {
      await page.goto(route.url, { waitUntil: "domcontentloaded" });

      const refreshButton = page
        .locator('button[data-slot="button"]')
        .filter({ hasText: /^Обновить$/ })
        .last();

      try {
        await refreshButton.waitFor({ state: "visible", timeout: 10000 });

        await refreshButton.evaluate((el: HTMLButtonElement) => el.click());

        await page.waitForTimeout(3000);
      } catch {
        // если кнопки нет — продолжаем тест
      }

      await page.waitForTimeout(21000);
    });

    test.afterEach(async ({ page }, testInfo) => {
      const configuredRetries =
        typeof testInfo.project.retries === "number"
          ? testInfo.project.retries
          : 0;

      const isFailed = testInfo.status !== testInfo.expectedStatus;
      const isFinalAttempt = testInfo.retry === configuredRetries;

      if (isFailed && isFinalAttempt) {
        const failedUrlPath = testInfo.outputPath("failed-url.txt");

        const rawErrorMessage =
          testInfo.errors
            ?.map((error) => error.message)
            .filter(Boolean)
            .join("\n\n") || "Ошибка не найдена";

        const cleanErrorMessage = rawErrorMessage
          .replace(/\u001b\[[0-9;]*m/g, "")
          .replace(/^Error:\s*/i, "")
          .trim();

        fs.writeFileSync(
          failedUrlPath,
          `${testInfo.title} - FAILED\nURL: ${page.url()}\n\nError: ${cleanErrorMessage}\n`,
          "utf-8",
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
        page.getByRole("heading", { name: "Подробнее о предложении" }),
      ).toBeVisible();

      const dialogCount = await page.getByRole("dialog").count();
      const scope =
        dialogCount > 0
          ? page.getByRole("dialog").nth(0)
          : page.locator("body");

      await expect(
        scope.getByRole("heading", { name: "Дополнительные услуги" }),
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

        if (!isVisible) missingServices.push(service);
      }

      if (missingServices.length > 0) {
        throw new Error(
          `Отсутствуют доп. услуги: ${missingServices.join(", ")}`,
        );
      }
    });

    test("Главтрасса: отображаются все дополнительные услуги", async ({
      page,
    }) => {
      const glavtrassaLogo = page
        .locator('img[alt="Логотип ТК Главтрасса"]')
        .nth(0);

      await expect(glavtrassaLogo).toBeVisible({ timeout: 30000 });
      await glavtrassaLogo.click();

      await expect(
        page.getByRole("heading", { name: "Подробнее о предложении" }),
      ).toBeVisible();

      const dialogCount = await page.getByRole("dialog").count();
      const scope =
        dialogCount > 0
          ? page.getByRole("dialog").nth(0)
          : page.locator("body");

      await expect(
        scope.getByRole("heading", { name: "Дополнительные услуги" }),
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

        if (!isVisible) missingServices.push(service);
      }

      if (missingServices.length > 0) {
        throw new Error(
          `Отсутствуют доп. услуги: ${missingServices.join(", ")}`,
        );
      }
    });

    test("ЦТС: отображаются все дополнительные услуги", async ({ page }) => {
      const ctsLogo = page
        .locator('img[alt="Логотип ТК Центральная Транспортная Служба (ЦТС)"]')
        .nth(0);

      await expect(ctsLogo).toBeVisible({ timeout: 30000 });
      await ctsLogo.click();

      await expect(
        page.getByRole("heading", { name: "Подробнее о предложении" }),
      ).toBeVisible();

      const dialogCount = await page.getByRole("dialog").count();
      const scope =
        dialogCount > 0
          ? page.getByRole("dialog").nth(0)
          : page.locator("body");

      await expect(
        scope.getByRole("heading", { name: "Дополнительные услуги" }),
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

        if (!isVisible) missingServices.push(service);
      }

      if (missingServices.length > 0) {
        throw new Error(
          `Отсутствуют доп. услуги: ${missingServices.join(", ")}`,
        );
      }
    });

    test("БСД: отображаются все дополнительные услуги", async ({ page }) => {
      const bsdLogo = page.locator('img[alt="Логотип ТК БСД"]').nth(0);

      await expect(bsdLogo).toBeVisible({ timeout: 30000 });
      await bsdLogo.click();

      await expect(
        page.getByRole("heading", { name: "Подробнее о предложении" }),
      ).toBeVisible();

      const dialogCount = await page.getByRole("dialog").count();
      const scope =
        dialogCount > 0
          ? page.getByRole("dialog").nth(0)
          : page.locator("body");

      await expect(
        scope.getByRole("heading", { name: "Дополнительные услуги" }),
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

        if (!isVisible) missingServices.push(service);
      }

      if (missingServices.length > 0) {
        throw new Error(
          `Отсутствуют доп. услуги: ${missingServices.join(", ")}`,
        );
      }
    });

    test("Возовоз: отображаются все дополнительные услуги", async ({
      page,
    }) => {
      const vozovozLogo = page.locator('img[alt="Логотип ТК Возовоз"]').nth(0);

      await expect(vozovozLogo).toBeVisible({ timeout: 30000 });
      await vozovozLogo.click();

      await expect(
        page.getByRole("heading", { name: "Подробнее о предложении" }),
      ).toBeVisible();

      const dialogCount = await page.getByRole("dialog").count();
      const scope =
        dialogCount > 0
          ? page.getByRole("dialog").nth(0)
          : page.locator("body");

      await expect(
        scope.getByRole("heading", { name: "Дополнительные услуги" }),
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

        if (!isVisible) missingServices.push(service);
      }

      if (missingServices.length > 0) {
        throw new Error(
          `Отсутствуют доп. услуги: ${missingServices.join(", ")}`,
        );
      }
    });

    test("Новая Линия: отображаются все дополнительные услуги", async ({
      page,
    }) => {
      const newLineLogo = page
        .locator('img[alt="Логотип ТК Новая Линия"]')
        .nth(0);

      await expect(newLineLogo).toBeVisible({ timeout: 30000 });
      await newLineLogo.click();

      await expect(
        page.getByRole("heading", { name: "Подробнее о предложении" }),
      ).toBeVisible();

      const dialogCount = await page.getByRole("dialog").count();
      const scope =
        dialogCount > 0
          ? page.getByRole("dialog").nth(0)
          : page.locator("body");

      await expect(
        scope.getByRole("heading", { name: "Дополнительные услуги" }),
      ).toBeVisible();

      const services = [
        "Обрешетка",
        "Паллетный борт",
        "Пузырчатая пленка",
        "Мягкая упаковка (стрейч-пленка)",
        "Паллетирование",
        "Возврат документов",
      ];

      const missingServices: string[] = [];

      for (const service of services) {
        const isVisible = await scope
          .getByText(service, { exact: true })
          .isVisible()
          .catch(() => false);

        if (!isVisible) missingServices.push(service);
      }

      if (missingServices.length > 0) {
        throw new Error(
          `Отсутствуют доп. услуги: ${missingServices.join(", ")}`,
        );
      }
    });

    test("РТК Базис: отображается дополнительная услуга Обрешетка", async ({
      page,
    }) => {
      const basisLogo = page.locator('img[alt="Логотип ТК РТК Базис"]').nth(0);

      await expect(basisLogo).toBeVisible({ timeout: 30000 });
      await basisLogo.click();

      await expect(
        page.getByRole("heading", { name: "Подробнее о предложении" }),
      ).toBeVisible();

      const dialogCount = await page.getByRole("dialog").count();
      const scope =
        dialogCount > 0
          ? page.getByRole("dialog").nth(0)
          : page.locator("body");

      await expect(
        scope.getByRole("heading", { name: "Дополнительные услуги" }),
      ).toBeVisible();

      const services = ["Обрешетка"];

      const missingServices: string[] = [];

      for (const service of services) {
        const isVisible = await scope
          .getByText(service, { exact: true })
          .isVisible()
          .catch(() => false);

        if (!isVisible) missingServices.push(service);
      }

      if (missingServices.length > 0) {
        throw new Error(
          `Отсутствуют доп. услуги: ${missingServices.join(", ")}`,
        );
      }
    });

    test("Курьер Сервис Экспресс: отображаются все дополнительные услуги", async ({
      page,
    }) => {
      const cseLogo = page
        .locator('img[alt="Логотип ТК Курьер Сервис Экспресс"]')
        .nth(0);

      await expect(cseLogo).toBeVisible({ timeout: 30000 });
      await cseLogo.click();

      await expect(
        page.getByRole("heading", { name: "Подробнее о предложении" }),
      ).toBeVisible();

      const dialogCount = await page.getByRole("dialog").count();
      const scope =
        dialogCount > 0
          ? page.getByRole("dialog").nth(0)
          : page.locator("body");

      await expect(
        scope.getByRole("heading", { name: "Дополнительные услуги" }),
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

        if (!isVisible) missingServices.push(service);
      }

      if (missingServices.length > 0) {
        throw new Error(
          `Отсутствуют доп. услуги: ${missingServices.join(", ")}`,
        );
      }
    });

    test("СДЭК: отображаются все дополнительные услуги", async ({ page }) => {
      const cdekLogo = page.locator('img[alt="Логотип ТК СДЭК"]').nth(0);

      await expect(cdekLogo).toBeVisible({ timeout: 30000 });
      await cdekLogo.click();

      await expect(
        page.getByRole("heading", { name: "Подробнее о предложении" }),
      ).toBeVisible();

      const dialogCount = await page.getByRole("dialog").count();
      const scope =
        dialogCount > 0
          ? page.getByRole("dialog").nth(0)
          : page.locator("body");

      await expect(
        scope.getByRole("heading", { name: "Дополнительные услуги" }),
      ).toBeVisible();

      const services = ["Пузырчатая пленка", "Страхование"];

      const missingServices: string[] = [];

      for (const service of services) {
        const isVisible = await scope
          .getByText(service, { exact: true })
          .isVisible()
          .catch(() => false);

        if (!isVisible) missingServices.push(service);
      }

      if (missingServices.length > 0) {
        throw new Error(
          `Отсутствуют доп. услуги: ${missingServices.join(", ")}`,
        );
      }
    });
    test("FTL 20т Тент: отображаются нужные логотипы в выдаче Волгоград - Усть-Кут", async ({
      page,
    }) => {
      await page.goto(FTL_URL_20T_TENT_PROGRUZ_RUTRANS, {
        waitUntil: "domcontentloaded",
      });
      await page.waitForTimeout(21000);

      const expectedLogos = ["Логотип ТК Прогруз", "Логотип ТК РУТРАНС"];

      const missingLogos: string[] = [];

      for (const alt of expectedLogos) {
        const logo = page.locator(`img[alt="${alt}"]`).nth(0);
        const isVisible = await logo.isVisible().catch(() => false);

        if (!isVisible) {
          missingLogos.push(alt);
        }
      }

      if (missingLogos.length > 0) {
        throw new Error(
          `В выдаче отсутствуют логотипы: ${missingLogos.join(", ")}`,
        );
      }
    });
    test("FTL 20т Тент: отображаются нужные логотипы в выдаче [Челябинск-Москва]", async ({
      page,
    }) => {
      await page.goto(FTL_URL_20T_TENT_CHELYABINSK_MOSCOW, {
        waitUntil: "domcontentloaded",
      });
      await page.waitForTimeout(21000);

      const expectedLogos = [
        "Логотип ТК КЛЕВЕР ЛОГИСТИК",
        "Логотип ТК РУСВЭЙ ЛОГИСТИК",
        "Логотип ТК РУТРАНС",
        "Логотип ТК Прогруз",
      ];

      const missingLogos: string[] = [];

      for (const alt of expectedLogos) {
        const logo = page.locator(`img[alt="${alt}"]`).nth(0);
        const isVisible = await logo.isVisible().catch(() => false);

        if (!isVisible) {
          missingLogos.push(alt);
        }
      }

      if (missingLogos.length > 0) {
        throw new Error(
          `В выдаче отсутствуют логотипы: ${missingLogos.join(", ")}`,
        );
      }
    });
  });
}
