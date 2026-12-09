// Kioskläge för väggplattor: döljer menyraden, håller skärmen vaken och visar en lugn skärmsläckare.
import { h, icon, domainOf } from "./util.js";
import { t, locale } from "./i18n.js";

export class Kiosk {
  constructor(panel) { this.panel = panel; this.last = Date.now(); this.on = false; }

  start(profile) {
    this.profile = profile;
    if (this.on) { this.update(); return; }
    this.on = true;
    this.saver = h("div", { class: "saver", "aria-hidden": "true" }, this.clock = h("div", { class: "sclock" }));
    this.reveal = h("button", { class: "btn kioskbtn", title: t("Meny"), "aria-label": t("Meny"), onclick: () => this.showHeader() }, icon("mdi:dots-vertical"));
    this.panel.shadowRoot.append(this.saver, this.reveal);
    this.wake = () => { this.last = Date.now(); this.sleeping(false); };
    for (const ev of ["pointerdown", "keydown", "touchstart", "wheel"]) this.panel.shadowRoot.addEventListener(ev, this.wake, true);
    this.saver.addEventListener("pointerdown", (e) => { e.stopPropagation(); this.wake(); });
    this.timer = setInterval(() => this.tick(), 2000);
    this.lock();
    this.vis = () => { if (!document.hidden) this.lock(); };
    document.addEventListener("visibilitychange", this.vis);
    this.update();
  }

  update() { this.panel.app.classList.add("kiosk"); }

  async lock() { try { this.sentinel = await navigator.wakeLock?.request("screen"); } catch (e) { /* stöds inte */ } }

  showHeader() {
    const app = this.panel.app;
    app.classList.toggle("showhead");
    clearTimeout(this.headTimer);
    if (app.classList.contains("showhead")) this.headTimer = setTimeout(() => app.classList.remove("showhead"), 15000);
    // Helskärm när man trycker på knappen första gången.
    if (!document.fullscreenElement) document.documentElement.requestFullscreen?.().catch(() => {});
  }

  tick() {
    const minutes = Number(this.profile?.idle) || 0;
    if (!minutes || this.panel.overlay) { this.last = Date.now(); return; }
    if (Date.now() - this.last > minutes * 60000) this.sleeping(true);
    if (this.saver.classList.contains("on")) this.draw();
  }

  sleeping(on) {
    if (!this.saver) return;
    this.saver.style.background = `rgba(0,0,0,${this.profile?.dim ?? 0.85})`;
    this.saver.classList.toggle("on", on);
    if (on) this.draw();
  }

  draw() {
    const now = new Date(), hass = this.panel.hass;
    const weather = Object.keys(hass.states).find((e) => domainOf(e) === "weather");
    const w = weather && hass.states[weather];
    this.clock.replaceChildren(
      h("div", { class: "stime" }, now.toLocaleTimeString(locale(), { hour: "2-digit", minute: "2-digit" })),
      h("div", { class: "sdate" }, now.toLocaleDateString(locale(), { weekday: "long", day: "numeric", month: "long" })),
      w?.attributes.temperature !== undefined ? h("div", { class: "sdate" }, `${w.attributes.temperature} ${w.attributes.temperature_unit || "°"}`) : "");
    // Flyttas lite varje minut så att inget bränns in.
    const m = now.getMinutes();
    this.clock.style.transform = `translate(${Math.sin(m) * 8}vw, ${Math.cos(m * 1.7) * 8}vh)`;
  }

  stop() {
    if (!this.on) return;
    this.on = false;
    clearInterval(this.timer); clearTimeout(this.headTimer);
    for (const ev of ["pointerdown", "keydown", "touchstart", "wheel"]) this.panel.shadowRoot.removeEventListener(ev, this.wake, true);
    document.removeEventListener("visibilitychange", this.vis);
    this.saver?.remove(); this.reveal?.remove();
    this.sentinel?.release?.().catch(() => {});
    this.panel.app.classList.remove("kiosk", "showhead");
  }
}
