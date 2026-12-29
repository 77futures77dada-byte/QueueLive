import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

// These tests only look, so each answers the database calls itself and they run side by side.
test.describe.configure({ mode: "parallel" });

const TOKEN = "test-token";
const PERH = "9ccc33a0-4fe4-477b-855c-0d46c2b9bd47";
const LANGS = ["et", "ru", "en"] as const;
const PAGES = [
  "",
  "/112",
  "/1220",
  "/doctor",
  "/emo",
  "/emo/adult",
  "/emo/child",
  "/emo/teen-injury",
  "/emo/teen-illness",
  "/hospital/perh",
  "/hospital/ida-tallinna",
  "/hospital/laane-tallinna",
  "/hospital/lastehaigla",
  "/map",
  "/about",
];
const PHONES = [
  "tel:112",
  "tel:1220",
  "tel:+3726346630",
  "tel:+3726171400",
  "tel:+3726207040",
  "tel:+3726507233",
  "tel:+37255615724",
  "tel:+3726977146",
  "tel:+3726977194",
];
const ORDER = {
  et: "Vastuvõtu järjekorra määrab seisundi raskus",
  ru: "Порядок приёма определяет тяжесть состояния",
  en: "The order depends on how serious the condition is",
};

const PIXEL = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==",
  "base64"
);

test.beforeEach(async ({ context }) => {
  await context.route("https://tile.openstreetmap.org/**", (route) =>
    route.fulfill({ contentType: "image/png", body: PIXEL })
  );
  await context.route("http://localhost:3399/**", (route) =>
    route.fulfill({
      headers: { "access-control-allow-origin": "*", "access-control-allow-headers": "*" },
      json: route.request().url().includes("staff_location")
        ? [{ id: PERH, name: "Põhja-Eesti Regionaalhaigla" }]
        : [],
    })
  );
});

// --- language ----------------------------------------------------------------

test("the bare address picks a language from the browser", async ({ request }) => {
  for (const [header, target] of [
    ["ru-RU,ru;q=0.9,et;q=0.5", "/ru"],
    ["et-EE", "/et"],
    ["en-US,en;q=0.9", "/en"],
    ["fi-FI", "/en"],
  ]) {
    const response = await request.get("/", {
      headers: { "accept-language": header },
      maxRedirects: 0,
    });
    expect(response.status()).toBe(307);
    expect(response.headers().location).toBe(target);
  }
});

test("the language is in the first HTML, so nothing flashes", async ({ request }) => {
  for (const [lang, question] of [
    ["et", "Kuhu praegu pöörduda?"],
    ["ru", "Куда мне сейчас?"],
    ["en", "Where do I go now?"],
  ]) {
    const html = await (await request.get(`/${lang}`)).text();
    expect(html).toContain(`<html lang="${lang}"`);
    expect(html).toContain(question);
  }
});

test("switching the language keeps the page", async ({ page }) => {
  await page.goto("/ru/emo/child");
  await page.getByRole("link", { name: "Eesti" }).click();
  await expect(page).toHaveURL("/et/emo/child");
  await expect(page.locator("html")).toHaveAttribute("lang", "et");
});

// --- every page ----------------------------------------------------------------

for (const lang of LANGS) {
  test(`${lang}: 112, phones, routes and texts on every page`, async ({ page }) => {
    for (const path of PAGES) {
      await page.goto(`/${lang}${path}`);
      const sos = page.locator("nav a.sos");
      await expect(sos, path).toBeInViewport({ ratio: 1 });
      await expect(sos).toHaveAttribute("href", "tel:112");

      const links = await page
        .locator("a[href]")
        .evaluateAll((all) => all.map((a) => a.getAttribute("href")!));
      for (const href of links.filter((h) => h.startsWith("tel:"))) expect(PHONES).toContain(href);
      for (const href of links.filter((h) => h.includes("google.com/maps")))
        expect(href).toMatch(/destination=59\.\d+,24\.\d+$/);

      const text = await page.locator("main").innerText();
      expect(text, path).not.toMatch(/—|undefined|null|NaN/);
      // Severe pain in the chest must meet 112 before any hospital.
      if (path.startsWith("/emo/")) {
        const danger = (await page.locator("main a.sos-text").boundingBox())!;
        const place = (await page.locator("a.place").first().boundingBox())!;
        expect(danger.y + danger.height, path).toBeLessThan(place.y);
        expect(danger.y, path).toBeLessThan(400);
      }
      if (path === "" || path === "/map" || /^\/(hospital|emo\/)/.test(path))
        expect(text, path).toContain(ORDER[lang]);
    }
  });
}

test("closed to search engines, and marked as a prototype", async ({ page, request }) => {
  const response = await request.get("/ru/112");
  expect(response.headers()["x-robots-tag"]).toContain("noindex");
  await page.goto("/ru/112");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
  await expect(page.getByText("Врач не проверял тексты")).toBeVisible();
});

test("a wrong address offers three languages and 112", async ({ page }) => {
  for (const path of ["/nowhere", "/fr", "/ru/hospital/nowhere"]) {
    const response = await page.goto(path);
    expect(response?.status(), path).toBe(404);
    await expect(page.locator('a[href="tel:112"]').first(), path).toBeVisible();
    await expect(page.locator('a[href="/et"]').first(), path).toBeVisible();
  }
});

// --- sizes and access ---

async function layoutProblems(page: Page) {
  return page.evaluate(() => {
    const problems: string[] = [];
    if (document.documentElement.scrollWidth > innerWidth) problems.push("scrolls sideways");
    for (const el of document.querySelectorAll<HTMLElement>("body *")) {
      const own = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent!.trim());
      const box = el.getBoundingClientRect();
      if (!own || box.width < 2 || el.closest("script,style")) continue;
      if (parseFloat(getComputedStyle(el).fontSize) < 16)
        problems.push(`small text: ${el.textContent!.slice(0, 40)}`);
      if (!el.closest(".map") && box.right > innerWidth + 1)
        problems.push(`off screen: ${el.textContent!.slice(0, 40)}`);
    }
    for (const el of document.querySelectorAll<HTMLElement>(".choice, .btn, .sos, .tab")) {
      const { height } = el.getBoundingClientRect();
      if (height && height < 72) problems.push(`low button ${height}: ${el.textContent}`);
    }
    return problems;
  });
}

for (const width of [320, 360, 390, 768, 1440]) {
  test(`${width}px: nothing is cut, small or low`, async ({ page }) => {
    test.setTimeout(90_000);
    await page.setViewportSize({ width, height: 800 });
    for (const lang of LANGS)
      for (const path of PAGES) {
        await page.goto(`/${lang}${path}`);
        expect(await layoutProblems(page), `/${lang}${path}`).toEqual([]);
      }
    for (const path of ["/haiglale", `/staff/perh/${TOKEN}`]) {
      await page.goto(path);
      await page.waitForLoadState("networkidle");
      expect(await layoutProblems(page), path).toEqual([]);
    }
  });
}

for (const scheme of ["light", "dark"] as const) {
  test(`${scheme}: contrast and screen reader rules (axe)`, async ({ page }) => {
    test.setTimeout(90_000);
    await page.emulateMedia({ colorScheme: scheme, reducedMotion: "reduce" });
    for (const path of [...PAGES.map((p) => `/ru${p}`), "/et", "/en", "/haiglale", `/staff/perh/${TOKEN}`]) {
      await page.goto(path);
      await page.waitForLoadState("networkidle");
      const { violations } = await new AxeBuilder({ page }).analyze();
      expect(
        violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(" | ")}`),
        path
      ).toEqual([]);
    }
  });
}

