// tests/service/monitoring/helpers.ts

import { expect, type Page } from "@playwright/test";
import type { MonitoredUrlConfig } from "./constants";

export async function checkSimpleProdUrl(
  page: Page,
  config: MonitoredUrlConfig
): Promise<void> {
  const response = await page.goto(config.url, {
    waitUntil: "domcontentloaded",
  });

  expect(response, `Нет HTTP-ответа для ${config.url}`).not.toBeNull();
  expect(
    response!.ok(),
    `Запрос к ${config.url} упал со статусом ${response!.status()}`
  ).toBeTruthy();
}

export async function openFtlUrlAndRunSearch(
  page: Page,
  url: string
): Promise<void> {
  await page.goto(url, { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(35000);

  const refreshButton = page.getByRole("button", { name: "Обновить" });
  if (await refreshButton.isVisible()) {
    await refreshButton.click();
  }

  await page.waitForTimeout(20000);
}
