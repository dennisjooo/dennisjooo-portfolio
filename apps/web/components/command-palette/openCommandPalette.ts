export const OPEN_COMMAND_PALETTE_EVENT = "openCommandPalette";

export function openCommandPalette() {
  document.dispatchEvent(new CustomEvent(OPEN_COMMAND_PALETTE_EVENT));
}
