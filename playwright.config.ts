import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./tests",

  fullyParallel: false,
  forbidOnly: !!process.env.CI,

  retries: process.env.CI ? 3 : 3,

  workers: process.env.CI ? 1 : undefined,

  reporter: [
    ["list"],
    ["allure-playwright"],
    ["junit", { outputFile: "test-results/junit-results.xml" }],
  ],

  use: {
    trace: "on-first-retry",
  },

  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
    // {
    //   name: "firefox",
    //   use: { ...devices["Desktop Firefox"] },
    // },
    // {
    //   name: "webkit",
    //   use: { ...devices["Desktop Safari"] },
    // },
  ],
});
