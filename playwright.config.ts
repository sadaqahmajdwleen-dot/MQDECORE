import { defineConfig } from "@playwright/test";

const PORT = 3100;

/**
 * Runs against a production build on its own port, so it never touches
 * `next dev` on 3000. Run `npm run build` first. Uses the installed Google Chrome.
 */
export default defineConfig({
  testDir: "./tests",
  fullyParallel: true,
  workers: 3,
  timeout: 60_000, // first hits on a cold server are slow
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
  webServer: {
    command: `npx next start -p ${PORT}`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: false,
  },
});
