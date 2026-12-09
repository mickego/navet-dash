// Sparar inställningar. Med bilder blir de större än ett meddelande får vara, så de delas upp.
import { uid } from "./util.js";

export async function saveConfig(hass, data, scope) {
  const extra = scope ? { scope } : {};
  const text = JSON.stringify(data);
  if (text.length < 1000000) return hass.callWS({ type: "navet_dash/save", config: data, ...extra });
  const ascii = text.replace(/[\u007f-￿]/g, (c) => "\\u" + c.charCodeAt(0).toString(16).padStart(4, "0"));
  const upload = uid(), total = Math.ceil(ascii.length / 700000);
  for (let index = 0; index < total; index++) {
    await hass.callWS({ type: "navet_dash/save_part", upload, index, total, data: ascii.slice(index * 700000, (index + 1) * 700000), ...extra });
  }
}
