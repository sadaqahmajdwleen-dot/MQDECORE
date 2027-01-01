import { defineConfig } from "@playwright/test";

const PORT = Number(process.env.TEST_PORT ?? 3100);
/** Receives the emails and order notifications sent during tests (tests/mock-services.mjs). */
export const MOCK_PORT = PORT + 50;
/** A separate database, so tests never touch real customers. */
export const TEST_DATABASE_URL = `file:./.data/test-${PORT}.db`;

/**
 * Runs against a production build on its own port, so it never touches
 * `next dev` on 3000. Run `npm run build` first. Uses the installed Google Chrome.
 */
export default defineConfig({
  testDir: "./tests",
  fullyParallel: true,
  workers: 3,
  timeout: 120_000, // first hits on a cold server are slow
  expect: { timeout: 15_000 },
  reporter: "list",
  // Baselines are machine-specific (OS fonts, Chrome version): kept local, not in git.
  snapshotPathTemplate: "{testDir}/__screenshots__/{projectName}/{arg}{ext}",
  use: {
    baseURL: `http://localhost:${PORT}`,
    channel: "chrome",
    contextOptions: { reducedMotion: "reduce" },
  },
  projects: [
    { name: "mobile", use: { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true } },
    { name: "tablet", use: { viewport: { width: 820, height: 1180 }, hasTouch: true } },
    { name: "desktop", use: { viewport: { width: 1440, height: 900 } } },
  ],
  webServer: [
    {
      command: `node tests/mock-services.mjs ${MOCK_PORT}`,
      url: `http://localhost:${MOCK_PORT}/sent`,
      reuseExistingServer: false,
    },
    {
      command: `npx next start -p ${PORT}`,
      url: `http://localhost:${PORT}`,
      reuseExistingServer: false,
      env: {
        DATABASE_URL: TEST_DATABASE_URL,
        DATABASE_AUTH_TOKEN: "",
        RESEND_API_KEY: "test",
        EMAIL_FROM: "test@example.com",
        RESEND_API_URL: `http://localhost:${MOCK_PORT}`,
        ORDER_WEBHOOK_URL: `http://localhost:${MOCK_PORT}`,
      },
    },
  ],
});
