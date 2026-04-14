// tests/regression/staging/helpers.ts

import { expect, type Locator, type Page } from "@playwright/test";
import {
  byTestId,
  SELECTORS,
  TEST_IDS,
  IDS,
  UI_TIMEOUT,
  TEXT,
} from "./constants";

export const byId = (page: Page, testId: string) =>
  page.locator(byTestId(testId)).first();

const digitsOnly = (s: string) => s.replace(/\D/g, "");

export async function closeCookiesIfPresent(page: Page) {
  const btn = page.getByRole("button", { name: /принять|accept/i }).first();
  if (await btn.isVisible().catch(() => false)) {
    await btn.click();
  }
}

export async function clickByTestId(page: Page, testId: string) {
  const el = byId(page, testId);
  await expect(el).toBeVisible({ timeout: UI_TIMEOUT });
  await el.click({ force: true });
}

export async function selectCity(
  page: Page,
  triggerTestId: string,
  suggestionTestId: string,
  fallbackText: string,
) {
  await clickByTestId(page, triggerTestId);

  const suggestion = byId(page, suggestionTestId);

  // Ждём подсказку по data-test-id с нормальным таймаутом (быстрый список городов)
  if (await suggestion.isVisible({ timeout: 4000 }).catch(() => false)) {
    await suggestion.click({ force: true });
    return;
  }

  // Подсказка не появилась — вводим текст, чтобы вызвать автокомплит
  await page.keyboard.type(fallbackText.substring(0, 4), { delay: 40 });

  // Ещё раз ждём data-test-id подсказку
  if (await suggestion.isVisible({ timeout: 6000 }).catch(() => false)) {
    await suggestion.click({ force: true });
    return;
  }

  // Крайний fallback: любая кнопка/элемент с нужным текстом в выпадающем списке
  const option = page
    .locator('[role="dialog"] button, [role="listbox"] [role="option"]')
    .filter({ hasText: fallbackText })
    .or(page.locator("span.font-medium.leading-4", { hasText: fallbackText }))
    .first();

  await expect(option).toBeVisible({ timeout: 6000 });
  await option.click({ force: true });
}

export async function authorize(page: Page) {
  await clickByTestId(page, TEST_IDS.HEADER_AUTH_BUTTON);

  const phoneDialog = page
    .locator(SELECTORS.dialog)
    .filter({ has: page.locator(byTestId(TEST_IDS.AUTH_PHONE_INPUT)) })
    .first();

  await expect(phoneDialog).toBeVisible({ timeout: UI_TIMEOUT });

  const phone = phoneDialog
    .locator(byTestId(TEST_IDS.AUTH_PHONE_INPUT))
    .first();
  await expect(phone).toBeVisible({ timeout: UI_TIMEOUT });
  await expect(phone).toBeEditable({ timeout: UI_TIMEOUT });
  await phone.click();
  await phone.fill("9119119119");

  const submit = phoneDialog
    .locator(byTestId(TEST_IDS.AUTH_LOGIN_SUBMIT_BUTTON))
    .first();
  await expect(submit).toBeVisible({ timeout: UI_TIMEOUT });
  await expect(submit).toBeEnabled({ timeout: UI_TIMEOUT });
  await submit.click({ force: true });

  const otpDialog = page
    .locator(SELECTORS.dialog)
    .filter({ has: page.locator(byTestId(TEST_IDS.AUTH_OTP_INPUT)) })
    .first();

  await expect(otpDialog).toBeVisible({ timeout: UI_TIMEOUT });

  const otp = otpDialog.locator(byTestId(TEST_IDS.AUTH_OTP_INPUT)).first();
  await expect(otp).toBeVisible({ timeout: UI_TIMEOUT });
  await expect(otp).toBeEditable({ timeout: UI_TIMEOUT });
  await otp.click();
  await otp.pressSequentially("1234", { delay: 60 });

  const verify = otpDialog
    .locator(byTestId(TEST_IDS.AUTH_PHONE_VERIFY))
    .first();
  await expect(verify).toBeVisible({ timeout: UI_TIMEOUT });
  await expect(verify).toBeEnabled({ timeout: UI_TIMEOUT });
  await verify.click({ force: true });

  await expect(otpDialog).toBeHidden({ timeout: 15000 });
}

export async function openParamsDialog(page: Page): Promise<Locator> {
  const trigger = byId(page, TEST_IDS.PARAMETERS_TRIGGER);
  await expect(trigger).toBeVisible({ timeout: UI_TIMEOUT });
  await trigger.click({ force: true });

  const dialog = page
    .locator(SELECTORS.dialog)
    .filter({ has: page.locator(byTestId(TEST_IDS.PARAM_LENGTH)) })
    .first();

  await expect(dialog).toBeVisible({ timeout: UI_TIMEOUT });
  return dialog;
}

export async function fillCargoParams(dialog: Locator) {
  const length = dialog.locator(byTestId(TEST_IDS.PARAM_LENGTH)).first();
  const width = dialog.locator(byTestId(TEST_IDS.PARAM_WIDTH)).first();
  const height = dialog.locator(byTestId(TEST_IDS.PARAM_HEIGHT)).first();
  const weight = dialog.locator(byTestId(TEST_IDS.PARAM_WEIGHT)).first();

  await expect(length).toBeVisible({ timeout: UI_TIMEOUT });
  await expect(width).toBeVisible({ timeout: UI_TIMEOUT });
  await expect(height).toBeVisible({ timeout: UI_TIMEOUT });
  await expect(weight).toBeVisible({ timeout: UI_TIMEOUT });

  await length.fill("150");
  await width.fill("200");
  await height.fill("100");
  await weight.fill("100");
}

export async function applyCargoParams(dialog: Locator) {
  const applyBtn = dialog.getByRole("button", { name: /применить/i }).first();
  await expect(applyBtn).toBeEnabled({ timeout: UI_TIMEOUT });
  await applyBtn.click();
  await expect(dialog).toBeHidden({ timeout: UI_TIMEOUT });
}

export async function submitSearch(page: Page) {
  await clickByTestId(page, TEST_IDS.SEARCH_SUBMIT_BUTTON);
}

export async function openExpressNextDayQuoteDetails(page: Page) {
  const card = page
    .locator(byTestId(TEST_IDS.QUOTE_CARD))
    .filter({
      has: page.locator("p.text-sm.leading-5.text-gray", {
        hasText: TEXT.QUOTE_EXPRESS_NEXT_DAY,
      }),
    })
    .first();

  await expect(card).toBeVisible({ timeout: UI_TIMEOUT });

  const detailsBtn = card
    .locator('[data-slot="button"]', { hasText: "Подробнее" })
    .first();

  await expect(detailsBtn).toBeVisible({ timeout: UI_TIMEOUT });
  await detailsBtn.click({ force: true });
}

export async function startOrder(page: Page) {
  await clickByTestId(page, TEST_IDS.OFFER_BUTTON);
}

export async function fillSenderInn(page: Page, inn: string) {
  const innInput = byId(page, TEST_IDS.ORDER_SENDER_COMPANY_INN_INPUT);
  await innInput.fill(inn);
}

export async function pickCompanyByText(page: Page, companyText: string) {
  // Scope to dropdown options (role=option) to avoid clicking navigation links
  // that also contain the company name and would cause unwanted page navigation
  const dropdownOption = page
    .getByRole("option", { name: companyText })
    .first();

  if (await dropdownOption.isVisible({ timeout: 8000 }).catch(() => false)) {
    await dropdownOption.click({ force: true });
    return;
  }

  // Fallback: any listbox item containing the text
  const listboxItem = page
    .locator('[role="listbox"] *')
    .filter({ hasText: companyText })
    .first();

  if (await listboxItem.isVisible({ timeout: 3000 }).catch(() => false)) {
    await listboxItem.click({ force: true });
    return;
  }

  // Last resort: scoped to visible dropdown containers only
  const option = page
    .locator('[data-radix-popper-content-wrapper], [role="listbox"], [role="combobox"] + *, ul[data-state="open"]')
    .getByText(companyText, { exact: false })
    .first();

  if (await option.isVisible({ timeout: 5000 }).catch(() => false)) {
    await option.scrollIntoViewIfNeeded();
    await option.click({ force: true });
    return;
  }

  // If no dropdown appeared at all — the company name is already in the input field, just return
  // (CEP recipient form doesn't always show a dropdown for known companies)
}

export async function fillSenderAddressQuery(page: Page, query: string) {
  const addrInput = byId(page, TEST_IDS.ORDER_SENDER_ADDRESS_INPUT);
  await expect(addrInput).toBeVisible({ timeout: 30000 });
  await addrInput.fill(query);
}

export async function fillRecipientAddressQuery(page: Page, query: string) {
  const addrInput = byId(page, TEST_IDS.ORDER_RECIPIENT_ADDRESS_INPUT);
  await addrInput.fill(query);
}

export async function pickSuggestionByFullText(page: Page, fullText: string) {
  const option = page
    .locator("span.font-medium.leading-4", { hasText: fullText })
    .first();

  await expect(option).toBeVisible({ timeout: UI_TIMEOUT });
  await option.click({ force: true });
}

/** Если поле склада пустое — открывает выпадающий список и выбирает первый вариант. */
export async function pickFirstTerminalIfEmpty(page: Page, terminalTestId: string) {
  const input = page.locator(byTestId(terminalTestId)).first();
  await expect(input).toBeVisible({ timeout: UI_TIMEOUT });

  const currentValue = await input.inputValue().catch(() => "");
  if (currentValue.trim()) return; // уже заполнено автоматически

  await input.click({ force: true });

  // Варианты складов — кнопки внутри Radix-поповера
  const firstOption = page.getByRole("option").first();
  const firstBtn = page.getByRole("button").filter({ hasNotText: /продолжить|изменить|применить|отмена/i }).nth(1);

  if (await firstOption.isVisible({ timeout: 2000 }).catch(() => false)) {
    await firstOption.click({ force: true });
  } else if (await firstBtn.isVisible({ timeout: 2000 }).catch(() => false)) {
    await firstBtn.click({ force: true });
  }
}

export async function pickFirstSuggestion(page: Page) {
  const option = page.locator("span.font-medium.leading-4").first();
  await expect(option).toBeVisible({ timeout: UI_TIMEOUT });
  await option.click({ force: true });
}

export async function applyDeliveryFilters(page: Page) {
  await clickByTestId(page, TEST_IDS.FILTER_GROUP_BY_DELIVERY_TRIGGER);
  await clickByTestId(page, TEST_IDS.FILTER_BY_DELIVERY_OT_D);
  await clickByTestId(page, TEST_IDS.FILTER_BY_DELIVERY_DO_D);
}

export async function pickTomorrow(page: Page) {
  const picker = byId(page, TEST_IDS.ORDER_DATE_PICKER);

  await expect(picker).toBeVisible({ timeout: UI_TIMEOUT });
  await picker.scrollIntoViewIfNeeded();
  await expect(picker).toBeEnabled({ timeout: UI_TIMEOUT });

  // Click the picker; if test-id element doesn't open calendar, try by visible button text
  const clickedOk = async () => {
    const tomorrowBtnCheck = page.locator('[data-slot="button"]', { hasText: "Завтра" }).first();
    const gridCheck = page.locator('[role="gridcell"] button, table button, [role="grid"] button').first();
    return (
      (await tomorrowBtnCheck.isVisible({ timeout: 800 }).catch(() => false)) ||
      (await gridCheck.isVisible({ timeout: 800 }).catch(() => false))
    );
  };

  try {
    await picker.click({ timeout: UI_TIMEOUT });
  } catch {
    await page.waitForTimeout(1500);
    await picker.click({ force: true, timeout: UI_TIMEOUT });
  }

  await page.waitForTimeout(800);

  // If calendar didn't open — try by button with "Выберите дату" text or "date" aria-label
  if (!(await clickedOk())) {
    const altPicker = page
      .locator('button')
      .filter({ hasText: /Выберите дату|дату сдачи/i })
      .first();
    if (await altPicker.isVisible({ timeout: 2000 }).catch(() => false)) {
      await altPicker.click({ force: true });
      await page.waitForTimeout(800);
    }
  }

  // Quick "Завтра" shortcut button (LTL/FTL/AIR forms)
  const tomorrowBtn = page
    .locator('[data-slot="button"]', { hasText: "Завтра" })
    .first();

  if (await tomorrowBtn.isVisible({ timeout: 3000 }).catch(() => false)) {
    await tomorrowBtn.click({ force: true, timeout: 10000 });
    return;
  }

  // Calendar fallback: find the date by number in any calendar-like container
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const dayStr = String(tomorrow.getDate());
  const dayRegex = new RegExp(`^\\s*${dayStr}\\s*$`);

  // Попробуем несколько вариантов контейнеров
  const containers = [
    '[role="gridcell"] button:not([disabled])',
    '[role="dialog"] button:not([disabled])',
    '[data-radix-popper-content-wrapper] button:not([disabled])',
    // Radix Calendar без role="dialog" — просто div с кнопками дней
    'table button:not([disabled])',
    '[role="grid"] button:not([disabled])',
  ];

  for (const selector of containers) {
    const btn = page.locator(selector).filter({ hasText: dayRegex }).first();
    if (await btn.isVisible({ timeout: 2000 }).catch(() => false)) {
      await btn.click({ force: true, timeout: 10000 });
      return;
    }
  }

  // Last resort: any newly visible non-disabled button matching the day number
  // (открытый поповер без role, например стандартный <input type="date"> пикер)
  // Если ни один вариант не сработал — кликаем ещё раз пикер и пробуем снова
  await picker.click({ force: true });
  await page.waitForTimeout(1000);

  const anyDayBtn = page
    .locator('button:not([disabled])')
    .filter({ hasText: dayRegex })
    .first();
  await anyDayBtn.click({ force: true, timeout: 10000 });
}

export async function fillSenderContacts(
  page: Page,
  fio: string,
  phone10: string,
  email: string,
) {
  const fioInput = byId(page, TEST_IDS.ORDER_SENDER_CONTACT_FIO_INPUT);
  const phoneInput = byId(page, TEST_IDS.ORDER_SENDER_CONTACT_PHONE_INPUT);
  const emailInput = byId(page, TEST_IDS.ORDER_SENDER_CONTACT_EMAIL_INPUT);

  await fioInput.fill(fio);
  await expect(fioInput).toHaveValue(fio, { timeout: UI_TIMEOUT });

  await phoneInput.fill(phone10);
  const raw = await phoneInput.inputValue();
  expect(digitsOnly(raw).slice(-10)).toBe(phone10);

  await emailInput.fill(email);
  await expect(emailInput).toHaveValue(email, { timeout: UI_TIMEOUT });
}

export async function fillRecipientRequisites(
  page: Page,
  companyText: string,
  fio: string,
  phone10: string,
  email: string,
) {
  const companyInput = byId(page, TEST_IDS.ORDER_RECIPIENT_COMPANY_INPUT);
  const fioInput = byId(page, TEST_IDS.ORDER_RECIPIENT_CONTACT_FIO_INPUT);
  const phoneInput = byId(page, TEST_IDS.ORDER_RECIPIENT_CONTACT_PHONE_INPUT);
  const emailInput = byId(page, TEST_IDS.ORDER_RECIPIENT_CONTACT_EMAIL_INPUT);

  await companyInput.click({ force: true });
  await page.waitForTimeout(300);
  await companyInput.fill(companyText);
  await expect(companyInput).toHaveValue(companyText, { timeout: UI_TIMEOUT });
  await page.waitForTimeout(1500); // дать API вернуть результаты автокомплита

  await pickCompanyByText(page, companyText);
  await page.waitForTimeout(1500);

  await fioInput.fill(fio);
  await expect(fioInput).toHaveValue(fio, { timeout: UI_TIMEOUT });

  await phoneInput.fill(phone10);
  const raw = await phoneInput.inputValue();
  expect(digitsOnly(raw).slice(-10)).toBe(phone10);

  await emailInput.fill(email);
  await expect(emailInput).toHaveValue(email, { timeout: UI_TIMEOUT });
}

export async function continueFromStep1(page: Page) {
  await clickByTestId(page, TEST_IDS.ORDER_STEP_1_CONTINUE_BUTTON);
}

export async function continueFromStep2(page: Page) {
  await clickByTestId(page, TEST_IDS.ORDER_STEP_2_CONTINUE_BUTTON);
}

export async function chooseOptionOne(page: Page) {
  const opt = page.locator(`#${IDS.OPTION_ONE}`).first();
  await expect(opt).toBeVisible({ timeout: UI_TIMEOUT });
  await opt.click({ force: true });
}

export async function openFirstQuoteDetails(page: Page) {
  const card = page.locator(byTestId(TEST_IDS.QUOTE_CARD)).first();
  await expect(card).toBeVisible({ timeout: 40000 });

  const detailsBtn = card
    .locator('[data-slot="button"]', { hasText: "Подробнее" })
    .first();
  await expect(detailsBtn).toBeVisible({ timeout: UI_TIMEOUT });
  await detailsBtn.click({ force: true });
}

export async function applyDeliveryFiltersIfPresent(page: Page) {
  try {
    const trigger = page
      .locator(byTestId(TEST_IDS.FILTER_GROUP_BY_DELIVERY_TRIGGER))
      .first();
    const isVisible = await trigger.isVisible({ timeout: 3000 }).catch(() => false);
    if (!isVisible) return;

    await trigger.click({ force: true });

    const otd = page.locator(byTestId(TEST_IDS.FILTER_BY_DELIVERY_OT_D)).first();
    if (await otd.isVisible({ timeout: 2000 }).catch(() => false)) {
      await otd.click({ force: true });
    }

    const dod = page.locator(byTestId(TEST_IDS.FILTER_BY_DELIVERY_DO_D)).first();
    if (await dod.isVisible({ timeout: 2000 }).catch(() => false)) {
      await dod.click({ force: true });
    }
  } catch {
    // фильтры доставки недоступны для данного типа сервиса
  }
}

export async function submitOrder(page: Page) {
  const btn = byId(page, TEST_IDS.ORDER_SUBMIT_BUTTON);
  await expect(btn).toBeVisible({ timeout: UI_TIMEOUT });
  await btn.hover();
  await clickByTestId(page, TEST_IDS.ORDER_SUBMIT_BUTTON);
  await Promise.race([
    btn.waitFor({ state: "hidden", timeout: 15000 }).catch(() => {}),
    expect(btn)
      .toBeDisabled({ timeout: 15000 })
      .catch(() => {}),
    page.waitForLoadState("networkidle", { timeout: 15000 }).catch(() => {}),
  ]);
}
