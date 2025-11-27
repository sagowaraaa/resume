// tests/admin/helpers.ts

import { expect, Page } from '@playwright/test';
import {
  ADMIN_URL,
  ADMIN_CREDENTIALS,
  ADMIN_TIMEOUT,
  ADMIN_STABILIZATION_TIMEOUT,
  LOGIN_SELECTORS,
} from './constants';

export async function openAdminLoginPage(page: Page) {
  const response = await page.goto(ADMIN_URL, {
    waitUntil: 'domcontentloaded',
  });

  await page.waitForTimeout(ADMIN_STABILIZATION_TIMEOUT);

  return response;
}

export async function loginAsDemotrans(page: Page) {
  await page.waitForTimeout(ADMIN_STABILIZATION_TIMEOUT);

  const emailInput = page.locator(LOGIN_SELECTORS.INPUT).nth(0);
  const passwordInput = page.locator(LOGIN_SELECTORS.INPUT).nth(1);
  const submitButton = page.locator(LOGIN_SELECTORS.SUBMIT_BUTTON).first();

  await expect(emailInput).toBeVisible({ timeout: ADMIN_TIMEOUT });
  await expect(passwordInput).toBeVisible({ timeout: ADMIN_TIMEOUT });

  await emailInput.fill(ADMIN_CREDENTIALS.LOGIN);
  await passwordInput.fill(ADMIN_CREDENTIALS.PASSWORD);

  await expect(submitButton).toBeVisible({ timeout: ADMIN_TIMEOUT });
  await expect(submitButton).toBeEnabled({ timeout: ADMIN_TIMEOUT });

  await submitButton.click();

  await page.waitForTimeout(ADMIN_STABILIZATION_TIMEOUT);
}
