/**
 * The opening curtain (Classic style, first page of a visit): the name rises, a line fills along
 * the bottom, then the curtain lifts and the page's own entrance plays. Pure CSS (globals.css, .site-intro)
 * so it needs no JavaScript to run or end; INTRO_SCRIPT, inline in <head>, skips it for the rest
 * of the browser session and holds back the page's entrance animations until it has lifted.
 */
export function SiteIntro({ name }: { name: string }) {
  return (
    <div className="site-intro" aria-hidden>
      <span className="site-intro__mask">
        <span className="site-intro__name">{name}</span>
      </span>
      <span className="site-intro__count" />
    </div>
  );
}

/** How long the curtain stays before it lifts (ms); keep in step with globals.css. */
const INTRO_MS = 1400;

/**
 * Runs before paint: on a repeat visit in this session the intro is marked seen at once (CSS hides
 * it); on the first, it's marked seen once the curtain has lifted, which also stops it delaying
 * the entrance animations of pages opened later.
 */
export const INTRO_SCRIPT = `(function(){var d=document.documentElement;try{if(sessionStorage.getItem("fz-intro")){d.dataset.introSeen="";return}sessionStorage.setItem("fz-intro","1")}catch(e){d.dataset.introSeen="";return}setTimeout(function(){d.dataset.introSeen=""},${INTRO_MS + 700})})();`;
