import {
  COVER_PREVIEW_ATTR,
  COVER_PREVIEW_PARAM,
  FIRST_VISIT_KEY,
  SCROLL_READY_ATTR,
  VISITED_ATTR,
} from "@/lib/constants/loader";
import { PAPER as PAPER_LIGHT, PAPER_DARK } from "@/lib/constants/palette";
import { SSR_COVER_CSS } from "./ssrLoaderCss";

const COVER_FADE = "450ms var(--ease-out,ease)";

export const SSR_CRITICAL_CSS = [
  `html,body{background-color:${PAPER_LIGHT}}`,
  `@media(prefers-color-scheme:dark){html,body{background-color:${PAPER_DARK}}}`,
  `html.dark,html.dark body{background-color:${PAPER_DARK}!important}`,
  `html.light,html.light body{background-color:${PAPER_LIGHT}!important}`,
  `html:has(#__ssr_cover:not(.hidden)),html:has(#__ssr_cover:not(.hidden)) body,html:not([${SCROLL_READY_ATTR}]),html:not([${SCROLL_READY_ATTR}]) body{overflow-y:hidden;overscroll-behavior:none}`,
  `#__ssr_cover{position:fixed;inset:0;z-index:99999;background:${PAPER_LIGHT};transition:opacity ${COVER_FADE},visibility 0s linear 450ms;display:flex;flex-direction:column;align-items:center;justify-content:center;overscroll-behavior:none;touch-action:none}`,
  `@media(prefers-color-scheme:dark){#__ssr_cover{background:${PAPER_DARK}}}`,
  `html.dark #__ssr_cover{background:${PAPER_DARK}!important}`,
  `html.light #__ssr_cover{background:${PAPER_LIGHT}!important}`,
  `#__ssr_cover.hidden,html[${VISITED_ATTR}] #__ssr_cover{opacity:0;pointer-events:none;visibility:hidden}`,
  `#__ssr_loader{display:flex;align-items:center;justify-content:center;transition:transform ${COVER_FADE},filter ${COVER_FADE}}`,
  "#__ssr_cover.hidden #__ssr_loader{transform:scale(.96);filter:blur(2px)}",
  `html:not([${VISITED_ATTR}]):has(#__ssr_cover:not(.hidden)) .hero-settle{animation-play-state:paused}`,
  "@media(prefers-reduced-motion:reduce){#__ssr_cover,#__ssr_loader{transition:none}#__ssr_cover.hidden #__ssr_loader{transform:none;filter:none}}",
  SSR_COVER_CSS,
].join("");

export const SSR_THEME_SCRIPT = `(function(){try{var t=localStorage.getItem('theme'),d=t==='dark'||(t!=='light'&&window.matchMedia('(prefers-color-scheme:dark)').matches),c=d?'${PAPER_DARK}':'${PAPER_LIGHT}',h=document.documentElement;h.style.backgroundColor=c;h.style.colorScheme=d?'dark':'light';if(d)h.classList.add('dark');else h.classList.add('light');if(new URLSearchParams(location.search).has('${COVER_PREVIEW_PARAM}'))h.setAttribute('${COVER_PREVIEW_ATTR}','');else if(sessionStorage.getItem('${FIRST_VISIT_KEY}')==='true')h.setAttribute('${VISITED_ATTR}','true')}catch(e){}})()`;

export const SSR_SCROLL_LOCK_SCRIPT = `(function(){try{if('scrollRestoration' in history)history.scrollRestoration='manual';function locked(){return !document.documentElement.hasAttribute('${SCROLL_READY_ATTR}')}function block(e){if(locked())e.preventDefault()}document.addEventListener('wheel',block,{passive:false,capture:true});document.addEventListener('touchmove',block,{passive:false,capture:true});document.addEventListener('keydown',function(e){if(!locked())return;var k=e.key;if(k==='ArrowUp'||k==='ArrowDown'||k==='PageUp'||k==='PageDown'||k==='Home'||k==='End'||k===' ')e.preventDefault()},true)}catch(e){}})()`;
