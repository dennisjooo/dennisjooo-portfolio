import {
  INK,
  INK_DARK,
  PAPER,
  PAPER_DARK,
  RULE,
  RULE_DARK,
} from "@/lib/constants/palette";
import { COVER_PREVIEW_ATTR } from "@/lib/constants/loader";

function coverColors(paper: string, ink: string, rule: string) {
  return "--l-paper:" + paper + ";--l-ink:" + ink + ";--l-rule:" + rule;
}

const SERIF = "var(--font-geist-serif),Georgia,'Times New Roman',serif";
const LIGHT = coverColors(PAPER, INK, RULE);
const DARK = coverColors(PAPER_DARK, INK_DARK, RULE_DARK);

export const SSR_COVER_CSS = [
  "#__ssr_cover{" + LIGHT + "}",
  "@media(prefers-color-scheme:dark){#__ssr_cover{" + DARK + "}}",
  "html.dark #__ssr_cover{" + DARK + "}",
  "html.light #__ssr_cover{" + LIGHT + "}",
  "html[" + COVER_PREVIEW_ATTR + "] #__ssr_cover{cursor:pointer}",
  ".ssr-contact{display:grid;grid-template-columns:repeat(3,3.5rem);gap:.5rem}",
  ".ssr-contact i{position:relative;display:grid;place-items:center;aspect-ratio:3/2;border:1px solid var(--l-rule)}",
  ".ssr-contact i::after{content:'';position:absolute;inset:0;background:var(--l-ink);opacity:0;animation:ssr-develop 4.2s ease-in-out infinite;animation-delay:calc(var(--i)*480ms)}",
  ".ssr-contact i b{position:relative;z-index:1;font:400 1rem/1 " +
    SERIF +
    ";letter-spacing:-.05em;color:var(--l-paper);opacity:0}",
  ".ssr-contact i.last::after{animation-name:ssr-develop-last}",
  ".ssr-contact i.last b{animation:ssr-dj-text 4.2s ease-in-out infinite;animation-delay:calc(var(--i)*480ms)}",
  "@keyframes ssr-develop{0%{opacity:0}30%,80%{opacity:.2}95%,100%{opacity:0}}",
  "@keyframes ssr-develop-last{0%{opacity:0}20%{opacity:.2}45%,80%{opacity:1}95%,100%{opacity:0}}",
  "@keyframes ssr-dj-text{0%,40%{opacity:0}50%,80%{opacity:1}92%,100%{opacity:0}}",
  "@media(prefers-reduced-motion:reduce){.ssr-contact i::after,.ssr-contact i.last b{animation:none}.ssr-contact i::after{opacity:.2}.ssr-contact i.last::after{opacity:1}.ssr-contact i.last b{opacity:1}}",
].join("");
