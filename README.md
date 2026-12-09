# Navet Dash

Dynamisk, temabaserad dashboard för Home Assistant. Testad mot Home Assistant 2026.12.0 med demodata.

## Installera
1. Kopiera mappen `custom_components/navet_dash` till `/config/custom_components/` (t.ex. via Samba share eller filredigeraren).
2. Starta om Home Assistant.
3. Inställningar → Enheter och tjänster → Lägg till integration → **Navet Dash**.
4. Öppna **Navet Dash** i sidomenyn.

**Via HACS (rekommenderas):** HACS → Anpassade arkiv → klistra in adressen till det här repot, kategori *Integration* → Ladda ner → starta om Home Assistant. Uppdateringar visas i HACS när en ny release publiceras.

## Språk
Kugghjulet → **Språk**: Automatiskt (följer användarens HA-språk), Svenska, English, Deutsch, Suomi, Norsk, Dansk, Español.
Ett fast val gäller alla användare. Namn på dina entiteter, areor och egna vyer, HA:s detaljrutor och inbäddade HA-kort översätts inte av panelen.

## Uppdatera
Ersätt mappen `custom_components/navet_dash`, starta om Home Assistant och ladda om webbläsaren (Ctrl+F5). Layout och nyckel finns kvar.

## Gemini
Kugghjulet → Gemini AI → klistra in nyckeln → **Spara och hämta modeller**. Standardmodell: `gemini-3.8-flash`.

Alla Gemini-modeller som Google listar för din nyckel sparas och väljs i rullistan **Modell** (finns även i granskningsdialogen). Att en modell listas betyder inte att din kvot räcker till den: kostnadsfri nivå eller betald styrs av nyckelns Google-projekt, och vissa modeller kräver betalning.
Sedan: palettknappen → beskriv temat → **Skapa med Gemini**. Temat visas direkt; skriv ändringar i fältet längst ned och spara när du är nöjd.
Nyckeln sparas på din HA-server (`.storage/navet_dash.secret`, okrypterad) och skickas aldrig tillbaka till webbläsaren.
API-anrop kan kosta pengar enligt Googles prislista.

## Vad skickas till Gemini?
**Granska och skicka** (och **Ändra** i förhandsvisningen) öppnar en dialog där både instruktionen och önskemålet/temadatan kan redigeras. Inget skickas förrän du trycker **Skicka till Gemini**, och texterna går iväg oförändrade tillsammans med API-nyckeln. **Visa hela anropet** visar adress och innehåll. Din egen instruktion kan sparas.

## Avancerat tema
Palettknappen → **Justera nuvarande**: färger, typsnitt, storlekar, kort- och knappformer, reglage, hovring, tryck, animationer, 20 effekter och egen CSS.

## Exportera till Home Assistant
Palettknappen → **Exportera till Home Assistant**. Kräver i `configuration.yaml`:

```yaml
frontend:
  themes: !include_dir_merge_named themes
```
Har du redan en `frontend:`-sektion, lägg `themes:` i den. Temat sparas som `themes/navet_dash_*.yaml`.
Dashboard-export sätter temat på alla vyer och ersätter vyernas tidigare temaval. Automatiskt genererade dashboards måste tas över först.
Effekter, animationer och formen på knappar följer inte med. Typsnitt hämtas inte av HA utanför Navet Dash.

## Använda
- **Vyer:** Hem (egna kort), Areor, Enheter, Entiteter, Automationer (samlas automatiskt).
- **Gruppering:** area, våning, enhet, entitetstyp, etikett eller integration.
- **Pennan:** lägg till, redigera, kopiera, ta bort, flytta (pilar eller dra och släpp), dölj kort och grupper, skapa vyer.
- **Per kort:** typ, namn, ikon, bredd, höjd, färg, min/max.
- **Högerklick / långtryck:** HA:s detaljruta (långtryck beror på webbläsaren).
- **Kugghjulet:** vilka entitetstyper som samlas in, effekter, export/import.

## Andra HA-kort
Lägg till kort → Korttyp **Annat HA-kort (YAML)**. Välj ett inbyggt eller anpassat kort och fyll i YAML.
Anpassade kort måste redan vara installerade i HA.

## Bra att veta
- Temat gäller Navet Dash-panelen. HA:s sidomeny och detaljrutor behåller HA:s tema.
- Endast administratörer kan redigera. Layouten är gemensam för alla användare.
- Teman är egna stilar i olika genrer.

`frontend/vendor/js-yaml.mjs` är js-yaml (MIT-licens, se filen bredvid).

## Bakgrunder, rörliga objekt och bilder

- Gemini kan rita en **hel bakgrund** och **rörliga objekt** (SVG-teckningar). Beskriv motivet, t.ex. ”en skog i skymning med en sjö, ugglor som sväver och löv som faller”.
- Gemini levererar teckningar, inte foton.
- Egna foton och figurer lägger du till under **Justera nuvarande → Bilder och rörliga objekt**. De skickas aldrig till Gemini. Ett eget bakgrundsfoto visas ovanpå den tecknade bakgrunden.
- Förhandsvisningen visar om bakgrund och objekt kom med, och vad som inte kunde användas.
- Har du sparat en egen instruktion: tryck **Återställ standardinstruktionen** i granskningsdialogen, annars får Gemini inte veta om de nya möjligheterna.
- Export till Home Assistant tar med bakgrunden men inte de rörliga objekten.

## Realistisk bakgrundsbild

**Realistisk bakgrundsbild** (i temadialogen och i förhandsvisningen) skapar en fotolik bild med en bildmodell och lägger den bakom korten i det valda temat. Du ser och kan ändra hela anropet före skickandet. Bilden är stillastående och varje bild kostar pengar. Saknas modeller: kugghjulet → **Spara och hämta modeller**.

## Allt från en beskrivning

I **Granska innan du skickar** kan du kryssa i **Skapa även en realistisk bakgrundsbild** (förkryssat om beskrivningen innehåller ”realistisk” eller ”foto”). Då skickas två anrop med ett tryck: ett för temat (kort, färger, former, animationer) och ett för bilden. Båda texterna visas och kan ändras före skickandet.

## Realistiska rörliga objekt

Paletten → **Rörliga objekt**.
- **Skapa realistiskt objekt:** beskriv föremålet, granska anropet och skicka. Den gröna bakgrunden tas bort i webbläsaren. Fungerar sämre för gröna motiv (byt då färg i beskrivningen).
- **Från fil:** PNG/WebP med genomskinlig bakgrund. Animerad GIF eller WebP (högst 1 MB) behåller sin rörelse.
- **Framför korten** väljs per objekt. Spara temat efteråt.

## Kortutseende

Egna färger, form, bild, animation och rörligt objekt i korten, i tre nivåer (senare vinner):
1. **Alla kort:** paletten → **Kortutseende** (sparas i temat).
2. **Korttyp:** samma dialog, välj typ under **Gäller**.
3. **Enskilt kort:** pennan → redigera kortet → **Utseende för det här kortet**.

Bild, animation och objekt kan visas **bara när enheten är på**. Inbäddade Home Assistant-kort kan bara påverkas delvis.

## Allt i ett

I **Granska innan du skickar**: kryssa i **Allt i ett: bygg hela temat med ett tryck**. Ett tryck på Skicka ger då tema, kortutseende per korttyp, animationer, objekt och (med bildmodell) bakgrundsbild, kortbild och kortobjekt. Texten till temat och varje bild visas och kan ändras före skickandet. Bilderna skapas som separata anrop efter temat, eftersom en bildmodell inte kan svara med tema.

## Navet Studio (labb)

Ett andra menyval, **Navet Studio**, med hela temaskaparen skild från din vanliga Navet Dash.
- **Labb:** flera egna labb. Välj tomt, med påhittade enheter och exempelvyer, med dina riktiga enheter eller en kopia av din Navet Dash. Påhittade enheter reagerar på reglage men styr inget riktigt.
- **Allt från Navet Dash finns kvar:** Gemini med granskningsdialogen, Allt i ett, bilder, objekt, kortutseenden och redigeraren. Samma API-nyckel används.
- **Till en vanlig dashboard:** skapar en vanlig Lovelace-dashboard med temat och korten (fungerar utan Navet Dash). Påhittade enheter byts mot riktiga i ett steg. Hemöversikt, batterivakt och aktivt just nu finns bara i Navet Dash. Animationer och rörliga objekt följer inte med.
- **Till Navet Dash:** lägger till tema, vyer och kortutseenden i din vanliga Navet Dash utan att ta bort något.
- Under *Inställningar → Enheter och tjänster → Navet Dash → Konfigurera* kan du dölja Navet Dash eller Studio i menyn. Studio kräver administratör.

## Hantera teman

**Teman → Hantera teman:** lista över dina egna teman med storlek, förhandsfärger och markering för bilder. Ta bort flera på en gång, **exportera** enskilda eller markerade teman som en liten `.json`-fil (utan nycklar eller inställningar) och **importera** teman från andra. Import läggs till, ersätter inget, och rensas på samma sätt som teman från Gemini. Finns i både Navet Dash och Studio.

## Popups

**Teman → Popups.** Figurer som går över skärmen, popup-rutor med pratbubbla som tittar in från en kant och dekorer i hörn eller längs kanter. De visas på alla Home Assistants dashboards, inte bara i Navet Dash. Ladda om sidan en gång efter uppdatering.

- **Styrning med datum och regler:** samma regler som i automatiska teman (klockslag, sol, väder, årstid, datum MM-DD, högtid, entitet, användare). Välj om någon eller alla regler ska stämma, hur länge objektet syns och om det kommer tillbaka efter ett antal minuter.
- **Bakgrund:** en egen eller Gemini-skapad bild kan täcka hela dashboarden under popupvisningen, med inton, uttoning och synlighet som du väljer.
- **Bild och röst:** i popup-redigeraren kan du skapa bilden med Gemini (anropet visas och kan ändras före sändning) och låta texten läsas upp med valbar röst, med eller utan text på skärmen. Rösterna kommer från enhetens webbläsare, och många webbläsare kräver ett klick på sidan före ljud. `show_popup` har även fältet `speak`.
- **Home Assistants automationer:** `navet_dash.show_popup` (med `item`, valfri `message` och `duration`, eller utan `item` med `emoji` och `message` för en engångspopup), `navet_dash.hide_popups` och `navet_dash.set_popup_enabled` (`item`, `enabled`).
- **Hanteras i Navet Dash:** lägg till, redigera, pausa, kör nu och stoppa. 21 inbyggda animerade figurer, emoji eller egna bilder (GIF, WebP, APNG, PNG). Färdigt paket med högtider, paket, tvätt och regn.
- **Bilder från Navet, zoom och text:** välj bilder som skapats i dina teman, zooma mot en punkt och animera zoomen, och lägg på text (pratbubbla, textrad, rullande, skrivmaskin, vågande, pulserande) som även kan hämtas live från en entitet med `{state}`, `{name}`, `{unit}`.
- Skala, högsta antal samtidiga objekt, begränsning till vissa dashboards och hänsyn till minskad rörelse.

```yaml
action: navet_dash.show_popup
data:
  item: Paket levererat
  message: Ett paket ligger vid dörren
```

## Ändringar

Se [CHANGELOG.md](CHANGELOG.md) och sidan Releases på GitHub.
