"""Config flow: inga fält vid installation. Under Konfigurera väljer man vilka paneler som visas."""
import voluptuous as vol
from homeassistant.config_entries import ConfigEntry, ConfigFlow, OptionsFlow
from homeassistant.core import callback

from .const import DOMAIN


class NavetDashConfigFlow(ConfigFlow, domain=DOMAIN):
    VERSION = 1

    @staticmethod
    @callback
    def async_get_options_flow(config_entry: ConfigEntry) -> OptionsFlow:
        return NavetDashOptionsFlow()

    async def async_step_user(self, user_input=None):
        if self._async_current_entries():
            return self.async_abort(reason="single_instance_allowed")
        if user_input is not None:
            return self.async_create_entry(title="Navet Dash", data={})
        return self.async_show_form(step_id="user")


class NavetDashOptionsFlow(OptionsFlow):
    async def async_step_init(self, user_input=None):
        if user_input is not None:
            return self.async_create_entry(data=user_input)
        options = self.config_entry.options
        schema = vol.Schema({
            vol.Required("show_dash", default=options.get("show_dash", True)): bool,
            vol.Required("show_studio", default=options.get("show_studio", True)): bool,
        })
        return self.async_show_form(step_id="init", data_schema=schema)
