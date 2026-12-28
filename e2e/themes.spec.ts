import { expect, test } from "@playwright/test";

/** The designs' controls belong to administrators; a visitor can neither see nor move them. */
test.describe("website appearance", () => {
  test("a visitor can't preview a design", async ({ request }) => {
    const response = await request.get("./api/theme-preview?theme=developer-experience", {
      maxRedirects: 0,
    });
    expect(response.status()).toBeGreaterThanOrEqual(400);
    expect(response.headers()["set-cookie"] ?? "").not.toContain("fz-theme-preview");
  });

  test("a visitor can't change the live design", async ({ request }) => {
    const response = await request.post("./api/globals/appearance", {
      data: { theme: "developer-experience" },
    });
    expect(response.status()).toBeGreaterThanOrEqual(400);
  });

  test("a made-up preview cookie changes nothing", async ({ page, context, baseURL }) => {
    await page.goto("./");
    const live = await page.locator("html").getAttribute("data-theme");
    const other = live === "luxury-editorial" ? "developer-experience" : "luxury-editorial";
    await context.addCookies([
      { name: "fz-theme-preview", value: other, url: baseURL! },
      { name: "__prerender_bypass", value: "guess", url: baseURL! },
    ]);
    await page.reload();
    await expect(page.locator("html")).toHaveAttribute("data-theme", live!);
  });

  test("the loading screen shows once a visit and leaves", async ({ page }) => {
    // Without WebGL: test machines draw 3D on the processor, seconds a frame, which is not what
    // this is about.
    await page.addInitScript(() => {
      HTMLCanvasElement.prototype.getContext = () => null;
    });
    await page.goto("./");
    await expect(page.locator("html")).not.toHaveAttribute("data-boot", "run", { timeout: 12_000 });
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await page.goto("./about");
    await expect(page.locator("html")).not.toHaveAttribute("data-boot", "run", { timeout: 1 });
  });
});
