// Språk. Svenska texten är nyckel; ordningen i varje rad är: en, de, fi, nb, da, es.
import { STRINGS } from "./strings.js";

export const LANGUAGES = { sv: "Svenska", en: "English", de: "Deutsch", fi: "Suomi", nb: "Norsk", da: "Dansk", es: "Español" };
const COLUMNS = ["en", "de", "fi", "nb", "da", "es"];
const LOCALES = { sv: "sv-SE", en: "en-GB", de: "de-DE", fi: "fi-FI", nb: "nb-NO", da: "da-DK", es: "es-ES" };
let lang = "sv", haLang = "sv";

const normalize = (code) => {
  const c = String(code || "").toLowerCase().split("-")[0];
  if (c === "no" || c === "nn") return "nb";
  return LANGUAGES[c] ? c : "en";
};
export function setLang(choice, hassLanguage) {
  haLang = normalize(hassLanguage);
  lang = choice && choice !== "auto" ? normalize(choice) : haLang;
}
export const getLang = () => lang;
export const locale = () => LOCALES[lang];
export const differsFromHA = () => lang !== haLang;
export function t(key, params) {
  let out = (lang !== "sv" && STRINGS[key]?.[COLUMNS.indexOf(lang)]) || key;
  for (const [k, v] of Object.entries(params || {})) out = out.replace(`{${k}}`, () => v);
  return out;
}
