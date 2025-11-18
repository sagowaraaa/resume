import { test, expect } from '@playwright/test';

test('all platforms available', async ({ page }) => {
  await page.goto('https://staging.otdo.net/');
  await page.goto('https://demo.otdo.net/'); 
  await page.goto('https://ot.do/'); 

});

// test('get started link', async ({ page }) => {
//   await page.goto('https://playwright.dev/');

//   // Click the get started link.
//   await page.getByRole('link', { name: 'Get started' }).click();

//   // Expects page to have a heading with the name of Installation.
//   await expect(page.getByRole('heading', { name: 'Installation' })).toBeVisible();
// });
