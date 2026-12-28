import type { ThemeId } from "@/themes/registry";

/**
 * The first-visit loading screen, whichever design draws it. A tiny script in <head> marks the
 * document before anything paints, so the page never flashes under the loader; without JavaScript,
 * or later in the same visit, there is no mark and no loader. CSS shows the loader only while
 * <html data-boot="run"> is there.
 */
const key = (theme: ThemeId) => `fz-boot-${theme}`;
const DONE = "fz:booted";

export const bootScript = (theme: ThemeId) =>
  `(function(){try{if(!sessionStorage.getItem(${JSON.stringify(key(theme))}))document.documentElement.dataset.boot="run"}catch(e){}})();`;

export const isBooting = () => document.documentElement.dataset.boot === "run";

/** Runs `callback` once the loader is out of the way: now, if there is none. */
export function onBooted(callback: () => void) {
  if (!isBooting()) {
    callback();
    return () => {};
  }
  window.addEventListener(DONE, callback, { once: true });
  return () => window.removeEventListener(DONE, callback);
}

/** The loader has begun to leave: entrances may start. */
export function finishBoot(theme: ThemeId) {
  try {
    sessionStorage.setItem(key(theme), "1");
  } catch {
    // Storage may be blocked: the loader then shows on the next full load too.
  }
  delete document.documentElement.dataset.boot;
  window.dispatchEvent(new Event(DONE));
}

export interface BootTask {
  /** Share of the bar; the shares add up to 1. */
  weight: number;
  done: Promise<unknown>;
}

/** Fonts, and the page with everything it asked for. */
export const fontsReady = () => document.fonts?.ready ?? Promise.resolve();
export const pageLoaded = () =>
  new Promise<void>((resolve) => {
    if (document.readyState === "complete") resolve();
    else window.addEventListener("load", () => resolve(), { once: true });
  });

/** On a slow connection the page is shown after this long, with whatever has arrived. */
const PATIENCE = 8000;

/**
 * Follows real loading work. `onProgress` gets the share that is actually finished, 0…1; it
 * reaches 1 only when everything has, or when patience runs out and the page opens regardless.
 */
export function trackBoot(
  tasks: BootTask[],
  onProgress: (share: number, timedOut: boolean) => void,
) {
  let share = 0;
  let live = true;
  const report = (value: number, timedOut = false) => {
    if (!live) return;
    share = value;
    if (share > 0.999) live = false;
    onProgress(Math.min(1, share), timedOut);
  };
  for (const { weight, done } of tasks)
    void done.catch(() => {}).then(() => report(share + weight));
  const timer = window.setTimeout(() => report(1, true), PATIENCE);
  return () => {
    live = false;
    window.clearTimeout(timer);
  };
}
