"""Val-entiteter som låter automationer byta Navet-tema, för alla skärmar eller för en profil."""
from __future__ import annotations

from homeassistant.components.select import SelectEntity
from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers.entity_platform import AddEntitiesCallback
from homeassistant.helpers.restore_state import RestoreEntity
from homeassistant.util import slugify

from .const import AUTO_OPTION, DOMAIN


class ThemeSelect(RestoreEntity, SelectEntity):
    _attr_has_entity_name = False
    _attr_icon = "mdi:palette"
    _attr_should_poll = False

    def __init__(self, hass: HomeAssistant, profile: str | None) -> None:
        self.hass = hass
        self.profile = profile
        slug = slugify(profile) if profile else ""
        self._attr_unique_id = f"{DOMAIN}_theme_{slug}" if profile else f"{DOMAIN}_theme"
        self._attr_name = f"Navet Dash tema {profile}" if profile else "Navet Dash tema"
        self._attr_current_option = AUTO_OPTION
        self._attr_options = [AUTO_OPTION]
        self._attr_extra_state_attributes = {"profile": profile}

    def set_labels(self, labels: list[str]) -> None:
        self._attr_options = [AUTO_OPTION, *labels]
        if self._attr_current_option not in self._attr_options:
            self._attr_current_option = AUTO_OPTION
        if self.hass and self.entity_id:
            self.async_write_ha_state()

    async def async_added_to_hass(self) -> None:
        last = await self.async_get_last_state()
        if last and last.state in self._attr_options:
            self._attr_current_option = last.state
        self.hass.data[DOMAIN].setdefault("selects", {})[self.profile or ""] = self

    async def async_will_remove_from_hass(self) -> None:
        self.hass.data[DOMAIN].get("selects", {}).pop(self.profile or "", None)

    async def async_select_option(self, option: str) -> None:
        self._attr_current_option = option
        self.async_write_ha_state()


async def async_setup_entry(hass: HomeAssistant, entry: ConfigEntry, async_add_entities: AddEntitiesCallback) -> None:
    data = hass.data[DOMAIN]
    data["add_selects"] = async_add_entities
    saved = await data["themes_store"].async_load() or {}
    entities = [ThemeSelect(hass, None)] + [ThemeSelect(hass, p) for p in saved.get("profiles", [])]
    async_add_entities(entities)
    labels = [t["label"] for t in saved.get("themes", [])]
    for e in entities:
        e.set_labels(labels)


async def apply_sync(hass: HomeAssistant, themes: list[dict], profiles: list[str]) -> None:
    """Panelen skickar sina teman och profiler. Entiteter skapas och tas bort efter behov."""
    data = hass.data[DOMAIN]
    await data["themes_store"].async_save({"themes": themes, "profiles": profiles})
    selects = data.setdefault("selects", {})
    labels = [t["label"] for t in themes]
    wanted = {p for p in profiles if slugify(p)}
    new = [ThemeSelect(hass, p) for p in wanted if p not in selects]
    if new and data.get("add_selects"):
        data["add_selects"](new)
    registry = er.async_get(hass)
    for p, ent in list(selects.items()):
        if p and p not in wanted:
            if ent.entity_id:
                registry.async_remove(ent.entity_id)
    for ent in list(selects.values()) + new:
        ent.set_labels(labels)
