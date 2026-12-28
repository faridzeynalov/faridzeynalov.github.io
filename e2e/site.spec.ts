import { expect, test, type Page } from "@playwright/test";

/** Waits until the portfolio's filters respond: a click before hydration would be lost. */
async function portfolioReady(page: Page) {
  await expect(page.locator(".index-filters")).toHaveAttribute("data-ready", "true");
}

/**
 * How many projects the portfolio lists, from its "Showing N projects" line: the built-in data and
 * the admin's (a local database) can hold different numbers.
 */
async function projectCount(page: Page) {
  const status = page.getByRole("status").filter({ hasText: /Showing [0-9]+ projects/ });
  await expect(status).toBeVisible();
  return Number((await status.textContent())!.match(/[0-9]+/)![0]);
}

/** Collects same-origin requests that failed, so broken assets/prefetches are caught. */
function trackFailedRequests(page: Page) {
  const failed: string[] = [];
  page.on("response", (response) => {
    const url = new URL(response.url());
    if (url.host === new URL(page.url() || "http://localhost").host && response.status() >= 400) {
      failed.push(`${response.status()} ${url.pathname}`);
    }
  });
  return failed;
}

const chapters = ["Selected work", "About", "Skills", "Contact"];

test.describe("home", () => {
  test("has a heading for the name and for each chapter", async ({ page }) => {
    const failed = trackFailedRequests(page);
    await page.goto("./");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Farid Zeynalov");
    for (const name of ["Selected work", "About", "Skills", /Let.s talk/]) {
      await expect(page.getByRole("heading", { level: 2, name })).toBeAttached();
    }
    await expect(page.getByRole("link", { name: "zeynalovf7@gmail.com" }).first()).toHaveAttribute(
      "href",
      "mailto:zeynalovf7@gmail.com",
    );
    await page.waitForLoadState("networkidle");
    expect(failed).toEqual([]);
  });

  test("shows no pictures and never scrolls sideways", async ({ page }) => {
    const pictures: string[] = [];
    page.on("request", (request) => {
      if (request.resourceType() === "image" && !/icon/.test(request.url()))
        pictures.push(request.url());
    });
    await page.goto("./");
    const height = await page.evaluate(() => document.documentElement.scrollHeight);
    for (let top = 0; top < height; top += 1500) {
      await page.evaluate((y) => window.scrollTo({ top: y, behavior: "instant" }), top);
      await page.waitForTimeout(60);
    }
    await expect(page.locator("main img, main picture, main video")).toHaveCount(0);
    expect(pictures).toEqual([]);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth),
    ).toBeLessThanOrEqual(0);
  });

  test("lists the ten selected projects in order and opens the active one", async ({ page }) => {
    await page.goto("./");
    const links = page.locator("#work ol a");
    await expect(links).toHaveText([
      /Panorama by ELIE SAAB/,
      /Garabagh Resort & SPA/,
      /24K/,
      /TABIA Group/,
      /YAŞAMAL Residence/,
      /Sky Breeze/,
      /Mərkəzi Klinika/,
      /PASHA Property/,
      /Qarabağ University Clinic/,
      /Albaraka/,
    ]);
    await page
      .locator("#work")
      .evaluate((section: HTMLElement) =>
        window.scrollTo({ top: section.offsetTop, behavior: "instant" }),
      );
    await links.first().click();
    await expect(page).toHaveURL(/\/portfolio\/panorama$/);
  });

  test("scrolling moves the active project along", async ({ page }) => {
    await page.goto("./");
    await page.locator("#work").evaluate((section: HTMLElement) =>
      window.scrollTo({
        top: section.offsetTop + section.offsetHeight - window.innerHeight,
        behavior: "instant",
      }),
    );
    await expect(page.locator("#work li[data-active]")).toContainText("Albaraka");
  });

  test("works without WebGL", async ({ page }) => {
    await page.addInitScript(() => {
      HTMLCanvasElement.prototype.getContext = () => null;
    });
    await page.goto("./");
    await expect(page.locator(".flat-ribbon")).toBeVisible();
    await expect(page.locator(".sculpture canvas")).toHaveCount(0);
  });
});

test.describe("portfolio", () => {
  test("filters projects by industry", async ({ page }) => {
    await page.goto("portfolio");
    await portfolioReady(page);
    await expect(page.locator(".index-list > li")).toHaveCount(await projectCount(page));
    await page.getByRole("button", { name: /^E-commerce/ }).click();
    await expect(page).toHaveURL(/industry=e-commerce/);
    await expect(page.locator(".index-list > li")).toHaveCount(3);
  });

  test("every project detail page is generated and navigable", async ({ page }) => {
    await page.goto("portfolio");
    const count = await projectCount(page);
    const hrefs = await page
      .locator(".index-list a")
      .evaluateAll((links) => links.map((link) => link.getAttribute("href")!));
    expect(hrefs).toHaveLength(count);
    for (const href of hrefs) {
      const response = await page.request.get(href);
      expect(response.status(), href).toBe(200);
    }

    // Client-side navigation into a detail page and on to the next project.
    await page.locator(".index-list a").first().click();
    await expect(page).toHaveURL(/\/portfolio\/panorama$/);
    const heading = page.getByRole("heading", { level: 1 });
    await expect(heading).toContainText("Panorama by ELIE SAAB");
    await expect(page.locator("main img").first()).toBeAttached();
    await page.getByRole("link", { name: /Next project/ }).click();
    await expect(heading).toContainText("Garabagh Resort & SPA");
    await page.getByRole("link", { name: "All projects" }).first().click();
    await expect(page).toHaveURL(/\/portfolio$/);
  });
});

test.describe("dedicated pages", () => {
  const pages = [
    { label: "Services", path: "services", heading: /Services/ },
    { label: "About", path: "about", heading: /About me/ },
    { label: "Contact", path: "contact", heading: /Say hello/ },
  ];

  for (const { label, path, heading } of pages) {
    test(`${label} page renders`, async ({ page }) => {
      await page.goto(path);
      await expect(page.getByRole("heading", { level: 1 })).toContainText(heading);
    });
  }

  test("the menu leads to the home page's chapters from any page", async ({ page, isMobile }) => {
    test.skip(isMobile, "Desktop menu");
    await page.goto("services");
    const nav = page.getByRole("navigation", { name: "Main" });
    for (const name of chapters) await expect(nav.getByRole("link", { name })).toBeVisible();
    await nav.getByRole("link", { name: "Skills" }).click();
    await expect(page).toHaveURL(/\/#skills$/);
    await expect(page.locator("#skills")).toBeInViewport();
  });

  test("services page lists every service and the process", async ({ page }) => {
    await page.goto("services");
    for (const name of ["Front-end development", "AI integration", "Maintenance & optimisation"]) {
      await expect(page.getByRole("heading", { level: 2, name })).toBeAttached();
    }
    await expect(page.getByRole("heading", { level: 3, name: "Launch & care" })).toBeAttached();
  });

  test("contact form is labelled and asks for an address to reply to", async ({ page }) => {
    await page.goto("contact");
    await expect(page.getByRole("radio", { name: "Freelance project" })).toBeChecked();
    // A click that lands before hydration is lost (React then restores the default), so retry.
    const fullTime = page.getByRole("radio", { name: "Full-time role" });
    await expect(async () => {
      await fullTime.check({ force: true });
      await expect(fullTime).toBeChecked({ timeout: 500 });
    }).toPass();
    await page.getByLabel("Message").fill("Hello!");
    await page.getByRole("button", { name: "Send message" }).click();
    // Not sent without an address: the browser points at the field.
    await expect(page.getByLabel("Your email")).toBeFocused();
    await expect(page.getByText("Your message comes straight to me.")).toBeVisible();
  });

  test("contact form shows even when it is in view as the page opens", async ({ page }) => {
    await page.setViewportSize({ width: 412, height: 1100 });
    await page.goto("contact");
    // Hidden by a parent's opacity, which toBeVisible() doesn't look at.
    await expect
      .poll(() =>
        page.locator("form").evaluate((form) => {
          let opacity = 1;
          for (let node: Element | null = form; node; node = node.parentElement)
            opacity *= Number(getComputedStyle(node).opacity);
          return opacity;
        }),
      )
      .toBe(1);
  });

  test("a visitor can't read or add contact messages through the API", async ({ request }) => {
    const read = await request.get("./api/contact-messages");
    expect(read.status()).toBeGreaterThanOrEqual(400);
    const add = await request.post("./api/contact-messages", {
      data: { topic: "topicHi", email: "jane@example.com", message: "Hello!" },
    });
    expect(add.status()).toBeGreaterThanOrEqual(400);
  });
});

test("new pages start at the top; Back restores the previous position", async ({ page }) => {
  await page.goto("./");
  await page.evaluate(() => window.scrollTo({ top: 2000, behavior: "instant" }));
  // Click via the DOM so the test runner doesn't scroll the link into view first.
  await page
    .locator('a[href$="/portfolio"]')
    .first()
    .evaluate((el: HTMLElement) => el.click());
  await expect(page).toHaveURL(/\/portfolio$/);
  await expect.poll(() => page.evaluate(() => Math.round(window.scrollY))).toBe(0);

  await page.evaluate(() => window.scrollTo({ top: 1200, behavior: "instant" }));
  const atClick = await page.evaluate(() => Math.round(window.scrollY));
  await page
    .locator(".index-list a")
    .nth(4)
    .evaluate((el: HTMLElement) => el.click());
  await expect(page).toHaveURL(/\/portfolio\/[a-z0-9-]+$/);
  await expect.poll(() => page.evaluate(() => Math.round(window.scrollY))).toBe(0);

  await page.goBack();
  await expect(page).toHaveURL(/\/portfolio$/);
  await expect
    .poll(() => page.evaluate(() => Math.round(window.scrollY)))
    .toBeGreaterThan(atClick - 5);
});

test("CV page shows the CV content and links to the PDF", async ({ page }) => {
  await page.goto("cv");

  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Farid Zeynalov");
  for (const name of [
    "Summary",
    "Experience",
    "Education",
    "Skills",
    "Languages",
    "Certificates",
  ]) {
    await expect(page.getByRole("heading", { level: 2, name })).toBeVisible();
  }
  await expect(page.getByText("Azerbaijan Technical University").first()).toBeVisible();
  await expect(page.getByText("IELTS 7.0")).toBeVisible();

  const pdf = page.getByRole("link", { name: "Download PDF" });
  const response = await page.request.get((await pdf.getAttribute("href"))!);
  expect(response.headers()["content-type"]).toContain("application/pdf");

  await page
    .getByRole("list", { name: "Projects" })
    .getByRole("link", { name: "quk.edu.az" })
    .click();
  await expect(page).toHaveURL(/\/portfolio\/quk$/);
});

test("unknown routes show the custom 404 page", async ({ page }) => {
  const response = await page.goto("this-page-does-not-exist");
  expect(response?.status()).toBe(404);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Nothing");
});

test("mobile menu opens, traps focus and closes with Escape", async ({ page, isMobile }) => {
  test.skip(!isMobile, "Mobile navigation only");
  await page.goto("./");
  await page.getByRole("button", { name: "Open menu" }).click();
  const menu = page.getByRole("dialog", { name: "Menu" });
  await expect(menu).toBeVisible();
  for (const name of chapters)
    await expect(menu.getByRole("link", { name, exact: true }).first()).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(menu).toBeHidden();
  await expect(page.getByRole("button", { name: "Open menu" })).toBeFocused();

  // A chapter closes the menu and goes there.
  await page.getByRole("button", { name: "Open menu" }).click();
  await menu.getByRole("link", { name: "Skills" }).click();
  await expect(menu).toBeHidden();
  await expect(page.locator("#skills")).toBeInViewport();
});

test("content is visible with reduced motion", async ({ browser }) => {
  const context = await browser.newContext({ reducedMotion: "reduce" });
  const page = await context.newPage();
  await page.goto(`${test.info().project.use.baseURL}`);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  // Nothing is pinned or hidden: every project name can be read in the flow of the page.
  for (const link of await page.locator("#work ol a").all()) await expect(link).toBeVisible();
  await expect(page.locator(".about-statement")).toBeVisible();
  await context.close();
});

test.describe("languages", () => {
  test("English is served at unprefixed URLs", async ({ page }) => {
    await page.goto("about");
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("About me");
  });

  test("English pages remember the last chosen language", async ({ page }) => {
    await page.goto("./");
    await page.evaluate(() => localStorage.setItem("locale", "ru"));
    await page.goto("cv");
    await expect(page).toHaveURL(/\/ru\/cv$/);
    await expect(page.locator("html")).toHaveAttribute("lang", "ru");
  });

  test("older link styles redirect to the clean URL", async ({ page }) => {
    await page.goto("portfolio/panorama/");
    await expect(page).toHaveURL(/\/portfolio\/panorama$/);
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Panorama by ELIE SAAB");
    await page.goto("en/about");
    await expect(page).toHaveURL(/\/about$/);
    await page.goto("az/");
    await expect(page).toHaveURL(/\/az$/);
  });

  test("Azerbaijani and Russian pages are translated", async ({ page }) => {
    await page.goto("az/contact");
    await expect(page.locator("html")).toHaveAttribute("lang", "az");
    await expect(page.getByRole("heading", { level: 1 })).not.toContainText("Say hello");
    await expect(page.getByRole("link", { name: "zeynalovf7@gmail.com" }).first()).toBeVisible();

    await page.goto("ru/cv");
    await expect(page.locator("html")).toHaveAttribute("lang", "ru");
    await expect(page.getByRole("heading", { level: 2, name: "Опыт работы" })).toBeVisible();
  });

  test("pages declare their translations for search engines", async ({ page }) => {
    await page.goto("about");
    const expected = { en: /(?<!\/(az|ru))\/about$/, az: /\/az\/about$/, ru: /\/ru\/about$/ };
    for (const [locale, href] of Object.entries(expected)) {
      await expect(page.locator(`link[rel="alternate"][hreflang="${locale}"]`)).toHaveAttribute(
        "href",
        href,
      );
    }
  });

  test("the switcher keeps the current page", async ({ page, isMobile }) => {
    test.skip(isMobile, "Desktop header switcher");
    await page.goto("services");
    const languages = page.locator("header .languages");
    await languages.getByRole("link", { name: /Azərbaycanca/ }).click();
    await expect(page).toHaveURL(/\/az\/services$/);
    await expect(page.locator("html")).toHaveAttribute("lang", "az");
    expect(await page.evaluate(() => localStorage.getItem("locale"))).toBe("az");

    await languages.getByRole("link", { name: /English/ }).click();
    await expect(page).toHaveURL(/localhost:\d+\/services$/);
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
  });

  test("the mobile menu switches language", async ({ page, isMobile }) => {
    test.skip(!isMobile, "Mobile navigation only");
    await page.goto("about");
    await page.getByRole("button", { name: "Open menu" }).click();
    await page
      .getByRole("dialog", { name: "Menu" })
      .getByRole("link", { name: /Русский/ })
      .click();
    await expect(page).toHaveURL(/\/ru\/about$/);
  });
});

test("the coffee link leads to kofe.al", async ({ page }) => {
  await page.goto("services");
  await expect(page.getByRole("link", { name: "Buy me a coffee" })).toHaveAttribute(
    "href",
    "https://kofe.al/@faridzeynalov",
  );
});
