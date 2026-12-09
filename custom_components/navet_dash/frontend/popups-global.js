// Startar popup-motorn på varje sida i Home Assistant (laddas via frontend.add_extra_js_url).
import { PopupEngine } from "./popups.js";

if (!window.__navetPopups) {
  const engine = new PopupEngine(() => document.querySelector("home-assistant")?.hass);
  window.__navetPopups = engine;
  engine.start();
}
