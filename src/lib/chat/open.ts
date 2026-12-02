/** Any part of the site can open the assistant by dispatching this. */
export const OPEN_CHAT = "gatveon:open-chat";

export function openChat() {
  window.dispatchEvent(new Event(OPEN_CHAT));
}
