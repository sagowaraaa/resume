// tests/service/monitoring/prodHealth.spec.ts

import { test } from "@playwright/test";
import { PROD_MONITORED_URLS } from "./constants";
import { checkSimpleProdUrl, openFtlUrlAndRunSearch } from "./helpers";

test.describe("PROD monitoring: ключевые страницы OTDO", () => {
  test.describe.configure({ timeout: 120000, mode: "parallel" });

  for (const config of PROD_MONITORED_URLS) {
    // В title сразу шьём и человекочитаемое имя, и URL.
    const testTitle = `${config.name}: ${config.url}`;

    test(testTitle, async ({ page }) => {
      if (config.name === "FTL: результаты поиска (RFQ)") {
        await openFtlUrlAndRunSearch(page, config.url);
      } else {
        await checkSimpleProdUrl(page, config);
      }
    });
  }

  test.afterEach(async ({ page }) => {
    await page.waitForTimeout(60000);
  });
});
