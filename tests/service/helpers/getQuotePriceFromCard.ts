// tests/service/helpers/getQuotePriceFromCard.ts

import { expect, Page } from "@playwright/test";

/**
 * Возвращает цену из карточки перевозчика по alt логотипа.
 * Для CLEVER:
 *   <img alt="Логотип ТК КЛЕВЕР ЛОГИСТИК" ... >
 *   <span class="tabular-nums ...">
 *     <span>85200</span> ₽
 *   </span>
 */
export async function getQuotePriceFromCard(
  page: Page,
  logoAltSubstring: string
): Promise<number> {
  // ищем нужную карточку по картинке-логотипу
  const card = page
    .locator('[data-test-id="quote-card"]')
    .filter({
      has: page.locator(`img[alt*="${logoAltSubstring}"]`),
    })
    .first();

  await expect(
    card,
    `Карточка с логотипом "${logoAltSubstring}" не найдена`
  ).toBeVisible();

  // в ней ищем блок с ценой (tabular-nums)
  const priceWrapper = card.locator("span.tabular-nums").first();
  await expect(
    priceWrapper,
    `В карточке "${logoAltSubstring}" не нашли блок с ценой (tabular-nums)`
  ).toBeVisible();

  const rawText = await priceWrapper.innerText();
  // убираем пробелы и всё лишнее, оставляем только цифры
  const digitsOnly = rawText.replace(/\s/g, "").match(/\d+/)?.[0];

  if (!digitsOnly) {
    throw new Error(
      `Не смогли распарсить цену из текста "${rawText}" в карточке "${logoAltSubstring}"`
    );
  }

  const price = Number(digitsOnly);
  if (!Number.isFinite(price)) {
    throw new Error(
      `Невалидная цена "${digitsOnly}" в карточке "${logoAltSubstring}"`
    );
  }

  return price;
}
