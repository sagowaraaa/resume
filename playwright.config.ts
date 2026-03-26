import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./tests",
   timeout: 120000,

  fullyParallel: true,
  forbidOnly: !!process.env.CI,

  retries: process.env.CI ? 3 : 3,

  workers: process.env.CI ? 3 : 3,

  reporter: [
    ["list"],
    ["allure-playwright"],
    ["junit", { outputFile: "test-results/junit-results.xml" }],
  ],

  use: {
    trace: "on-first-retry",
    serviceWorkers: "block",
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

    // {
    //   name: "admin-staging",
    //   testMatch: /tests\/admin\/stagingAdmin\.spec\.ts/,
    //   workers: 1,
    // },
    //   {
    //   name: "admin-demo",
    //   testMatch: /tests\/admin\/demoAdmin\.spec\.ts/,
    //   workers: 1,
    // },
  ],
});
