import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./tests/e2e",
  timeout: 30_000,
  use: {
    baseURL: "http://localhost:3001",
    trace: "on-first-retry",
  },
  webServer: {
    command: "npm run dev -- --port 3001",
    env: {
      ...process.env,
      APP_BASE_URL: "http://localhost:3001",
      INTERNAL_ACCESS_CODE: "replace-with-an-internal-login-code",
      SESSION_PASSWORD: "playwright-session-password-123456",
    },
    url: "http://localhost:3001",
    reuseExistingServer: !process.env.CI,
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
  ],
});
