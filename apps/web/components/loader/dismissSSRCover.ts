export function dismissSSRCover() {
  document.documentElement.setAttribute("data-ssr-visited", "true");
  const cover = document.getElementById("__ssr_cover");
  if (!cover || cover.classList.contains("hidden")) return;
  cover.classList.add("hidden");
}
