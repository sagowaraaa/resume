// tests/common/env.ts

import type { Page } from "@playwright/test";
import { URL } from "../smoke/constants";

export async function openStagingRoot(page: Page) {
  await page.goto(URL.STAGING_ROOT_URL, {
    waitUntil: "domcontentloaded",
  });

  await page.waitForTimeout(3000);
}

export async function openProductionRoot(page: Page) {
  await page.goto(URL.PRODUCTION_ROOT_URL, {
    waitUntil: "domcontentloaded",
  });

  await page.waitForTimeout(3000);
}
