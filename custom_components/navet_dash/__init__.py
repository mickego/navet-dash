"""Navet Dash: dynamisk dashboard med teman och Gemini-stöd."""
from __future__ import annotations

import asyncio
import json
import logging
import re
from pathlib import Path
from urllib.parse import quote

from datetime import datetime, timedelta

import aiohttp
import voluptuous as vol

from homeassistant.components import frontend, panel_custom, websocket_api
from homeassistant.components.http import StaticPathConfig
from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers.aiohttp_client import async_get_clientsession
from homeassistant.helpers.event import async_track_time_interval
from homeassistant.helpers.storage import Store
from homeassistant.util import slugify

from .const import AUTO_OPTION, DEFAULT_MODEL, DOMAIN, GEMINI_BASE, PANEL_URL, STATIC_URL, STUDIO_URL, VERSION

_LOGGER = logging.getLogger(__name__)


async def async_setup_entry(hass: HomeAssistant, entry: ConfigEntry) -> bool:
    data = hass.data.setdefault(DOMAIN, {})
    data["config_store"] = Store(hass, 1, f"{DOMAIN}.config")
    data["studio_store"] = Store(hass, 1, f"{DOMAIN}.studio")
    data["history_store"] = Store(hass, 1, f"{DOMAIN}.history")
    data["themes_store"] = Store(hass, 1, f"{DOMAIN}.themes")
    data["popups_store"] = Store(hass, 1, f"{DOMAIN}.popups")
    # Nyckeln sparas separat och skickas aldrig tillbaka till webbläsaren.
    data["secret_store"] = Store(hass, 1, f"{DOMAIN}.secret", private=True)

    if not data.get("registered"):
        await hass.http.async_register_static_paths(
            [StaticPathConfig(STATIC_URL, str(Path(__file__).parent / "frontend"), False)]
        )
        for command in (ws_get, ws_save, ws_save_part, ws_set_key, ws_models, ws_generate, ws_image, ws_export_theme, ws_remove_theme, ws_theme_info, ws_history_list, ws_history_add, ws_history_restore, ws_history_delete, ws_sync_themes, ws_popups_get, ws_popups_save):
            websocket_api.async_register_command(hass, command)
        async def _handle_set_theme(call):
            await _set_theme(hass, call)

        hass.services.async_register(DOMAIN, "set_theme", _handle_set_theme, schema=SET_THEME_SCHEMA)

        async def _handle_dashboard_theme(call):
            await _set_dashboard_theme(hass, call)

        hass.services.async_register(DOMAIN, "set_dashboard_theme", _handle_dashboard_theme, schema=SET_DASHBOARD_THEME_SCHEMA)
        async def _handle_show_popup(call):
            await _popup_service(hass, call, "show")

        async def _handle_hide_popups(call):
            await _popup_service(hass, call, "hide")

        async def _handle_popup_enabled(call):
            await _popup_service(hass, call, "enable")

        hass.services.async_register(DOMAIN, "show_popup", _handle_show_popup, schema=SHOW_POPUP_SCHEMA)
        hass.services.async_register(DOMAIN, "hide_popups", _handle_hide_popups, schema=vol.Schema({}))
        hass.services.async_register(DOMAIN, "set_popup_enabled", _handle_popup_enabled, schema=SET_POPUP_SCHEMA)
        data["registered"] = True
    # Popup-motorn laddas på alla Home Assistants sidor (även andra dashboards).
    if not data.get("popups_js"):
        frontend.add_extra_js_url(hass, f"{STATIC_URL}/popups-global.js")
        data["popups_js"] = True
    await hass.config_entries.async_forward_entry_setups(entry, ["select"])

    # Båda panelerna delar kod. Man kan stänga av någon av dem under Konfigurera.
    shown = []
    if entry.options.get("show_dash", True):
        await panel_custom.async_register_panel(
            hass,
            frontend_url_path=PANEL_URL,
            webcomponent_name="navet-dash-panel",
            sidebar_title="Navet Dash",
            sidebar_icon="mdi:view-dashboard-variant",
            module_url=f"{STATIC_URL}/navet-dash.js",
            embed_iframe=False,
            require_admin=False,
        )
        shown.append(PANEL_URL)
    if entry.options.get("show_studio", True):
        await panel_custom.async_register_panel(
            hass,
            frontend_url_path=STUDIO_URL,
            webcomponent_name="navet-studio-panel",
            sidebar_title="Navet Studio",
            sidebar_icon="mdi:flask",
            module_url=f"{STATIC_URL}/navet-studio.js",
            embed_iframe=False,
            require_admin=True,
        )
        shown.append(STUDIO_URL)
    data["panels"] = shown
    # Dagliga säkerhetskopior i /config/navet_dash_backups (de 14 senaste sparas).
    entry.async_on_unload(async_track_time_interval(hass, lambda now: hass.async_create_task(_backup(hass)), timedelta(hours=24)))
    hass.async_create_task(_backup(hass))
    entry.async_on_unload(entry.add_update_listener(_options_changed))
    return True


async def _options_changed(hass: HomeAssistant, entry: ConfigEntry) -> None:
    await hass.config_entries.async_reload(entry.entry_id)


async def async_unload_entry(hass: HomeAssistant, entry: ConfigEntry) -> bool:
    if hass.data[DOMAIN].pop("popups_js", False):
        frontend.remove_extra_js_url(hass, f"{STATIC_URL}/popups-global.js")
    for url in hass.data[DOMAIN].pop("panels", []):
        frontend.async_remove_panel(hass, url)
    return await hass.config_entries.async_unload_platforms(entry, ["select"])


SET_THEME_SCHEMA = vol.Schema({vol.Required("theme"): str, vol.Optional("profile"): str})


async def _set_theme(hass: HomeAssistant, call) -> None:
    """navet_dash.set_theme: välj ett sparat tema (namn eller id) eller auto, för alla skärmar eller en profil."""
    selects = hass.data[DOMAIN].get("selects", {})
    profile = call.data.get("profile") or ""
    entity = selects.get(profile)
    if entity is None:
        for key, ent in selects.items():
            if key and slugify(key) == slugify(profile):
                entity = ent
    if entity is None:
        raise vol.Invalid(f"Okänd profil: {profile}" if profile else "Navet Dash är inte klar än. Öppna panelen en gång.")
    wanted = call.data["theme"].strip().lower()
    saved = await hass.data[DOMAIN]["themes_store"].async_load() or {}
    option = None
    if wanted in (AUTO_OPTION, "-", ""):
        option = AUTO_OPTION
    for t in saved.get("themes", []):
        if wanted in (t["id"].lower(), t["label"].lower()):
            option = t["label"]
    if option is None or option not in entity.options:
        raise vol.Invalid(f"Okänt tema: {call.data['theme']}. Öppna panelen en gång så att listan synkas.")
    await entity.async_select_option(option)


SET_DASHBOARD_THEME_SCHEMA = vol.Schema({vol.Required("theme"): str, vol.Optional("dashboard"): str})


async def _set_dashboard_theme(hass: HomeAssistant, call) -> None:
    """navet_dash.set_dashboard_theme: sätter ett Navet-tema på alla vyer i en vanlig Home Assistant-dashboard.

    Temat exporteras till Home Assistants teman vid behov. theme = none tar bort temat från dashboarden.
    """
    from homeassistant.components.lovelace.const import LOVELACE_DATA
    from homeassistant.exceptions import HomeAssistantError

    url = (call.data.get("dashboard") or "lovelace").strip()
    boards = hass.data[LOVELACE_DATA].dashboards
    board = boards.get(None if url == "lovelace" else url)
    if board is None:
        known = ", ".join(sorted(str(k) if k else "lovelace" for k in boards))
        raise HomeAssistantError(f"Okänd dashboard: {url}. Finns: {known}")
    wanted = call.data["theme"].strip().lower()
    name = None
    if wanted not in ("none", "-", ""):
        saved = await hass.data[DOMAIN]["themes_store"].async_load() or {}
        item = next((x for x in saved.get("themes", []) if wanted in (x["id"].lower(), x["label"].lower())), None)
        if item is None or not item.get("vars"):
            raise HomeAssistantError(f"Okänt tema: {call.data['theme']}. Öppna Navet Dash som administratör en gång så att teman synkas.")
        path, kind = await hass.async_add_executor_job(_theme_file, hass, item["id"])
        if kind in ("single", "other"):
            raise HomeAssistantError("Din configuration.yaml läser teman från en enda fil. Byt till !include_dir_merge_named themes.")
        name = path.stem if kind == "named" else item["ha_name"]
        await hass.async_add_executor_job(_write_theme, path, name, item["vars"], kind, item.get("mode"))
        await hass.services.async_call("frontend", "reload_themes", {}, blocking=True)
    try:
        config = await board.async_load(False)
        views = []
        for view in config.get("views", []):
            nxt = dict(view)
            if name:
                nxt["theme"] = name
            else:
                nxt.pop("theme", None)
            views.append(nxt)
        if not views:
            raise ValueError("Dashboarden har inga vyer att sätta tema på.")
        await board.async_save({**config, "views": views})
    except Exception as err:  # noqa: BLE001 - ConfigNotFound, YAML-läge m.m.
        raise HomeAssistantError(f"Kunde inte ändra dashboarden {url}: {err or type(err).__name__}. Den måste vara en sparad dashboard som du redigerat, inte automatisk eller YAML.") from err


@websocket_api.websocket_command(
    {
        vol.Required("type"): "navet_dash/sync_themes",
        vol.Required("themes"): [{
            vol.Required("id"): str,
            vol.Required("label"): vol.All(str, vol.Length(min=1, max=80)),
            vol.Optional("ha_name"): vol.All(str, vol.Length(min=1, max=60)),
            vol.Optional("mode"): vol.In(["light", "dark"]),
            vol.Optional("vars"): {vol.Match(r"^[a-z0-9_-]{1,60}$"): vol.All(str, vol.Length(max=100000))},
        }],
        vol.Required("profiles"): [vol.All(str, vol.Length(min=1, max=40))],
    }
)
@websocket_api.require_admin
@websocket_api.async_response
async def ws_sync_themes(hass, connection, msg):
    from .select import apply_sync

    await apply_sync(hass, msg["themes"][:300], msg["profiles"][:30])
    connection.send_result(msg["id"], {"ok": True})


async def _secret(hass: HomeAssistant) -> dict:
    return await hass.data[DOMAIN]["secret_store"].async_load() or {}


def _store(hass, msg):
    # Studio sparar sina labb separat så att den vanliga dashboarden aldrig påverkas.
    return hass.data[DOMAIN]["studio_store"if msg.get("scope") == "studio" else "config_store"]


@websocket_api.websocket_command({vol.Required("type"): "navet_dash/get", vol.Optional("scope"): "studio"})
@websocket_api.async_response
async def ws_get(hass, connection, msg):
    secret = await _secret(hass)
    connection.send_result(
        msg["id"],
        {
            "config": await _store(hass, msg).async_load(),
            "has_key": bool(secret.get("api_key")),
            "model": secret.get("model") or DEFAULT_MODEL,
            "models": secret.get("models") or [],
        },
    )


@websocket_api.websocket_command(
    {vol.Required("type"): "navet_dash/save", vol.Required("config"): dict, vol.Optional("scope"): "studio"}
)
@websocket_api.require_admin
@websocket_api.async_response
async def ws_save(hass, connection, msg):
    await _store(hass, msg).async_save(msg["config"])
    await _snapshot(hass, msg.get("scope") or "main", "Auto", only_if_old=True)
    connection.send_result(msg["id"])


@websocket_api.websocket_command(
    {
        vol.Required("type"): "navet_dash/save_part",
        vol.Required("upload"): vol.All(str, vol.Length(max=40)),
        vol.Required("index"): vol.All(int, vol.Range(min=0, max=59)),
        vol.Required("total"): vol.All(int, vol.Range(min=1, max=60)),
        vol.Required("data"): vol.All(str, vol.Length(max=700000)),
        vol.Optional("scope"): "studio",
    }
)
@websocket_api.require_admin
@websocket_api.async_response
async def ws_save_part(hass, connection, msg):
    # Stora inställningar (med bilder) kommer i delar och sparas när alla finns.
    uploads = hass.data[DOMAIN].setdefault("uploads", {})
    if msg["index"] == 0:
        uploads.clear()
        uploads[msg["upload"]] = []
    parts = uploads.get(msg["upload"])
    if parts is None or len(parts) != msg["index"]:
        connection.send_error(msg["id"], "upload_failed", "Sparningen avbröts. Försök igen.")
        return
    parts.append(msg["data"])
    if len(parts) == msg["total"]:
        uploads.pop(msg["upload"])
        try:
            config = json.loads("".join(parts))
        except ValueError:
            config = None
        if not isinstance(config, dict):
            connection.send_error(msg["id"], "upload_failed", "Sparningen avbröts. Försök igen.")
            return
        await _store(hass, msg).async_save(config)
        await _snapshot(hass, msg.get("scope") or "main", "Auto", only_if_old=True)
    connection.send_result(msg["id"])


@websocket_api.websocket_command(
    {
        vol.Required("type"): "navet_dash/set_key",
        vol.Optional("api_key"): str,
        vol.Optional("model"): str,
    }
)
@websocket_api.require_admin
@websocket_api.async_response
async def ws_set_key(hass, connection, msg):
    secret = await _secret(hass)
    if "api_key" in msg:
        # En annan nyckel kan ge en annan modellista.
        if msg["api_key"].strip() != secret.get("api_key"):
            secret.pop("models", None)
        secret["api_key"] = msg["api_key"].strip()
    if "model" in msg:
        secret["model"] = msg["model"].strip()
    await hass.data[DOMAIN]["secret_store"].async_save(secret)
    connection.send_result(msg["id"], {"has_key": bool(secret.get("api_key"))})


async def _gemini(hass, method: str, path: str, key: str, payload=None) -> dict:
    session = async_get_clientsession(hass)
    last = "Tomt svar från Gemini."
    # Tomma svar och 5xx beror oftast på tillfällig överbelastning: försök igen en gång.
    for attempt in range(2):
        try:
            async with session.request(
                method,
                f"{GEMINI_BASE}/{path}",
                headers={"x-goog-api-key": key},
                json=payload,
                timeout=aiohttp.ClientTimeout(total=180),
            ) as response:
                text = await response.text()
                status, reason = response.status, response.reason
        except (aiohttp.ClientError, asyncio.TimeoutError) as err:
            last = str(err) or "Tidsgränsen nåddes."
            if attempt == 0:
                await asyncio.sleep(2)
                continue
            raise ValueError(last) from err
        try:
            body = json.loads(text) if text.strip() else None
        except ValueError:
            body = None
        if status >= 500 or body is None:
            last = f"Gemini {status}: " + (
                ((body or {}).get("error", {}).get("message")) if isinstance(body, dict) else (text.strip()[:200] or reason or "tomt svar")
            )
            if attempt == 0:
                await asyncio.sleep(2)
                continue
            raise ValueError(last)
        if status >= 400:
            message = (body or {}).get("error", {}).get("message", reason)
            raise ValueError(f"Gemini {status}: {message}")
        return body
    raise ValueError(last)


@websocket_api.websocket_command({vol.Required("type"): "navet_dash/models"})
@websocket_api.require_admin
@websocket_api.async_response
async def ws_models(hass, connection, msg):
    key = (await _secret(hass)).get("api_key")
    if not key:
        connection.send_error(msg["id"], "no_key", "Ingen API-nyckel sparad.")
        return
    items, token = [], ""
    try:
        while True:
            page = f"&pageToken={quote(token, safe='')}" if token else ""
            body = await _gemini(hass, "GET", f"models?pageSize=1000{page}", key)
            items += body.get("models", [])
            token = body.get("nextPageToken")
            if not token:
                break
    except (aiohttp.ClientError, asyncio.TimeoutError, ValueError) as err:
        connection.send_error(msg["id"], "gemini_error", str(err) or "Tidsgränsen nåddes.")
        return
    names = sorted(
        {
            item["name"].removeprefix("models/")
            for item in items
            if "generateContent" in item.get("supportedGenerationMethods", [])
            and "gemini" in item["name"]
        },
        reverse=True,
    )
    secret = await _secret(hass)
    secret["models"] = names
    await hass.data[DOMAIN]["secret_store"].async_save(secret)
    connection.send_result(msg["id"], {"models": names})


@websocket_api.websocket_command(
    {
        vol.Required("type"): "navet_dash/generate",
        vol.Required("system"): str,
        vol.Required("prompt"): str,
    }
)
@websocket_api.require_admin
@websocket_api.async_response
async def ws_generate(hass, connection, msg):
    secret = await _secret(hass)
    key = secret.get("api_key")
    if not key:
        connection.send_error(msg["id"], "no_key", "Ingen API-nyckel sparad.")
        return
    model = secret.get("model") or DEFAULT_MODEL
    # Texterna skickas oförändrade, så som användaren godkänt dem i panelen.
    payload = {
        "contents": [{"role": "user", "parts": [{"text": msg["prompt"]}]}],
        "generationConfig": {"responseMimeType": "application/json"},
    }
    if msg["system"].strip():
        payload["systemInstruction"] = {"parts": [{"text": msg["system"]}]}
    try:
        body = await _gemini(hass, "POST", f"models/{model}:generateContent", key, payload)
        parts = body["candidates"][0]["content"]["parts"]
        text = "".join(p.get("text", "") for p in parts if not p.get("thought"))
        json.loads(text)
    except (aiohttp.ClientError, asyncio.TimeoutError) as err:
        connection.send_error(msg["id"], "gemini_error", str(err) or "Tidsgränsen nåddes.")
    except (KeyError, IndexError, TypeError):
        connection.send_error(msg["id"], "gemini_error", "Gemini gav inget användbart svar.")
    except ValueError as err:
        _LOGGER.debug("Gemini-fel: %s", err)
        connection.send_error(msg["id"], "gemini_error", str(err))
    else:
        connection.send_result(msg["id"], {"text": text})


@websocket_api.websocket_command(
    {
        vol.Required("type"): "navet_dash/image",
        vol.Required("model"): vol.Match(r"^[a-z0-9.-]{1,80}$"),
        vol.Required("prompt"): vol.All(str, vol.Length(min=1, max=4000)),
        vol.Required("aspect"): vol.In(["16:9", "9:16", "4:3", "1:1"]),
        vol.Optional("size"): vol.In(["1K", "2K"]),
    }
)
@websocket_api.require_admin
@websocket_api.async_response
async def ws_image(hass, connection, msg):
    key = (await _secret(hass)).get("api_key")
    if not key:
        connection.send_error(msg["id"], "no_key", "Ingen API-nyckel sparad.")
        return
    image = {"aspectRatio": msg["aspect"]}
    if "size" in msg:
        image["imageSize"] = msg["size"]
    payload = {
        "contents": [{"parts": [{"text": msg["prompt"]}]}],
        "generationConfig": {"responseModalities": ["TEXT", "IMAGE"], "imageConfig": image},
    }
    try:
        # v1beta tar värden som "16:9" och "1K". v1 kräver i stället enum-namn.
        body = await _gemini(hass, "POST", f"models/{msg['model']}:generateContent", key, payload)
        parts = body["candidates"][0]["content"]["parts"]
        # Sista bilden som inte är ett utkast från modellens resonemang.
        data = [p["inlineData"] for p in parts if "inlineData" in p and not p.get("thought")][-1]
        result = {"mime": data["mimeType"], "data": data["data"]}
    except (aiohttp.ClientError, asyncio.TimeoutError) as err:
        connection.send_error(msg["id"], "gemini_error", str(err) or "Tidsgränsen nåddes.")
    except (KeyError, IndexError, TypeError):
        connection.send_error(msg["id"], "gemini_error", "Gemini gav ingen bild.")
    except ValueError as err:
        connection.send_error(msg["id"], "gemini_error", str(err))
    else:
        connection.send_result(msg["id"], result)


_INCLUDE = re.compile(r"^[ \t]*themes:[ \t]*!include(?P<kind>_dir_merge_named|_dir_named|_dir_merge_list|_dir_list)?[ \t]+(?P<path>[^\s#]+)", re.M)
_FRONTEND_FILE = re.compile(r"^[ \t]*frontend:[ \t]*!include[ \t]+(?P<path>[^\s#]+)", re.M)


def _themes_setup(hass: HomeAssistant) -> tuple[str, Path, str]:
    """Läser configuration.yaml och hittar vilken mapp och inkluderingstyp som används för teman.

    Ger (typ, mapp, källa). Typ är "merge" (include_dir_merge_named), "named" (include_dir_named),
    "single" (en enda fil), "other" eller "none" om raden inte hittas (då används mappen themes).
    """
    default = Path(hass.config.path("themes"))
    texts = []
    try:
        main = Path(hass.config.path("configuration.yaml"))
        text = main.read_text(encoding="utf-8")
        texts.append(("configuration.yaml", text))
        m = _FRONTEND_FILE.search(text)
        if m:
            texts.append((m["path"], Path(hass.config.path(m["path"])).read_text(encoding="utf-8")))
    except OSError:
        pass
    for source, text in texts:
        m = _INCLUDE.search(text)
        if not m:
            continue
        path = Path(hass.config.path(m["path"].strip("'\"")))
        kind = {"_dir_merge_named": "merge", "_dir_named": "named", None: "single"}.get(m["kind"], "other")
        return kind, path, source
    return "none", default, ""


MAX_VERSIONS = 20
MAX_VERSION_CHARS = 12_000_000
AUTO_EVERY = 1800  # sekunder mellan automatiska versioner


async def _snapshot(hass: HomeAssistant, scope: str, label: str, only_if_old: bool = False) -> bool:
    """Sparar en kopia av det som sparats senast. Ingen data behöver skickas från webbläsaren."""
    store = hass.data[DOMAIN]["studio_store" if scope == "studio" else "config_store"]
    config = await store.async_load()
    if not isinstance(config, dict):
        return False
    history_store = hass.data[DOMAIN]["history_store"]
    history = await history_store.async_load() or {}
    items = history.get(scope, [])
    now = datetime.now().timestamp()
    if only_if_old and items and now - items[-1]["ts"] < AUTO_EVERY:
        return False
    text = json.dumps(config, ensure_ascii=False)
    if items and items[-1]["data"] == text:
        return False
    items.append({"id": f"{int(now * 1000)}", "ts": now, "label": label[:60], "size": len(text), "data": text})
    while len(items) > MAX_VERSIONS or sum(len(i["data"]) for i in items) > MAX_VERSION_CHARS:
        if len(items) <= 1:
            break
        items.pop(0)
    history[scope] = items
    await history_store.async_save(history)
    return True


@websocket_api.websocket_command({vol.Required("type"): "navet_dash/history_list", vol.Optional("scope"): "studio"})
@websocket_api.require_admin
@websocket_api.async_response
async def ws_history_list(hass, connection, msg):
    history = await hass.data[DOMAIN]["history_store"].async_load() or {}
    items = history.get(msg.get("scope") or "main", [])
    connection.send_result(msg["id"], {"versions": [{k: i[k] for k in ("id", "ts", "label", "size")} for i in reversed(items)]})


@websocket_api.websocket_command(
    {vol.Required("type"): "navet_dash/history_add", vol.Required("label"): vol.All(str, vol.Length(min=1, max=60)), vol.Optional("scope"): "studio"}
)
@websocket_api.require_admin
@websocket_api.async_response
async def ws_history_add(hass, connection, msg):
    connection.send_result(msg["id"], {"saved": await _snapshot(hass, msg.get("scope") or "main", msg["label"])})


@websocket_api.websocket_command(
    {vol.Required("type"): "navet_dash/history_restore", vol.Required("version"): str, vol.Optional("scope"): "studio"}
)
@websocket_api.require_admin
@websocket_api.async_response
async def ws_history_restore(hass, connection, msg):
    scope = msg.get("scope") or "main"
    history = await hass.data[DOMAIN]["history_store"].async_load() or {}
    item = next((i for i in history.get(scope, []) if i["id"] == msg["version"]), None)
    if item is None:
        connection.send_error(msg["id"], "not_found", "Versionen finns inte längre.")
        return
    # Spara det nuvarande först, så att även en återställning kan ångras.
    await _snapshot(hass, scope, "Före återställning")
    await hass.data[DOMAIN]["studio_store" if scope == "studio" else "config_store"].async_save(json.loads(item["data"]))
    connection.send_result(msg["id"])


@websocket_api.websocket_command(
    {vol.Required("type"): "navet_dash/history_delete", vol.Required("version"): str, vol.Optional("scope"): "studio"}
)
@websocket_api.require_admin
@websocket_api.async_response
async def ws_history_delete(hass, connection, msg):
    scope = msg.get("scope") or "main"
    store = hass.data[DOMAIN]["history_store"]
    history = await store.async_load() or {}
    history[scope] = [i for i in history.get(scope, []) if i["id"] != msg["version"]]
    await store.async_save(history)
    connection.send_result(msg["id"])


def _write_backup(folder: Path, name: str, payload: dict) -> None:
    folder.mkdir(parents=True, exist_ok=True)
    (folder / name).write_text(json.dumps(payload, ensure_ascii=False), encoding="utf-8")
    for old in sorted(folder.glob("navet-dash-*.json"))[:-14]:
        old.unlink(missing_ok=True)


async def _backup(hass: HomeAssistant) -> None:
    data = hass.data.get(DOMAIN)
    if not data or "config_store" not in data:
        return
    name = f"navet-dash-{datetime.now():%Y-%m-%d}.json"
    folder = Path(hass.config.path("navet_dash_backups"))
    if await hass.async_add_executor_job((folder / name).is_file):
        return
    payload = {"main": await data["config_store"].async_load(), "studio": await data["studio_store"].async_load()}
    if payload["main"] or payload["studio"]:
        await hass.async_add_executor_job(_write_backup, folder, name, payload)


def _theme_file(hass: HomeAssistant, theme_id: str) -> tuple[Path, str]:
    # Endast egna filer med fast prefix, aldrig sökvägar från webbläsaren.
    slug = re.sub(r"[^a-z0-9_-]", "", theme_id.lower())[:40] or "tema"
    kind, folder, _source = _themes_setup(hass)
    return folder / f"navet_dash_{slug}.yaml", kind


def _write_theme(path: Path, name: str, variables: dict, kind: str, mode: str | None = None) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    # JSON är giltig YAML och gör att inga värden kan tolkas som något annat.
    # include_dir_named använder filnamnet som temanamn och filen innehåller bara variablerna.
    # Med mode skrivs variablerna under modes: så att Home Assistant vet om temat är mörkt eller ljust.
    body = {"modes": {mode: variables}} if mode else variables
    data = body if kind == "named" else {name: body}
    path.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")


@websocket_api.websocket_command(
    {
        vol.Required("type"): "navet_dash/export_theme",
        vol.Required("theme_id"): str,
        vol.Required("name"): vol.All(str, vol.Length(min=1, max=60)),
        vol.Required("variables"): {
            vol.Match(r"^[a-z0-9_-]{1,60}$"): vol.All(str, vol.Length(max=1500000))
        },
        vol.Optional("mode"): vol.In(["light", "dark"]),
    }
)
@websocket_api.require_admin
@websocket_api.async_response
async def ws_export_theme(hass, connection, msg):
    path, kind = await hass.async_add_executor_job(_theme_file, hass, msg["theme_id"])
    if kind in ("single", "other"):
        connection.send_error(
            msg["id"], "unsupported_include",
            "Din configuration.yaml läser teman från en enda fil. Byt till !include_dir_merge_named themes för export.",
        )
        return
    # Med include_dir_named blir filnamnet temats namn.
    name = path.stem if kind == "named" else msg["name"]
    try:
        await hass.async_add_executor_job(_write_theme, path, name, msg["variables"], kind, msg.get("mode"))
    except OSError as err:
        connection.send_error(msg["id"], "write_failed", str(err))
        return
    connection.send_result(msg["id"], {"file": path.name, "name": name, "dir": str(path.parent), "kind": kind})


def _theme_report(hass: HomeAssistant, theme_id: str) -> dict:
    from homeassistant.util.yaml import load_yaml

    kind, folder, source = _themes_setup(hass)
    path, _ = _theme_file(hass, theme_id)
    broken = []
    files = []
    if folder.is_dir():
        for item in sorted(folder.glob("*.y*ml")):
            files.append(item.name)
            try:
                load_yaml(str(item))
            except Exception as err:  # noqa: BLE001 - visas för användaren
                broken.append(f"{item.name}: {str(err)[:160]}")
    return {
        "kind": kind, "dir": str(folder), "source": source, "dir_exists": folder.is_dir(),
        "file": path.name, "file_exists": path.is_file(), "files": len(files), "broken": broken,
    }


@websocket_api.websocket_command({vol.Required("type"): "navet_dash/theme_info", vol.Required("theme_id"): str})
@websocket_api.require_admin
@websocket_api.async_response
async def ws_theme_info(hass, connection, msg):
    connection.send_result(msg["id"], await hass.async_add_executor_job(_theme_report, hass, msg["theme_id"]))


@websocket_api.websocket_command(
    {vol.Required("type"): "navet_dash/remove_theme", vol.Required("theme_id"): str}
)
@websocket_api.require_admin
@websocket_api.async_response
async def ws_remove_theme(hass, connection, msg):
    path, _kind = await hass.async_add_executor_job(_theme_file, hass, msg["theme_id"])

    def _remove() -> bool:
        if not path.is_file():
            return False
        path.unlink()
        return True

    connection.send_result(msg["id"], {"removed": await hass.async_add_executor_job(_remove)})



# ---- Popups: figurer, popup-rutor och dekorer över Home Assistants sidor ----

POPUP_EVENT = f"{DOMAIN}_popup"
POPUP_UPDATED = f"{DOMAIN}_popups_updated"
SHOW_POPUP_SCHEMA = vol.Schema(
    {
        vol.Optional("item"): vol.All(str, vol.Length(max=80)),
        vol.Optional("message"): vol.All(str, vol.Length(max=300)),
        vol.Optional("emoji"): vol.All(str, vol.Length(max=8)),
        vol.Optional("duration"): vol.All(vol.Coerce(int), vol.Range(min=1, max=3600)),
        vol.Optional("speak"): bool,
        vol.Optional("edge"): vol.In(["left", "right", "top", "bottom", "any"]),
    }
)
SET_POPUP_SCHEMA = vol.Schema({vol.Required("item"): vol.All(str, vol.Length(max=80)), vol.Required("enabled"): bool})


def _popup_find(config: dict, wanted: str) -> dict | None:
    wanted = wanted.strip().lower()
    for item in config.get("items", []):
        if wanted in (str(item.get("id", "")).lower(), str(item.get("name", "")).lower()):
            return item
    return None


async def _popup_service(hass: HomeAssistant, call, action: str) -> None:
    store = hass.data[DOMAIN]["popups_store"]
    config = await store.async_load() or {"items": []}
    name = call.data.get("item")
    if action == "hide":
        hass.bus.async_fire(POPUP_EVENT, {"action": "hide"})
        return
    item = _popup_find(config, name) if name else None
    if name and item is None:
        known = ", ".join(sorted(str(i.get("name")) for i in config.get("items", []))) or "inga"
        raise vol.Invalid(f"Okänt popup-objekt: {name}. Finns: {known}")
    if action == "enable":
        item["on"] = call.data["enabled"]
        await store.async_save(config)
        hass.bus.async_fire(POPUP_UPDATED, {})
        return
    payload = {"action": "show", "item": item.get("id") if item else None, "message": call.data.get("message"), "duration": call.data.get("duration"), "speak": call.data.get("speak")}
    if item is None:
        payload["adhoc"] = {"emoji": call.data.get("emoji") or "🔔", "edge": call.data.get("edge") or "any"}
    hass.bus.async_fire(POPUP_EVENT, payload)


@websocket_api.websocket_command({vol.Required("type"): "navet_dash/popups_get"})
@websocket_api.async_response
async def ws_popups_get(hass, connection, msg):
    connection.send_result(msg["id"], await hass.data[DOMAIN]["popups_store"].async_load() or {"items": []})


@websocket_api.websocket_command({vol.Required("type"): "navet_dash/popups_save", vol.Required("config"): dict})
@websocket_api.require_admin
@websocket_api.async_response
async def ws_popups_save(hass, connection, msg):
    config = msg["config"]
    items = config.get("items")
    if not isinstance(items, list) or len(items) > 60:
        connection.send_error(msg["id"], "invalid_format", "Högst 60 objekt.")
        return
    await hass.data[DOMAIN]["popups_store"].async_save(config)
    hass.bus.async_fire(POPUP_UPDATED, {})
    connection.send_result(msg["id"])
