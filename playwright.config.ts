import { defineConfig } from "@playwright/test";

// Other ports let two halves of the suite run side by side, each with its own database.
const DB = Number(process.env.TEST_DB_PORT ?? 3399);
const SITE = Number(process.env.TEST_SITE_PORT ?? 3211);

export default defineConfig({
  testDir: "tests",
  testMatch: "*.spec.ts",
  // flows.spec.ts shares one stand-in database and stays in one worker by itself.
  workers: 4,
  reporter: "list",
  use: {
    baseURL: `http://localhost:${SITE}`,
    channel: "chrome",
    // The map draws with WebGL, and a headless browser may have no graphics card.
    launchOptions: { args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] },
    viewport: { width: 390, height: 844 },
    timezoneId: "Europe/Tallinn",
  },
  webServer: [
    {
      command: "node tests/mock-db.mjs",
      port: DB,
      env: { MOCK_PORT: String(DB) },
      reuseExistingServer: true,
    },
    {
      command: `npx next build && npx next start -p ${SITE}`,
      port: SITE,
      timeout: 240_000,
      reuseExistingServer: true,
      env: {
        NEXT_DIST_DIR: ".next-test",
        NEXT_PUBLIC_SUPABASE_URL: `http://localhost:${DB}`,
        NEXT_PUBLIC_SUPABASE_ANON_KEY: "test",
      },
    },
  ],
});
