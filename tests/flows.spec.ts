import { expect, test, type Page } from "@playwright/test";
import qrcode from "qrcode-generator";
import { mockMap } from "./mock-map";

const DB = `http://localhost:${process.env.TEST_DB_PORT ?? 3399}`;
const TOKEN = "test-token";
const PERH = "9ccc33a0-4fe4-477b-855c-0d46c2b9bd47";

interface Row {
  location_id: string;
  load_level: "low" | "medium" | "high";
  source: "public" | "staff";
  device_id: string;
  created_at: string;
  wait_bucket?: string;
}

const row = (minutesAgo: number, over: Partial<Row> = {}): Row => ({
  location_id: PERH,
  load_level: "medium",
  source: "public",
  device_id: `d${minutesAgo}`,
  created_at: new Date(Date.now() - minutesAgo * 60_000).toISOString(),
  ...over,
});

const db = (state: Record<string, unknown> = {}) =>
  fetch(`${DB}/__test`, { method: "POST", body: JSON.stringify(state) });
const state = async () => (await fetch(`${DB}/__test`)).json();
const inserts = async (): Promise<Row[]> => (await state()).inserts;

test.beforeEach(async ({ context }) => {
  await db();
  await mockMap(context);
});

// --- two taps to an answer ---------------------------------------------------------

test("life in danger: one tap, then call", async ({ page }) => {
  await page.goto("/ru");
  await page.getByRole("link", { name: /Угроза жизни/ }).click();
  await expect(page.getByRole("heading", { name: "Звоните 112" })).toBeVisible();
  await expect(page.locator("a.sos-big")).toBeInViewport({ ratio: 1 });
});

test("not sure: one tap to 1220 with languages and hours", async ({ page }) => {
  await page.goto("/ru");
  await page.getByRole("link", { name: /Не уверен/ }).click();
  await expect(page.getByRole("link", { name: "Позвонить 1220" })).toHaveAttribute("href", "tel:1220");
  await expect(page.getByText("каждый день 9–17")).toBeVisible();
});

test("can wait: one tap to the family doctor, with the way back to emergency care", async ({
  page,
}) => {
  await page.goto("/ru");
  await page.getByRole("link", { name: /подождать до утра/ }).click();
  await expect(page.getByRole("link", { name: /Найти телефон/ })).toHaveAttribute(
    "href",
    /medre\.tehik\.ee/
  );
  await expect(page.getByRole("link", { name: "Выбрать EMO" })).toBeVisible();
});

for (const [who, first, count] of [
  ["Ребёнку", "Tallinna Lastehaigla", 1],
  ["Взрослому", "Põhja-Eesti Regionaalhaigla", 3],
  ["Подростку с травмой", "Põhja-Eesti Regionaalhaigla", 2],
  ["Подростку: болезнь", "Tallinna Lastehaigla", 3],
] as const) {
  test(`injury or pain, ${who}: two taps to a route`, async ({ page }) => {
    await page.goto("/ru");
    await page.getByRole("link", { name: /Травма или сильная боль/ }).click();
    await page.getByRole("link", { name: new RegExp(`^.*${who}`) }).click();
    const routes = page.getByRole("link", { name: /^Маршрут/ });
    await expect(routes).toHaveCount(count);
    await expect(routes.first()).toHaveAccessibleName(`Маршрут: ${first}`);
    await expect(routes.first()).toBeInViewport();
  });
}

// --- waiting times -------------------------------------------------------------------

test("no reports: the official usual wait with a link", async ({ page }) => {
  await page.goto("/ru/hospital/perh");
  await expect(page.getByText("За последние 2 часа отметок нет.")).toBeVisible();
  await expect(page.getByText(/Обычно 3–6 часов/)).toBeVisible();
  await expect(page.locator('main a[href*="regionaalhaigla.ee"]').first()).toBeVisible();
  await expect(page.getByText("Реальное время")).toHaveCount(0);
});

test("fresh staff report: exact time and the real time badge", async ({ page }) => {
  const staff = row(12, { source: "staff", load_level: "low" });
  await db({ rows: [staff] });
  await page.goto("/ru/hospital/perh");
  const time = new Date(staff.created_at).toLocaleTimeString("ru-RU", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Europe/Tallinn",
  });
  await expect(page.getByText(`Персонал больницы, в ${time}, 12 мин назад`)).toBeVisible();
  await expect(page.getByText("до 1 часа", { exact: true })).toBeVisible();
  await expect(page.getByText("Реальное время")).toBeVisible();
  await expect(page.getByText(/Обычно 3–6 часов/)).toBeVisible();
});

test("two visitors change the status, one does not", async ({ page }) => {
  await db({ rows: [row(5)] });
  await page.goto("/ru/hospital/perh");
  await expect(page.getByText("1 отметка, 5 мин назад")).toBeVisible();
  await expect(page.getByText("Одна отметка не меняет статус больницы.")).toBeVisible();
  await expect(page.getByText("Реальное время")).toHaveCount(0);

  await db({ rows: [row(5), row(20)] });
  await page.reload();
  await expect(page.getByText("2 отметки, 5 мин назад")).toBeVisible();
  await expect(page.getByText("Люди ждут 1–3 часа")).toBeVisible();
  await expect(page.getByText("Реальное время")).toBeVisible();
});

test("a report older than two hours is gone", async ({ page }) => {
  await db({ rows: [row(125, { source: "staff" }), row(130), row(140)] });
  await page.goto("/ru/hospital/perh");
  await expect(page.getByText("За последние 2 часа отметок нет.")).toBeVisible();
  await expect(page.getByText("Реальное время")).toHaveCount(0);
});

for (const [lang, waiting, age, two, usual, now] of [
  ["et", "Inimesed ootavad 1–3 tundi", "20 min tagasi, haigla personal", "5 min tagasi, 2 märget", "Tavaliselt", /Praegu|Reaalajas/],
  ["ru", "Люди ждут 1–3 часа", "20 мин назад, персонал больницы", "5 мин назад, 2 отметки", "Обычно", /Сейчас|Реальное время/],
  ["en", "People are waiting 1–3 hours", "20 min ago, hospital staff", "5 min ago, 2 reports", "Usually", /\bNow\b|Real time/],
] as const)
  test(`every list shows the age of a report, never "now" (${lang})`, async ({ page }) => {
    const lists = async (words: string[]) => {
      for (const path of ["", "/emo/adult", "/map"]) {
        await page.goto(`/${lang}${path}`);
        const list = page.getByRole("listitem").filter({ hasText: "Põhja-Eesti Regionaalhaigla" });
        for (const text of words) await expect(list, path).toContainText(text);
        await expect(page.locator("body"), path).not.toContainText(now);
      }
    };
    await db({ rows: [row(20, { source: "staff" })] });
    await lists([waiting, age]);
    await db({ rows: [row(5), row(30)] });
    await lists([waiting, two]);
    await db({ rows: [row(121, { source: "staff" }), row(125), row(130)] });
    await lists([usual]);
  });

test("without the database the site still answers", async ({ page }) => {
  await db({ down: true });
  await page.goto("/ru");
  await expect(page.getByText("Обычно 3–6 часов")).toBeVisible();
  await page.goto("/ru/hospital/perh");
  await expect(page.getByText(/Обычно 3–6 часов/)).toBeVisible();
  await expect(page.getByText("Реальное время")).toHaveCount(0);
});

// --- the visitor's report ----------------------------------------------------------------

/** The answer is chosen by one tap and sent by another. */
async function answer(page: Page, name: string) {
  await page.getByRole("button", { name }).click();
  await page.getByRole("button", { name: "Отправить" }).click();
}
const minutesOld = (r: Row) => Math.round((Date.now() - Date.parse(r.created_at)) / 60_000);

test("report: choose, send, thanks only after the server, then limited", async ({ page }) => {
  await page.goto("/ru/hospital/perh");
  const send = page.getByRole("button", { name: "Отправить" });
  await expect(send).toBeDisabled();
  await page.getByRole("button", { name: "До 1 часа" }).click();
  await page.getByRole("button", { name: "3–5 часов" }).click();
  await expect(page.getByRole("button", { name: "3–5 часов" })).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("button", { name: "До 1 часа" })).toHaveAttribute("aria-pressed", "false");
  expect(await inserts()).toHaveLength(0);

  let release = () => {};
  const held = new Promise<void>((resolve) => (release = resolve));
  await page.route("**/rest/v1/queue_reports*", async (route) => {
    if (route.request().method() === "POST") await held;
    await route.continue();
  });
  await send.click();
  await expect(page.getByText("Отправляем")).toBeVisible();
  await expect(page.getByText("Спасибо")).toHaveCount(0);
  release();
  await expect(page.getByText("Спасибо")).toBeVisible();
  await expect(page.getByText("Ваша отметка сохранена.")).toBeVisible();
  await expect(page.getByRole("button", { name: "Отменить" })).toHaveCount(0);
  const [sent] = await inserts();
  expect(sent).toMatchObject({ location_id: PERH, load_level: "high", wait_bucket: "3to5", source: "public" });
  await expect(page.getByText(/^1 отметка/)).toBeVisible();

  await page.reload();
  await answer(page, "До 1 часа");
  await expect(page.getByText(/Снова можно через 30 минут/)).toBeVisible();
  expect(await inserts()).toHaveLength(1);

  // The limit is per hospital.
  await page.goto("/ru/hospital/ida-tallinna");
  await answer(page, "До 1 часа");
  await expect(page.getByText("Спасибо")).toBeVisible();
});

test("report: on a narrow phone every answer fits its button, choosing moves nothing", async ({ page }) => {
  for (const width of [320, 360]) {
    await page.setViewportSize({ width, height: 640 });
    for (const lang of ["et", "ru", "en"]) {
      await page.goto(`/${lang}/hospital/perh`);
      const form = page.locator("div.panel[aria-live=polite]");
      const answers = form.locator("button[aria-pressed]");
      await expect(answers).toHaveCount(4);
      const height = (await form.boundingBox())!.height;
      for (const answer of await answers.all()) {
        await answer.click();
        await expect(answer).toHaveAttribute("aria-pressed", "true");
        expect(await answer.evaluate((b) => b.scrollWidth - b.clientWidth), `${lang} ${width}`).toBeLessThanOrEqual(0);
        expect((await form.boundingBox())!.height, `${lang} ${width}`).toBe(height);
      }
    }
  }
});

test("report: closing the page right after the tap does not lose it", async ({ page, context }) => {
  await page.goto("/ru/hospital/perh");
  await expect(page.getByText("За последние 2 часа отметок нет.")).toBeVisible();
  await answer(page, "Больше 5 часов");
  await page.close();
  // If the browser has dropped the request, the next visit sends the same report.
  const next = await context.newPage();
  await next.goto("/ru/hospital/perh");
  await expect.poll(async () => (await inserts()).length).toBe(1);
  await next.waitForTimeout(500);
  expect(await inserts()).toHaveLength(1);
});

test("report: works before migration 0011, also when the first answer was lost", async ({ page }) => {
  await db({ migrated: false, loseEvery: 2 });
  await page.goto("/ru/hospital/perh");
  await answer(page, "Больше 5 часов");
  await expect(page.getByText("Не отправлено")).toBeVisible();
  await db({ ...(await state()), loseEvery: 0 });
  await page.getByRole("button", { name: "Повторить" }).click();
  await expect(page.getByText("Ваша отметка сохранена.")).toBeVisible();
  const all = await inserts();
  expect(all).toHaveLength(1);
  expect(all[0].load_level).toBe("high");
  expect(all[0]).not.toHaveProperty("wait_bucket");
});

test("report: the server's limit and a lost connection are said plainly", async ({ page }) => {
  await db({ rateLimited: true });
  await page.goto("/ru/hospital/perh");
  await answer(page, "1–3 часа");
  await expect(page.getByText(/Снова можно через 30 минут/)).toBeVisible();

  await db({ down: true });
  await page.goto("/ru/hospital/lastehaigla");
  await answer(page, "1–3 часа");
  await expect(page.getByText("Не отправлено")).toBeVisible({ timeout: 20_000 });
  await expect(page.getByText("Спасибо")).toHaveCount(0);
  await db();
  await page.getByRole("button", { name: "Повторить" }).click();
  await expect(page.getByText("Ваша отметка сохранена.")).toBeVisible();
});

test("report: a server that never answers does not leave \"sending\" for ever", async ({ page }) => {
  await page.route("**/rest/v1/queue_reports*", (route) =>
    route.request().method() === "POST" ? undefined : route.continue()
  );
  await page.goto("/ru/hospital/perh");
  await answer(page, "1–3 часа");
  await expect(page.getByText("Отправляем")).toBeVisible();
  await expect(page.getByText("Не отправлено")).toBeVisible({ timeout: 20_000 });
});

for (const clock of ["right", "three hours behind", "two days ahead"])
  test(`report: a late one keeps the time of the tap, an old one is refused (clock ${clock})`, async ({ page }) => {
    const shift = { right: 0, "three hours behind": -3 * 3600_000, "two days ahead": 48 * 3600_000 }[clock]!;
    await page.clock.install({ time: Date.now() + shift });
    await page.goto("/ru/hospital/perh");
    for (const [minutes, sent] of [[29, 1], [31, 0]] as const) {
      await page.evaluate(() => localStorage.clear());
      await page.reload();
      await db({ down: true });
      await answer(page, "1–3 часа");
      await expect(page.getByText("Не отправлено")).toBeVisible({ timeout: 20_000 });
      await db();
      await page.clock.fastForward(minutes * 60_000);
      await page.evaluate(() => window.dispatchEvent(new Event("online")));
      if (sent) {
        await expect(page.getByText("Ваша отметка сохранена.")).toBeVisible();
        expect(minutesOld((await inserts())[0])).toBe(29);
      } else {
        await expect(page.getByText("Отметка устарела, отметьте заново.")).toBeVisible();
        await expect(page.getByRole("button", { name: "1–3 часа" })).toBeVisible();
      }
      expect(await inserts()).toHaveLength(sent);
    }
  });

test("load: 100 visitors, lost requests and lost answers, 100 reports and no doubles", async ({ browser }) => {
  test.setTimeout(120_000);
  await db({ failEvery: 5, loseEvery: 7 });
  let next = 0;
  const visitors = async () => {
    while (next++ < 100) {
      const context = await browser.newContext({ serviceWorkers: "block" });
      const page = await context.newPage();
      await page.goto("/ru/hospital/perh");
      await answer(page, "3–5 часов");
      const thanks = page.getByText("Спасибо");
      const retry = page.getByRole("button", { name: "Повторить" });
      for (;;) {
        await expect(thanks.or(retry)).toBeVisible({ timeout: 20_000 });
        if (await thanks.isVisible()) break;
        await retry.click();
        await expect(retry).toHaveCount(0, { timeout: 1000 }).catch(() => {});
      }
      await context.close();
    }
  };
  await Promise.all(Array.from({ length: 8 }, visitors));
  const all = await inserts();
  // At least one request in four had to be repeated.
  expect((await state()).tries).toBeGreaterThan(125);
  expect(all).toHaveLength(100);
  expect(new Set(all.map((r) => r.device_id)).size).toBe(100);
});

// --- distance and map ---------------------------------------------------------------------

test("distance: only after a tap, nearest first", async ({ page, context }) => {
  await page.goto("/ru");
  // The page asks once at start whether the permission is there already.
  await page.waitForLoadState("networkidle");
  await expect(page.getByText(/км по прямой/)).toHaveCount(0);
  await context.grantPermissions(["geolocation"]);
  await context.setGeolocation({ latitude: 59.431, longitude: 24.692 });
  await page.getByRole("button", { name: "Показать расстояние" }).click();
  await expect(page.getByText(/км по прямой/)).toHaveCount(4);
  await expect(page.locator("a.place strong").first()).toHaveText("Lääne-Tallinna Keskhaigla");
});

const spot = (page: Page, name: string) => page.locator(`.place-spot[aria-label*="${name}"]`);
const NAMES = {
  Lastehaigla: "Tallinna Lastehaigla",
  Regionaalhaigla: "Põhja-Eesti Regionaalhaigla",
  "Ida-Tallinna": "Ida-Tallinna Keskhaigla",
  "Lääne-Tallinna": "Lääne-Tallinna Keskhaigla",
};

/** Hospitals whose label is not wholly in the free part of the map. */
const covered = (page: Page) =>
  page.evaluate(() => {
    const box = (el: Element) => el.getBoundingClientRect();
    const over = [...document.querySelectorAll(".pick, .tools button, .sheet, .stage > .map-note")].map(box);
    const map = box(document.querySelector(".stage > .map-first")!);
    return [...document.querySelectorAll(".place-spot")]
      .filter((spot) => {
        const p = box(spot.querySelector(".pin")!);
        const meets = over.some((o) => p.left < o.right && o.left < p.right && p.top < o.bottom && o.top < p.bottom);
        return meets || p.left < map.left || p.right > map.right || p.top < map.top || p.bottom > map.bottom;
      })
      .map((spot) => spot.getAttribute("aria-label")!.split(/[:,]/)[0]);
  });

for (const width of [360, 390, 768, 1440])
  test(`map ${width}px: four hospitals in a row, one tap each, "back" closes`, async ({ page }) => {
    await page.setViewportSize({ width, height: width === 360 ? 640 : 844 });
    await page.goto("/ru");
    await page.getByRole("link", { name: "Карта", exact: true }).click();
    const sheet = page.locator(".sheet");
    await expect(page.locator(".stage > .map-note")).toBeVisible();
    await page.waitForTimeout(500);
    await expect(page.locator(".place-spot")).toHaveCount(4);
    await sheet.evaluate((el) => (el.dataset.same = "yes"));
    for (const [short, name] of Object.entries(NAMES)) {
      const label = spot(page, short);
      // On the smallest phone a neighbour may be outside: the row above the map has all four.
      const hidden = width === 360 && (await covered(page)).includes(name);
      await (hidden ? page.getByRole("button", { name: short, exact: true }) : label.locator(".pin")).click();
      await expect(sheet.getByRole("heading", { level: 2 })).toHaveText(name);
      await expect(sheet.getByRole("link", { name: `Маршрут: ${name}` })).toBeVisible();
      await expect(label).toHaveAttribute("aria-pressed", "true");
      await expect(page.locator('.place-spot[aria-pressed="true"]')).toHaveCount(1);
      await page.waitForTimeout(450);
      const under = await covered(page);
      if (width === 360) expect(under).not.toContain(name);
      else expect(under, `${name} is open`).toEqual([]);
    }
    await expect(sheet).toHaveCount(1);
    await expect(sheet).toHaveAttribute("data-same", "yes");
    await page.goBack();
    await expect(sheet.getByRole("heading", { level: 2 })).toHaveCount(0);
    await expect(page).toHaveURL("/ru/map");
    await page.goBack();
    await expect(page).toHaveURL("/ru");
  });

test("map: labels are short, big enough and never touch", async ({ page }) => {
  await db({ rows: [row(20, { source: "staff" })] });
  for (const [width, height] of [[360, 640], [390, 844], [768, 1024], [1440, 900]])
    for (const [lang, live] of [["et", "20 min tagasi"], ["ru", "20 мин назад"], ["en", "20 min ago"]]) {
      const where = `${lang} ${width}`;
      await page.setViewportSize({ width, height });
      await page.goto(`/${lang}/map`);
      await expect(page.locator(".stage > .map-note")).toBeVisible();
      await expect(spot(page, "Regionaalhaigla")).toContainText(live);
      await expect(spot(page, "Lastehaigla")).toHaveText("—");
      await page.waitForTimeout(500); // The age of the report makes a label taller, and the map gives way.
      const found = await page.evaluate(() => {
        const box = (el: Element) => el.getBoundingClientRect();
        const pins = [...document.querySelectorAll(".pin")].map(box);
        const tools = [...document.querySelectorAll(".tools button, .pick")].map(box);
        const top = box(document.querySelector(".stage > .map-first")!).top;
        const bottom = box(document.querySelector(".stage > .map-note")!).top;
        const meet = (a: DOMRect, b: DOMRect) =>
          a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
        return {
          small: pins.filter((p) => p.width < 43.9 || p.height < 43.9).length,
          touching: pins.filter((a, i) => pins.some((b, j) => i !== j && meet(a, b))).length,
          underButtons: pins.filter((a) => tools.some((b) => meet(a, b))).length,
          outside: pins.filter((p) => p.top < top || p.bottom > bottom + 1 || p.right > innerWidth || p.left < 0).length,
        };
      });
      expect(found, where).toEqual({ small: 0, touching: 0, underButtons: 0, outside: 0 });
    }
});

test("map 360px: Regionaalhaigla and Lastehaigla, neighbours, each open by their own label", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 640 });
  for (const [short, name] of Object.entries(NAMES).slice(0, 2)) {
    await page.goto("/ru/map");
    await expect(page.locator(".stage > .map-note")).toBeVisible();
    await spot(page, short).locator(".pin").click();
    await expect(page.locator(".sheet h2")).toHaveText(name);
  }
});

test("map: the cross, Esc, the empty map and a swipe down close the panel", async ({ page }) => {
  await page.goto("/ru/map");
  const name = page.locator(".sheet h2");
  const open = async () => {
    await page.getByRole("button", { name: "Lastehaigla", exact: true }).click();
    await expect(name).toBeVisible();
    await page.waitForTimeout(450);
  };
  await expect(page.locator(".map-note")).toBeVisible();
  await open();
  await page.getByRole("button", { name: "Закрыть" }).click();
  await expect(name).toHaveCount(0);
  await open();
  await page.keyboard.press("Escape");
  await expect(name).toHaveCount(0);
  await open();
  await page.locator(".maplibregl-canvas").click({ position: { x: 20, y: 200 } });
  await expect(name).toHaveCount(0);
  await open();
  const box = (await name.boundingBox())!;
  await page.mouse.move(box.x + 20, box.y + 10);
  await page.mouse.down();
  await page.mouse.move(box.x + 20, box.y + 90, { steps: 4 });
  await page.mouse.up();
  await expect(name).toHaveCount(0);
  await expect(page).toHaveURL("/ru/map");
});

test("map: a report shows its age, and an old one gives way to the usual time", async ({ page }) => {
  await page.clock.install();
  await db({ rows: [row(20, { source: "staff" })] });
  await page.goto("/ru/map?h=perh");
  const sheet = page.locator(".sheet");
  await expect(sheet).toContainText("Люди ждут 1–3 часа");
  await expect(sheet).toContainText("20 мин назад, персонал больницы");
  await expect(sheet).not.toContainText("Сейчас");
  await page.clock.runFor(102 * 60_000);
  await expect(sheet).toContainText("Обычно 3–6 часов");
  await expect(sheet).not.toContainText("назад");
});

test("map on a computer: beside the choices, travels to the hospital", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/ru");
  await spot(page, "Lastehaigla").locator(".pin").click();
  await expect(page).toHaveURL("/ru/hospital/lastehaigla");
  await expect(spot(page, "Lastehaigla")).toHaveAttribute("aria-current", "true");
  await expect(spot(page, "Lastehaigla")).toContainText("Lastehaigla");
  await expect(page.locator(".place-spot")).toHaveCount(4);
});

test("without map tiles the rest works", async ({ page, context }) => {
  await mockMap(context, "down");
  await page.goto("/ru/map");
  const sheet = page.locator(".sheet");
  for (const words of ["J. Sütiste tee 19", "617 1400", "Обычно 3–6 часов", "Больница не публикует"])
    await expect(sheet).toContainText(words);
  await sheet.getByRole("button", { name: /Põhja-Eesti/ }).click();
  await expect(sheet.getByRole("link", { name: /^Маршрут/ })).toBeVisible();
});

test("a map that does not come in 6 seconds offers another try", async ({ page, context }) => {
  await mockMap(context, "slow");
  // Our own code is late too: the six seconds are counted from the opening of the page.
  await page.route(/_next\/static\/.*\.js/, async (route) => {
    await page.waitForTimeout(2500);
    await route.continue();
  });
  await page.goto("/ru/map", { waitUntil: "commit" });
  await expect(page.locator(".sheet").getByText("Карта открывается")).toBeVisible();
  await expect(page.locator(".sheet").getByText("Tervise 28, корпус A")).toBeVisible();
  const again = page.locator(".sheet").getByRole("button", { name: "Повторить" });
  await expect(again).toBeVisible({ timeout: 8000 });
  expect(await page.evaluate(() => performance.now())).toBeLessThan(7500);
  await mockMap(context);
  await again.click();
  await expect(page.getByRole("link", { name: "© OpenStreetMap" })).toBeVisible();
  await expect(again).toHaveCount(0);
});

test("on a phone the map code is loaded on the map screen only", async ({ page }) => {
  const heavy: string[] = [];
  page.context().on("response", async (response) => {
    if (!/_next\/static\/.*\.js$/.test(response.url())) return;
    if ((await response.text().catch(() => "")).includes("maplibregl-canvas")) heavy.push(response.url());
  });
  for (const path of ["/ru", "/ru/hospital/perh"]) {
    await page.goto(path);
    await page.waitForTimeout(3500);
    expect(heavy, path).toEqual([]);
  }
  await page.goto("/ru/map");
  await expect.poll(() => heavy.length).toBeGreaterThan(0);
});

// --- staff ------------------------------------------------------------------------------------

test("staff: one tap is public within two seconds, with the time", async ({ page }) => {
  await page.goto(`/staff/perh#${TOKEN}`);
  await expect(page.getByText("Viimase 2 tunni kohta märget ei ole")).toBeVisible();
  const button = page.getByRole("button", { name: /1–3 tundi/ });
  expect((await button.boundingBox())!.height).toBeGreaterThan(120);
  const start = Date.now();
  await button.click();
  await expect(page.getByText(/Salvestatud kell \d\d[:.]\d\d/)).toBeVisible();
  expect(Date.now() - start).toBeLessThan(2000);
  await expect(button).toHaveAttribute("aria-pressed", "true");
  expect((await inserts())[0]).toMatchObject({ source: "staff", load_level: "medium", wait_bucket: "1to3" });

  await page.reload();
  await expect(page.getByText(/Viimati uuendatud kell/)).toBeVisible();
  await page.goto("/ru/hospital/perh");
  await expect(page.getByText(/Персонал больницы, в/)).toBeVisible();
});

test("staff: the visitor's four answers, one tap each, and every word fits", async ({ page }) => {
  for (const width of [320, 390, 768, 1440]) {
    await page.setViewportSize({ width, height: 844 });
    await page.goto(`/staff/perh#${TOKEN}`);
    const answers = page.locator("button[aria-pressed]");
    await expect(answers).toHaveCount(4);
    for (const [i, name] of ["Alla 1 tunni", "1–3 tundi", "3–5 tundi", "Üle 5 tunni"].entries()) {
      await expect(answers.nth(i)).toContainText(name);
      expect(await answers.nth(i).evaluate((b) => b.scrollWidth - b.clientWidth), `${width} ${name}`).toBeLessThanOrEqual(0);
      await answers.nth(i).click();
      await expect(answers.nth(i)).toHaveAttribute("aria-pressed", "true");
    }
    await expect(page.getByText(/Salvestatud kell/)).toBeVisible();
  }
  const waits = (await inserts()).map((r) => r.wait_bucket);
  expect(waits).toEqual([1, 2, 3, 4].flatMap(() => ["lt1", "1to3", "3to5", "gt5"]));
});

test("staff: works before migration 0011", async ({ page }) => {
  await db({ migrated: false });
  await page.goto(`/staff/perh#${TOKEN}`);
  await page.getByRole("button", { name: /3–5 tundi/ }).click();
  await expect(page.getByText(/Salvestatud kell/)).toBeVisible();
  expect((await inserts())[0]).toMatchObject({ source: "staff", load_level: "high" });
  // Only "over 3 hours" is stored, and after a reload the page does not pretend to know more.
  await page.reload();
  await expect(page.getByText(/Inimesed ootavad üle 3 tunni/)).toBeVisible();
  await expect(page.locator("button[aria-pressed=true]")).toHaveCount(0);
});

test("staff: the token is in no request to the site, no Referer and no storage, and a reload keeps the page", async ({ page }) => {
  const leaks: string[] = [];
  const headers: Promise<Record<string, string>>[] = [];
  let asked = 0;
  page.on("request", (request) => {
    if (request.url().includes(TOKEN)) leaks.push(request.url());
    // With Referer, unless the page has left before the answer.
    headers.push(request.allHeaders().catch(() => request.headers()));
    // The database gets it in the body of the request, never in the address.
    if (!request.postData()?.includes(TOKEN)) return;
    if (request.url().startsWith(`${DB}/rest/v1/rpc/`)) asked++;
    else leaks.push(request.url());
  });
  // As the server sees it: whatever the browser sends for the page itself.
  const opened = await page.goto(`/staff/perh#${TOKEN}`);
  expect(await opened!.text()).not.toContain(TOKEN);
  const button = page.getByRole("button", { name: /1–3 tundi/ });
  await button.click();
  await expect(page.getByText(/Salvestatud kell/)).toBeVisible();
  for (let i = 0; i < 2; i++) {
    await page.reload();
    await expect(button).toHaveAttribute("aria-pressed", "true");
    await expect(page).toHaveURL(`/staff/perh#${TOKEN}`);
  }
  expect(await page.evaluate(() => JSON.stringify([{ ...localStorage }, { ...sessionStorage }, document.cookie]))).not.toContain(TOKEN);
  expect(asked).toBeGreaterThan(3);
  expect(leaks).toEqual([]);
  const sent = JSON.stringify(await Promise.all(headers));
  expect(sent).toContain('"referer"');
  expect(sent).not.toContain(TOKEN);
});

test("staff: without a token, with a wrong one or with a link of the old kind", async ({ page }) => {
  const bad = page.getByRole("heading", { name: "Link ei kehti" });
  for (const path of ["/staff/perh", "/staff/perh#", "/staff/perh#wrong", `/staff/perh/${TOKEN}`, `/staff/perh/${TOKEN}/x`]) {
    await page.goto("about:blank");
    await page.goto(path);
    await expect(bad, path).toBeVisible();
    await expect(page.locator("button"), path).toHaveCount(0);
    expect(page.url(), path).not.toContain(TOKEN);
  }
  // The right link in the same tab: only the part after "#" changes, there is no reload.
  await page.goto("/staff/perh#wrong");
  await expect(bad).toBeVisible();
  await page.evaluate((token) => (location.hash = token), TOKEN);
  await expect(page.getByRole("button", { name: /1–3 tundi/ })).toBeVisible();
  await page.evaluate(() => (location.hash = "wrong"));
  await expect(bad).toBeVisible();
});

test("staff: a wrong link and a failure are said plainly", async ({ page }) => {
  await page.goto("/staff/perh#wrong");
  await expect(page.getByText("Link ei kehti")).toBeVisible();
  await page.goto(`/staff/perh#${TOKEN}`);
  await expect(page.getByRole("button", { name: /Alla 1 tunni/ })).toBeVisible();
  await db({ down: true });
  await page.getByRole("button", { name: /Alla 1 tunni/ }).click();
  await expect(page.getByText(/Saatmata.*Не отправлено/)).toBeVisible({ timeout: 15_000 });
  await expect(page.getByText(/Salvestatud kell/)).toHaveCount(0);
  await db();
  await page.getByRole("button", { name: /Повторить/ }).click();
  await expect(page.getByText(/Salvestatud kell/)).toBeVisible();
  expect(await inserts()).toHaveLength(1);
});

test("staff: a new tap replaces the last one at once, without a limit", async ({ page, context }) => {
  await page.goto(`/staff/perh#${TOKEN}`);
  await page.getByRole("button", { name: /Alla 1 tunni/ }).click();
  await expect(page.getByText(/Salvestatud kell/)).toBeVisible();
  await page.getByRole("button", { name: /Üle 5 tunni/ }).click();
  await expect(page.getByText(/ootavad üle 5 tunni, just nüüd/)).toBeVisible();
  const visitor = await context.newPage();
  await visitor.goto("/ru/hospital/perh");
  await expect(visitor.getByText("больше 5 часов", { exact: true })).toBeVisible();
  await expect(visitor.getByText("до 1 часа", { exact: true })).toHaveCount(0);
});

test("staff: a late tap keeps its time, an old one is refused", async ({ page }) => {
  await page.clock.install();
  await page.goto(`/staff/perh#${TOKEN}`);
  await expect(page.getByRole("button", { name: /1–3 tundi/ })).toBeVisible();
  for (const [minutes, sent] of [[29, 1], [31, 0]] as const) {
    await db({ down: true });
    await page.getByRole("button", { name: /1–3 tundi/ }).click();
    await expect(page.getByText(/Не отправлено/)).toBeVisible({ timeout: 20_000 });
    await db();
    await page.clock.fastForward(minutes * 60_000);
    await page.getByRole("button", { name: /Повторить/ }).click();
    if (sent) {
      await expect(page.getByText(/Salvestatud kell/)).toBeVisible();
      expect(minutesOld((await inserts())[0])).toBe(29);
    } else await expect(page.getByText(/Отметка устарела, отметьте заново/)).toBeVisible();
    expect(await inserts()).toHaveLength(sent);
  }
});

test("load: 100 taps of the staff, lost requests and lost answers, 100 reports", async ({ page }) => {
  test.setTimeout(120_000);
  await db({ failEvery: 5, loseEvery: 7 });
  await page.goto(`/staff/perh#${TOKEN}`);
  const saved = page.getByText(/Salvestatud kell/);
  const retry = page.getByRole("button", { name: /Повторить/ });
  for (let i = 0; i < 100; i++) {
    await page.getByRole("button", { name: [/Alla 1 tunni/, /1–3 tundi/, /3–5 tundi/, /Üle 5 tunni/][i % 4] }).click();
    for (;;) {
      await expect(saved.or(retry)).toBeVisible();
      if (await saved.isVisible()) break;
      await retry.click();
    }
  }
  expect((await state()).tries).toBeGreaterThan(125);
  const answers = (await inserts()).map((r) => r.wait_bucket);
  expect(answers).toEqual(Array.from({ length: 100 }, (_, i) => ["lt1", "1to3", "3to5", "gt5"][i % 4]));
});

test("staff: the printed label carries a code", async ({ page }) => {
  await page.goto(`/staff/perh#${TOKEN}`);
  await page.getByRole("button", { name: "Prindi silt lauale" }).click();
  // The very link of this page: the same picture that the library draws for it.
  const code = qrcode(0, "M");
  code.addData(new URL(`/staff/perh#${TOKEN}`, page.url()).href);
  code.make();
  const drawn = (svg: string) => svg.match(/ d="([^"]+)"/)![1].trim();
  expect(drawn(await page.locator("main [aria-hidden]").innerHTML())).toBe(drawn(code.createSvgTag(6, 2)));
});

// --- offline, sizes, access ----------------------------------------------------------------------

test("offline: phones, addresses and pages never opened before", async ({ page, context }) => {
  await page.goto("/ru");
  await expect
    .poll(
      () =>
        page.evaluate(async () => {
          const cache = await caches.open("queue-live-3");
          return (await cache.match("/ru/about")) !== undefined;
        }),
      { timeout: 20_000 }
    )
    .toBe(true);
  await context.setOffline(true);
  await page.goto("/ru/hospital/lastehaigla");
  await expect(page.locator('main a[href="tel:+3726977146"]')).toBeVisible();
  await expect(page.getByText(/Tervise 28/)).toBeVisible();
  await page.goto("/ru");
  await page.getByRole("link", { name: /Угроза жизни/ }).click();
  await expect(page.getByRole("heading", { name: "Звоните 112" })).toBeVisible();
  await page.goto("/ru/map");
  const list = page.locator(".sheet");
  await expect(list.getByText(/^Карта не открылась/)).toBeVisible();
  for (const words of ["Tervise 28", "697 7146", "Обычно до 6 часов"]) await expect(list).toContainText(words);
});

test("map: with normal text nothing scrolls, with double text nothing is cut", async ({ page }) => {
  for (const [width, height] of [[360, 640], [390, 844], [640, 360], [844, 390], [768, 1024], [1440, 900]])
    for (const large of [false, true]) {
      const where = `${width}x${height} ${large ? "200%" : ""}`;
      await page.setViewportSize({ width, height });
      await page.goto("/ru/map?h=perh");
      await expect(page.locator(".map-note")).toBeVisible();
      if (large)
        await page.evaluate(() => {
          const all = [...document.querySelectorAll<HTMLElement>("body, body *")];
          const sizes = all.map((el) => parseFloat(getComputedStyle(el).fontSize));
          all.forEach((el, i) => (el.style.fontSize = `${sizes[i] * 2}px`));
        });
      await page.waitForTimeout(100);
      const found = await page.evaluate(() => {
        const box = (s: string) => document.querySelector(s)!.getBoundingClientRect();
        const [sheet, note, bar, sos] = [".sheet", ".map-note", ".bar", ".bar .sos"].map(box);
        const words = document.querySelector<HTMLElement>(".bar .sos > span:last-child")!;
        const meet = (a: DOMRect, b: DOMRect) =>
          a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1;
        const el = document.querySelector<HTMLElement>(".sheet")!;
        return {
          pageScrolls: document.documentElement.scrollHeight > innerHeight + 1,
          sos: sos.top >= 0 && sos.bottom <= innerHeight + 1 && sos.right <= innerWidth + 1,
          sosWords: words.scrollWidth <= words.clientWidth + 1 && words.getBoundingClientRect().right <= sos.right + 1,
          noteCovered: meet(note, sheet),
          sheetHeight: sheet.height,
          sheetScrolls: el.scrollHeight <= el.clientHeight + 1 || getComputedStyle(el).overflowY === "auto",
          barBelow: bar.width < innerWidth || bar.bottom <= innerHeight + 1,
        };
      });
      expect(found, where).toMatchObject({ sos: true, sosWords: true, noteCovered: false, sheetScrolls: true, barBelow: true });
      expect(found.sheetHeight, where).toBeGreaterThan(150);
      if (!large) expect(found.pageScrolls, where).toBe(false);
      // Whatever does not fit can be scrolled to.
      const last = page.locator(".sheet").getByRole("link", { name: "О больнице" });
      if (await last.count()) {
        const more = page.getByRole("button", { name: "Подробнее" });
        if (await more.isVisible()) await more.click();
        await last.scrollIntoViewIfNeeded();
        await expect(last, where).toBeInViewport({ ratio: 1 });
      }
    }
});

test("keyboard: from the question to a route without a mouse", async ({ page }) => {
  await page.goto("/ru");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Сразу к содержанию" })).toBeFocused();
  await page.getByRole("link", { name: /Травма или сильная боль/ }).focus();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL("/ru/emo");
  await page.getByRole("link", { name: /Ребёнку/ }).focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("link", { name: "Маршрут: Tallinna Lastehaigla" })).toBeVisible();
});

test("reduced motion: nothing moves", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/ru");
  await page.getByRole("link", { name: /Угроза жизни/ }).click();
  await expect(page.getByRole("heading", { name: "Звоните 112" })).toBeVisible();
  const running = await page.evaluate(
    () => document.getAnimations().filter((a) => Number(a.effect?.getTiming().duration) > 0).length
  );
  expect(running).toBe(0);
});

test("the hospital's page has no invented logos or numbers, and says it is a prototype", async ({
  page,
}) => {
  await page.goto("/haiglale");
  await expect(page.getByText("Piloot on haiglale tasuta.")).toBeVisible();
  await expect(page.getByText(/Ükski haigla ei ole seda veel heaks kiitnud/)).toBeVisible();
});
