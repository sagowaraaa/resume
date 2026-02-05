// tests/regression/staging/staging.regression.spec.ts

import { test, type Page } from "@playwright/test";
import { STAGING_URL, TEST_IDS } from "./constants";
import {
  authorize,
  closeCookiesIfPresent,
  selectCity,
  openParamsDialog,
  fillCargoParams,
  applyCargoParams,
  submitSearch,
  openExpressNextDayQuoteDetails,
  startOrder,
  fillSenderInn,
  pickCompanyByText,
  fillSenderAddressQuery,
  pickSuggestionByFullText,
  pickTomorrow,
  fillSenderContacts,
  fillRecipientAddressQuery,
  fillRecipientRequisites,
  continueFromStep1,
  continueFromStep2,
  chooseOptionOne,
  submitOrder,
  applyDeliveryFilters,
} from "./helpers";

test.describe("OT.DO — Regression — Staging", () => {
  test.use({
    viewport: { width: 1920, height: 1080 },
  });

  test.beforeEach(async ({ page }) => {
    await page.goto(STAGING_URL, { waitUntil: "domcontentloaded" });
    await page.waitForTimeout(10500);
    await closeCookiesIfPresent(page);
    await authorize(page);
  });

  async function runSearchFlow(page: Page) {
    await test.step("Откуда: Москва", async () => {
      await selectCity(
        page,
        TEST_IDS.FROM_TRIGGER,
        TEST_IDS.MOSCOW_SUGGESTION,
        "Москва",
      );
    });

    await test.step("Куда: Санкт-Петербург", async () => {
      await selectCity(
        page,
        TEST_IDS.TO_TRIGGER,
        TEST_IDS.SPB_SUGGESTION,
        "Санкт-Петербург",
      );
    });

    await test.step("Параметры", async () => {
      const dialog = await openParamsDialog(page);
      await fillCargoParams(dialog);
      await applyCargoParams(dialog);
    });

    await test.step("Найти + подождать 30 секунд", async () => {
      await submitSearch(page);
      await page.waitForTimeout(3500);
    });
    await test.step("Фильтры доставки", async () => {
      await applyDeliveryFilters(page);
      await page.waitForTimeout(3500);
    });
  }

  test("TC-19 — Москва -> Санкт-Петербург + параметры применены + найти", async ({
    page,
  }) => {
    await runSearchFlow(page);
  });

  test.only("TC-45 — оформить заявку", async ({ page }) => {
    await runSearchFlow(page);

    await test.step("Подробнее (экспресс на следующий день)", async () => {
      await openExpressNextDayQuoteDetails(page);
    });

    await test.step("Оформить заявку", async () => {
      await startOrder(page);
    });

    await test.step("Отправитель", async () => {
      await fillSenderInn(page, "9719074745");
      await pickCompanyByText(page, 'ООО "ОТИДО"');

      await fillSenderAddressQuery(page, "Револ");
      await pickSuggestionByFullText(page, "г Москва, пл Революции");

      await pickTomorrow(page);

      await fillSenderContacts(
        page,
        "Playwright Test Account",
        "9965227112",
        "azat@ot.do",
      );
      await continueFromStep1(page);
      await page.waitForTimeout(3500);
    });

    await test.step("Получатель", async () => {
      await fillRecipientAddressQuery(page, "Револ");
      await pickSuggestionByFullText(
        page,
        "г Санкт-Петербург, шоссе Революции",
      );

      await fillRecipientRequisites(
        page,
        'ООО "ОТИДО"',
        "Playwright Test Account",
        "9965227112",
        "azat@ot.do",
      );

      await continueFromStep2(page);
      await page.waitForTimeout(3500);
    });

    await test.step("Опция и отправка", async () => {
      await chooseOptionOne(page);
      await page.waitForTimeout(3500);
      await submitOrder(page);
    });
  });
});
