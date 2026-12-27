import { existsSync } from "node:fs";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { DEFAULT_THEME, isThemeId, THEME_IDS, themeFacts } from "@/themes/registry";
import { bootScript, finishBoot, isBooting, onBooted, trackBoot } from "@/themes/shared/boot";

describe("registry", () => {
  it("describes every design in every language, with a picture for its card", () => {
    expect(THEME_IDS).toContain(DEFAULT_THEME);
    for (const id of THEME_IDS) {
      const { name, description, preview } = themeFacts[id];
      expect(name).toBeTruthy();
      expect(Object.values(description).every(Boolean)).toBe(true);
      expect(existsSync(`public${preview}`)).toBe(true);
    }
  });

  it("accepts nothing else", () => {
    for (const value of ["", "luxury", "__proto__", null, undefined, 1])
      expect(isThemeId(value)).toBe(false);
  });
});

describe("first-visit loading", () => {
  beforeEach(() => {
    sessionStorage.clear();
    delete document.documentElement.dataset.boot;
  });
  afterEach(() => void vi.useRealTimers());

  const load = () => new Function(bootScript("developer-experience"))();

  it("runs once a visit, for each design", () => {
    load();
    expect(isBooting()).toBe(true);
    const entrance = vi.fn();
    onBooted(entrance);
    expect(entrance).not.toHaveBeenCalled();
    finishBoot("developer-experience");
    expect(entrance).toHaveBeenCalledOnce();
    load();
    expect(isBooting()).toBe(false);
    new Function(bootScript("luxury-editorial"))();
    expect(isBooting()).toBe(true);
  });

  it("reaches 100 only when everything is there, a failure included", async () => {
    const seen: number[] = [];
    let arrive = () => {};
    trackBoot(
      [
        { weight: 0.4, done: Promise.reject(new Error("offline")) },
        { weight: 0.6, done: new Promise<void>((resolve) => (arrive = resolve)) },
      ],
      (share) => seen.push(share),
    );
    await vi.waitFor(() => expect(seen).toEqual([0.4]));
    arrive();
    await vi.waitFor(() => expect(seen).toEqual([0.4, 1]));
  });

  it("opens the page anyway when something never arrives", () => {
    vi.useFakeTimers();
    const progress = vi.fn();
    trackBoot([{ weight: 1, done: new Promise(() => {}) }], progress);
    vi.advanceTimersByTime(8000);
    expect(progress).toHaveBeenCalledWith(1, true);
  });
});
