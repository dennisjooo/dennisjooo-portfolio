import {
  INK,
  INK_DARK,
  MUTED,
  MUTED_DARK,
  PAPER,
  PAPER_DARK,
  RULE,
  RULE_DARK,
} from "@/lib/constants/palette";
import { LOADER_PREVIEW_ATTR } from "@/lib/constants/loader";

function loaderColors(paper: string, ink: string, muted: string, rule: string) {
  return (
    "--l-paper:" +
    paper +
    ";--l-ink:" +
    ink +
    ";--l-muted:" +
    muted +
    ";--l-rule:" +
    rule
  );
}

const MONO =
  "var(--font-geist-mono),ui-monospace,SFMono-Regular,Menlo,monospace";
const SERIF = "var(--font-geist-serif),Georgia,'Times New Roman',serif";

export const SSR_LOADER_CSS = [
  "#__ssr_cover{" + loaderColors(PAPER, INK, MUTED, RULE) + "}",
  "@media(prefers-color-scheme:dark){#__ssr_cover{" +
    loaderColors(PAPER_DARK, INK_DARK, MUTED_DARK, RULE_DARK) +
    "}}",
  "html.dark #__ssr_cover{" +
    loaderColors(PAPER_DARK, INK_DARK, MUTED_DARK, RULE_DARK) +
    "}",
  "html.light #__ssr_cover{" + loaderColors(PAPER, INK, MUTED, RULE) + "}",
  "html[" + LOADER_PREVIEW_ATTR + "] #__ssr_cover{cursor:pointer}",
  ".ssr-v{display:none;flex-direction:column;align-items:center;gap:1.25rem}",
  "html[data-loader=grid] .ssr-v-grid,html[data-loader=contact] .ssr-v-contact,html[data-loader=mark] .ssr-v-mark,html[data-loader=bounce] .ssr-v-bounce,html:not([data-loader]) .ssr-v-mark{display:flex}",

  ".ssr-grid{position:relative;box-sizing:border-box;display:grid;grid-template-columns:repeat(3,1fr);gap:1px;width:min(9rem,40vw);aspect-ratio:1;background:var(--l-rule);border:1px solid var(--l-rule)}",
  ".ssr-grid i{background:var(--l-paper);animation:ssr-fill 2.7s var(--ease-in-out,ease) infinite;animation-delay:calc(var(--i)*120ms)}",
  ".ssr-c{position:absolute;width:.625rem;height:.625rem;border:0 solid var(--l-muted)}",
  ".ssr-c-tl{top:-.5rem;left:-.5rem;border-width:1px 0 0 1px}",
  ".ssr-c-tr{top:-.5rem;right:-.5rem;border-width:1px 1px 0 0}",
  ".ssr-c-bl{bottom:-.5rem;left:-.5rem;border-width:0 0 1px 1px}",
  ".ssr-c-br{bottom:-.5rem;right:-.5rem;border-width:0 1px 1px 0}",
  "@keyframes ssr-fill{0%{background-color:var(--l-paper)}12%,62%{background-color:var(--l-ink)}78%,100%{background-color:var(--l-paper)}}",

  ".ssr-contact{display:grid;grid-template-columns:repeat(3,3.5rem);gap:.5rem}",
  ".ssr-contact i{position:relative;display:block;aspect-ratio:3/2;border:1px solid var(--l-rule)}",
  ".ssr-contact i::after{content:'';position:absolute;inset:0;background:var(--l-ink);opacity:0;animation:ssr-develop 4.2s ease-in-out infinite;animation-delay:calc(var(--i)*480ms)}",
  "@keyframes ssr-develop{0%{opacity:0}30%,80%{opacity:.2}95%,100%{opacity:0}}",

  ".ssr-mark{display:grid;place-items:center;width:3.5rem;height:3.5rem;background:var(--l-ink);color:var(--l-paper);font-family:" +
    SERIF +
    ";font-weight:400;font-size:1.5rem;letter-spacing:-.05em;line-height:1;animation:ssr-pulse 1.4s var(--ease-in-out,ease) infinite}",
  "@keyframes ssr-pulse{0%,100%{transform:scale(.92);opacity:.5}50%{transform:scale(1);opacity:1}}",
  ".ssr-status{position:relative;width:16rem;max-width:80vw;height:1rem;margin:0;font:400 .75rem/1rem " +
    MONO +
    ";color:var(--l-muted);text-align:center}",
  ".ssr-status span{position:absolute;inset:0;opacity:0;animation:ssr-line 6s linear infinite;animation-delay:calc(var(--i)*2s)}",
  "@keyframes ssr-line{0%{opacity:0}4%,30%{opacity:1}34%,100%{opacity:0}}",

  ".ssr-bounce{--w:min(14rem,62vw);--h:min(8.5rem,36vw);--s:.75rem;position:relative;box-sizing:border-box;width:var(--w);height:var(--h);border:1px solid var(--l-rule)}",
  ".ssr-bx{position:absolute;top:0;left:0;animation:ssr-bx 2.9s linear infinite alternate}",
  ".ssr-by{width:var(--s);height:var(--s);background:var(--l-ink);animation:ssr-by 1.9s linear infinite alternate}",
  "@keyframes ssr-bx{to{transform:translateX(calc(var(--w) - var(--s) - 2px))}}",
  "@keyframes ssr-by{to{transform:translateY(calc(var(--h) - var(--s) - 2px))}}",

  "@media(prefers-reduced-motion:reduce){.ssr-mark,.ssr-grid i,.ssr-contact i::after,.ssr-status span,.ssr-bx,.ssr-by{animation:none}.ssr-grid i:nth-child(5){background:var(--l-ink)}.ssr-contact i::after{opacity:.2}.ssr-status span:first-child{opacity:1}.ssr-bx{transform:translateX(calc((var(--w) - var(--s) - 2px)/2))}.ssr-by{transform:translateY(calc((var(--h) - var(--s) - 2px)/2))}}",
].join("");
