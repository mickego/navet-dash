// Hjälptexter per språk. Ändra här så följer hjälpen språkvalet.
export const HELP = {
 "sv": [
  {
   "t": "Kom igång",
   "p": "Navet Dash bygger en dashboard åt dig av det Home Assistant redan vet: enheter grupperas efter area och typ, och korten väljs automatiskt.\n• Pennan i menyraden slår på redigering (för administratörer).\n• Paletten öppnar teman, kugghjulet inställningar och personikonen Mina val.\n• Sökrutan överst filtrerar korten i den vy du tittar på."
  },
  {
   "t": "Vyer och kort",
   "p": "I redigeringsläget kan du lägga till, flytta, dölja och ta bort kort och vyer.\n• Dra ett kort för att flytta det. Dra i hörnhandtaget nere till höger för att ändra bredd och höjd.\n• Verktygsknapparna på kortet öppnar inställningar för namn, typ, ikon, bredd och höjd.\n• Dolda enheter hittar du igen under Dolda i inställningarna.\n• Korttyperna omfattar bland annat ljus, klimat, media, kamera, diagram, kalender, kamerarutnät, diagram med flera serier, karta och energi."
  },
  {
   "t": "Teman",
   "p": "Under paletten väljer du bland de färdiga temana, till exempel retro-spel, äventyr, cyberstad, valsverket och vinterland.\n• Ett tema styr färger, typsnitt, rundning, bakgrund, rörliga figurer och effekter.\n• Du kan skapa egna teman och ändra dem fritt.\n• Effekter kan stängas av under Mina val > Tillgänglighet om de blir störande.\n• Det finns tio årstids- och högtidstema med tecknade scener och figurer: Sommardag, Vintersaga, Vårdagen, Höstskogen, Julstämning, Påskglädje, Halloweenkvällen, Midsommar, Födelsedagsfest och Nyårsafton."
  },
  {
   "t": "Gemini och AI-teman",
   "p": "Navet Dash kan låta Gemini bygga ett helt tema från en beskrivning: färger, bakgrund, figurer och på önskemål bilder.\n• Lägg in din egen Gemini API-nyckel under Inställningar. Den lagras bara i Home Assistant och skickas aldrig tillbaka till webbläsaren.\n• Innan något skickas visas en granskningsruta med exakt det som går iväg. Du kan ändra texten fritt eller avbryta.\n• Modell för text och bild väljer du själv i listan."
  },
  {
   "t": "Kortutseenden",
   "p": "Utseendet på korten styrs i tre nivåer, där den smalaste vinner: temat, korttypen och det enskilda kortet.\n• Ställ in rundning, genomskinlighet, kantlinje och animationer, till exempel snö, lågor eller puls.\n• Exempel: ge alla klockor lågor men låt resten följa temat."
  },
  {
   "t": "Automatiska teman och profiler",
   "p": "Automatiska teman byter tema efter regler. Första regeln som stämmer vinner.\n• Regler finns för klockslag, sol (dag/natt), väder, årstid, en entitets tillstånd och användare.\n• Temat byts inte medan du redigerar eller har en dialog öppen.\nEn profil gäller bara den här skärmen eller webbläsaren (Mina val > Den här enheten).\n• Varje profil kan ha eget tema, minsta kortbredd och egna synliga vyer.\n• Kioskläge döljer menyraden och håller skärmen vaken. Skärmsläckaren visar en klocka efter vald tid av inaktivitet.\n• Regeltyperna Datum (från och till, MM-DD) och Högtid (jul, nyår, påsk, midsommar, halloween, födelsedag) beräknar rätt dag varje år, till exempel påsk och midsommar. Knappen Lägg till årstider och högtider skapar ett färdigt paket."
  },
  {
   "t": "Styra från automationer",
   "p": "Integrationen skapar entiteter och tjänster som automationer kan använda.\n• select.navet_dash_tema ändrar temat på alla skärmar.\n• select.navet_dash_tema_<profil> ändrar bara en profil, till exempel köksplattan.\n• Värdet auto släpper tillbaka till reglerna.\n• Tjänsten navet_dash.set_theme tar theme och valfri profile.\n• Tjänsten navet_dash.set_dashboard_theme sätter ett Navet-tema på en vanlig Home Assistant-dashboard (theme och dashboard, theme: none tar bort det).\nÖppna Navet Dash som administratör en gång efter att du lagt till teman eller profiler så att listorna synkas."
  },
  {
   "t": "Exportera till Home Assistant",
   "p": "Ett Navet-tema kan användas som vanligt Home Assistant-tema.\n• Välj Exportera under temainställningarna.\n• Du kan använda temat generellt eller på en enskild dashboard (temat sätts på alla vyer i den dashboarden).\n• Det kräver att configuration.yaml läser teman från en mapp, till exempel frontend: themes: !include_dir_merge_named themes. Navet Dash läser din fil och använder samma mapp som du redan har.\n• Om temat inte laddas visar dialogen mapp, typ av include och eventuella trasiga YAML-filer."
  },
  {
   "t": "Hantera teman och bibliotek",
   "p": "Temahanteraren ger dig kontroll över alla sparade teman.\n• Se storlek, ta bort flera i taget och exportera enskilda teman som filer att dela.\n• Importera teman från en fil eller från en länk till en .json-fil. Inget läggs till förrän du valt.\n• Stora bilder i teman tar mest plats. Radera de du inte använder."
  },
  {
   "t": "Ångra, versioner och säkerhetskopior",
   "p": "Du kan ångra misstag i redigeringsläget.\n• Ctrl+Z ångrar och Ctrl+Y gör om, eller använd knapparna i verktygsfältet.\n• Versioner sparas automatiskt när du ändrar (högst var 30:e minut, de 20 senaste behålls). Du kan också spara en version med eget namn och återställa vilken som helst. Det som finns innan återställning sparas först.\n• En säkerhetskopia sparas dagligen i mappen navet_dash_backups i din config."
  },
  {
   "t": "AI-layout",
   "p": "Gemini kan föreslå vyer och kort för ditt hem.\n• Du ser och kan ändra exakt vad som skickas: instruktionen och listan med dina enheter (namn och id per area).\n• Förslaget visas först. Du väljer vilka vyer som läggs till och inget av det du redan har tas bort."
  },
  {
   "t": "Navet Studio",
   "p": "Studio är en labbmiljö för att bygga och prova dashboards utan att röra den riktiga.\n• Skapa ett tomt labb med demodata eller ett labb som speglar ditt riktiga hem.\n• Förhandsvisa i telefon- eller plattstorlek och jämför två teman sida vid sida.\n• Exportera färdiga labb till en riktig Lovelace-dashboard eller till Navet Dash.\n• Studio visas i sidomenyn och kan stängas av under Konfigurera."
  },
  {
   "t": "Tillgänglighet",
   "p": "Under Mina val > Tillgänglighet ställer du in textstorlek, hög kontrast och mindre rörelse. Valen gäller bara dig, i den här webbläsaren."
  },
  {
   "t": "Felsökning",
   "p": "• Temaexport fungerar inte: öppna exportdialogen och läs felsökningen. En trasig YAML-fil i temamappen stoppar inläsningen av alla teman.\n• Gemini svarar inte: kontrollera API-nyckeln och att vald modell finns. Tomma svar försöks automatiskt en gång till.\n• Entiteterna för automationer saknas: öppna Navet Dash som administratör en gång.\n• Något ser fel ut efter en uppdatering: ladda om sidan med Ctrl+Shift+R.\n• Gick något snett i layouten: använd Ångra eller återställ en tidigare version."
  },
  {
   "t": "Fri yta, 3D och glob",
   "p": "Slå på Fri yta under Vyinställningar så blir vyn en duk där korten placeras var du vill.\n• Dra ett kort för att flytta det. Handtaget nere till höger ändrar storlek och pricken ovanför vrider kortet. Håll Alt för att slippa magnetiska steg.\n• Knappen 3D och form ger reglage för vridning, lutning framåt eller bakåt, att vrida sidorna så vänster ligger djupare än höger, djup, snedställning, spegelvändning och storlek.\n• Formen kan vara rundad, pill, cirkel, blob, sexhörning, romb, triangel, pil, stjärna eller en egen polygon.\n• Ordna i 3D ger färdiga uppställningar: rutnät, kaskad, båge, karusell eller slump.\n• Vyinställningar styr perspektivet, ytans bredd och en lutning av hela ytan.\n• Korttypen Glob (3D) lägger dina entiteter runt ett klot. Dra för att snurra åt alla håll och tryck på en entitet för mer information.\n• Bakgrundsoskärpa på korten kan sluta fungera i 3D i vissa webbläsare.\n• 3D-modell (Gemini): lägg till kortet med knappen Lägg till 3D-modell. Beskriv ett föremål, t.ex. en bil. Texten som skickas visas och kan ändras först. Gemini bygger en enkel modell av delar (låg detaljnivå, inte fotorealistisk) som du kan vrida. Koppla varje entitet till en punkt på modellen.\n• Läs in utseende: i Teman, tryck Läs in utseende från dashboard. Välj dashboard och vy. Dashboarden öppnas osynligt lokalt och färger, rundning, kantlinje och skugga läses av och blir ett eget tema som du kan justera. Inget skickas. Bilder, card-mod och specialkort följer inte med.\n• Popups: under Teman, tryck Popups. Lägg till figurer som går över skärmen, popup-rutor med pratbubbla och dekorer i hörn. Välj emoji eller egen bild. Styr med datum och regler (klockslag, sol, väder, årstid, datum, högtid, entitet) eller kör själv. Automationer: tjänsterna navet_dash.show_popup, hide_popups och set_popup_enabled. Visas på alla dashboards. Popup-bilder: välj inbyggd figur, emoji, egen bild eller en bild som skapats i Navet. Under Zoom kan bilden zoomas in mot en punkt och animeras över ett antal sekunder. Under Text till bilden väljer du pratbubbla, textrad, rullande text, skrivmaskin, vågande eller pulserande text. Texten kan hämtas från en entitet med {state}, {name}, {unit} och uppdateras medan den visas."
  }
 ],
 "en": [
  {
   "t": "Getting started",
   "p": "Navet Dash builds a dashboard for you from what Home Assistant already knows: devices are grouped by area and type, and cards are chosen automatically.\n• The pencil in the menu bar turns on editing (administrators).\n• The palette opens themes, the cog opens settings and the person icon opens My options.\n• The search box at the top filters the cards in the current view."
  },
  {
   "t": "Views and cards",
   "p": "In edit mode you can add, move, hide and remove cards and views.\n• Drag a card to move it. Drag the corner handle at the bottom right to change width and height.\n• The tool buttons on a card open settings for name, type, icon, width and height.\n• Hidden entities can be found again under Hidden in settings.\n• Card types include light, climate, media, camera, chart, calendar, camera grid, multi-series chart, map and energy."
  },
  {
   "t": "Themes",
   "p": "Under the palette you pick from the ready-made themes, for example retro game, adventure, cyber city, steel mill and winter land.\n• A theme controls colors, fonts, rounding, background, moving figures and effects.\n• You can create your own themes and edit them freely.\n• Effects can be turned off under My options > Accessibility if they distract.\n• There are ten season and holiday themes with drawn scenes and figures: Summer day, Winter tale, Spring day, Autumn forest, Christmas spirit, Easter joy, Halloween night, Midsummer, Birthday party and New Year's Eve."
  },
  {
   "t": "Gemini and AI themes",
   "p": "Navet Dash can let Gemini build a whole theme from a description: colors, background, figures and, on request, images.\n• Enter your own Gemini API key under Settings. It is stored only in Home Assistant and never sent back to the browser.\n• Before anything is sent, a review dialog shows exactly what goes out. You can edit the text freely or cancel.\n• You choose the text and image models yourself in the list."
  },
  {
   "t": "Card looks",
   "p": "Card appearance is controlled on three levels, and the narrowest wins: the theme, the card type and the individual card.\n• Set rounding, transparency, border and animations such as snow, flames or pulse.\n• Example: give all clocks flames but let everything else follow the theme."
  },
  {
   "t": "Automatic themes and profiles",
   "p": "Automatic themes switch theme by rules. The first rule that matches wins.\n• Rules exist for time of day, sun (day/night), weather, season, an entity's state and user.\n• The theme does not change while you are editing or have a dialog open.\nA profile applies only to this screen or browser (My options > This device).\n• Each profile can have its own theme, minimum card width and visible views.\n• Kiosk mode hides the menu bar and keeps the screen awake. The screensaver shows a clock after the chosen idle time.\n• The rule types Date (from and to, MM-DD) and Holiday (Christmas, New Year, Easter, Midsummer, Halloween, birthday) work out the right day every year, for example Easter and Midsummer. The button Add seasons and holidays creates a ready-made set."
  },
  {
   "t": "Control from automations",
   "p": "The integration creates entities and services that automations can use.\n• select.navet_dash_tema changes the theme on all screens.\n• select.navet_dash_tema_<profile> changes just one profile, for example the kitchen tablet.\n• The value auto hands control back to the rules.\n• The service navet_dash.set_theme takes theme and an optional profile.\n• The service navet_dash.set_dashboard_theme applies a Navet theme to a regular Home Assistant dashboard (theme and dashboard; theme: none removes it).\nOpen Navet Dash as an administrator once after adding themes or profiles so the lists sync."
  },
  {
   "t": "Export to Home Assistant",
   "p": "A Navet theme can be used as a regular Home Assistant theme.\n• Choose Export under the theme settings.\n• You can use the theme generally or on a single dashboard (the theme is set on all views of that dashboard).\n• This requires configuration.yaml to load themes from a folder, for example frontend: themes: !include_dir_merge_named themes. Navet Dash reads your file and uses the same folder you already have.\n• If the theme does not load, the dialog shows the folder, the include type and any broken YAML files."
  },
  {
   "t": "Managing themes and library",
   "p": "The theme manager gives you control over all saved themes.\n• See sizes, delete several at once and export individual themes as files to share.\n• Import themes from a file or from a link to a .json file. Nothing is added until you choose.\n• Large images in themes take the most space. Delete the ones you do not use."
  },
  {
   "t": "Undo, versions and backups",
   "p": "You can undo mistakes in edit mode.\n• Ctrl+Z undoes and Ctrl+Y redoes, or use the toolbar buttons.\n• Versions are saved automatically when you change things (at most every 30 minutes, the latest 20 are kept). You can also save a named version and restore any of them. What exists before a restore is saved first.\n• A backup is saved daily in the folder navet_dash_backups in your config."
  },
  {
   "t": "AI layout",
   "p": "Gemini can suggest views and cards for your home.\n• You see and can edit exactly what is sent: the instruction and the list of your devices (name and id per area).\n• The suggestion is shown first. You choose which views to add and nothing you already have is removed."
  },
  {
   "t": "Navet Studio",
   "p": "Studio is a lab for building and trying dashboards without touching the real one.\n• Create an empty lab with demo data or a lab that mirrors your real home.\n• Preview at phone or tablet size and compare two themes side by side.\n• Export finished labs to a real Lovelace dashboard or to Navet Dash.\n• Studio appears in the sidebar and can be turned off under Configure."
  },
  {
   "t": "Accessibility",
   "p": "Under My options > Accessibility you set text size, high contrast and less motion. The choices apply only to you, in this browser."
  },
  {
   "t": "Troubleshooting",
   "p": "• Theme export does not work: open the export dialog and read the diagnostics. A broken YAML file in the themes folder stops all themes from loading.\n• Gemini does not answer: check the API key and that the chosen model exists. Empty replies are retried once automatically.\n• Entities for automations are missing: open Navet Dash as an administrator once.\n• Something looks wrong after an update: reload the page with Ctrl+Shift+R.\n• The layout went wrong: use Undo or restore an earlier version."
  },
  {
   "t": "Free canvas, 3D and globe",
   "p": "Turn on Free canvas in View settings and the view becomes a canvas where cards go wherever you want.\n• Drag a card to move it. The handle at the bottom right resizes it and the dot above it rotates it. Hold Alt to skip the snapping.\n• The 3D and shape button has sliders for rotation, tilting forward or back, turning the sides so the left lies deeper than the right, depth, skew, mirroring and size.\n• The shape can be rounded, pill, circle, blob, hexagon, diamond, triangle, arrow, star or your own polygon.\n• Arrange in 3D gives ready-made layouts: grid, cascade, arc, carousel or random.\n• View settings control the perspective, the canvas width and a tilt of the whole canvas.\n• The Globe (3D) card type places your entities around a sphere. Drag to spin it in any direction and tap an entity for more information.\n• Background blur on cards can stop working in 3D in some browsers.\n• 3D model (Gemini): add the card with the Add 3D model button. Describe an object, e.g. a car. The text that is sent is shown and can be edited first. Gemini builds a simple model from parts (low detail, not photorealistic) that you can rotate. Connect each entity to a point on the model.\n• Import look: in Themes, press Import look from dashboard. Pick a dashboard and view. It is opened invisibly and locally, and colors, rounding, border and shadow are read into your own theme that you can adjust. Nothing is sent. Images, card-mod and special cards are not included.\n• Popups: under Themes, press Popups. Add characters that walk across the screen, popup boxes with a speech bubble and decorations in corners. Choose an emoji or your own image. Control by date and rules (time, sun, weather, season, date, holiday, entity) or run them yourself. Automations: the services navet_dash.show_popup, hide_popups and set_popup_enabled. Shown on all dashboards. Popup images: choose a built-in figure, emoji, your own image or an image created in Navet. Under Zoom the image can be zoomed towards a point and animated over a number of seconds. Under Text for the image choose speech bubble, text line, scrolling text, typewriter, waving or pulsing text. The text can come from an entity with {state}, {name}, {unit} and updates while shown."
  }
 ],
 "de": [
  {
   "t": "Erste Schritte",
   "p": "Navet Dash baut dir ein Dashboard aus dem, was Home Assistant bereits weiß: Geräte werden nach Bereich und Typ gruppiert, die Karten werden automatisch gewählt.\n• Der Stift in der Menüleiste schaltet das Bearbeiten ein (Administratoren).\n• Die Palette öffnet Themen, das Zahnrad die Einstellungen und das Personensymbol Meine Optionen.\n• Das Suchfeld oben filtert die Karten der aktuellen Ansicht."
  },
  {
   "t": "Ansichten und Karten",
   "p": "Im Bearbeitungsmodus kannst du Karten und Ansichten hinzufügen, verschieben, ausblenden und entfernen.\n• Ziehe eine Karte, um sie zu verschieben. Ziehe am Eckgriff unten rechts, um Breite und Höhe zu ändern.\n• Die Werkzeugtasten an der Karte öffnen Einstellungen für Name, Typ, Symbol, Breite und Höhe.\n• Ausgeblendete Entitäten findest du in den Einstellungen unter Ausgeblendet.\n• Kartentypen sind unter anderem Licht, Klima, Medien, Kamera, Diagramm, Kalender, Kameraraster, Diagramm mit mehreren Serien, Karte und Energie."
  },
  {
   "t": "Themen",
   "p": "Unter der Palette wählst du aus den fertigen Themen, zum Beispiel Retro-Spiel, Abenteuer, Cyberstadt, Walzwerk und Winterland.\n• Ein Thema steuert Farben, Schriften, Rundung, Hintergrund, bewegte Figuren und Effekte.\n• Du kannst eigene Themen erstellen und frei ändern.\n• Effekte lassen sich unter Meine Optionen > Barrierefreiheit ausschalten, wenn sie stören.\n• Es gibt zehn Jahreszeiten- und Feiertagsthemen mit gezeichneten Szenen und Figuren: Sommertag, Wintermärchen, Frühlingstag, Herbstwald, Weihnachtsstimmung, Osterfreude, Halloween-Nacht, Mittsommer, Geburtstagsfeier und Silvester."
  },
  {
   "t": "Gemini und KI-Themen",
   "p": "Navet Dash kann Gemini aus einer Beschreibung ein ganzes Thema bauen lassen: Farben, Hintergrund, Figuren und auf Wunsch Bilder.\n• Gib deinen eigenen Gemini-API-Schlüssel unter Einstellungen ein. Er wird nur in Home Assistant gespeichert und nie an den Browser zurückgesendet.\n• Bevor etwas gesendet wird, zeigt ein Prüfdialog genau, was hinausgeht. Du kannst den Text frei ändern oder abbrechen.\n• Text- und Bildmodell wählst du selbst in der Liste."
  },
  {
   "t": "Kartenaussehen",
   "p": "Das Aussehen der Karten wird auf drei Ebenen gesteuert, die engste gewinnt: das Thema, der Kartentyp und die einzelne Karte.\n• Stelle Rundung, Transparenz, Rahmen und Animationen wie Schnee, Flammen oder Puls ein.\n• Beispiel: Gib allen Uhren Flammen, lass alles andere dem Thema folgen."
  },
  {
   "t": "Automatische Themen und Profile",
   "p": "Automatische Themen wechseln das Thema nach Regeln. Die erste passende Regel gewinnt.\n• Es gibt Regeln für Uhrzeit, Sonne (Tag/Nacht), Wetter, Jahreszeit, den Zustand einer Entität und Benutzer.\n• Das Thema wechselt nicht, während du bearbeitest oder ein Dialog offen ist.\nEin Profil gilt nur für diesen Bildschirm oder Browser (Meine Optionen > Dieses Gerät).\n• Jedes Profil kann ein eigenes Thema, eine minimale Kartenbreite und eigene sichtbare Ansichten haben.\n• Der Kioskmodus blendet die Menüleiste aus und hält den Bildschirm wach. Der Bildschirmschoner zeigt nach der gewählten Leerlaufzeit eine Uhr.\n• Die Regeltypen Datum (von und bis, MM-TT) und Feiertag (Weihnachten, Neujahr, Ostern, Mittsommer, Halloween, Geburtstag) berechnen den richtigen Tag jedes Jahr, zum Beispiel Ostern und Mittsommer. Die Taste Jahreszeiten und Feiertage hinzufügen erstellt ein fertiges Paket."
  },
  {
   "t": "Von Automatisierungen steuern",
   "p": "Die Integration erstellt Entitäten und Dienste, die Automatisierungen nutzen können.\n• select.navet_dash_tema ändert das Thema auf allen Bildschirmen.\n• select.navet_dash_tema_<Profil> ändert nur ein Profil, zum Beispiel das Küchentablet.\n• Der Wert auto gibt die Kontrolle an die Regeln zurück.\n• Der Dienst navet_dash.set_theme nimmt theme und optional profile.\n• Der Dienst navet_dash.set_dashboard_theme setzt ein Navet-Thema auf ein normales Home-Assistant-Dashboard (theme und dashboard; theme: none entfernt es).\nÖffne Navet Dash einmal als Administrator, nachdem du Themen oder Profile hinzugefügt hast, damit die Listen synchronisiert werden."
  },
  {
   "t": "Nach Home Assistant exportieren",
   "p": "Ein Navet-Thema kann als normales Home-Assistant-Thema verwendet werden.\n• Wähle Exportieren in den Themeneinstellungen.\n• Du kannst das Thema allgemein oder auf einem einzelnen Dashboard verwenden (das Thema wird auf alle Ansichten dieses Dashboards gesetzt).\n• Dafür muss configuration.yaml Themen aus einem Ordner laden, zum Beispiel frontend: themes: !include_dir_merge_named themes. Navet Dash liest deine Datei und nutzt denselben Ordner, den du bereits hast.\n• Wird das Thema nicht geladen, zeigt der Dialog Ordner, Include-Typ und eventuell defekte YAML-Dateien."
  },
  {
   "t": "Themen verwalten und Bibliothek",
   "p": "Die Themenverwaltung gibt dir Kontrolle über alle gespeicherten Themen.\n• Größen ansehen, mehrere gleichzeitig löschen und einzelne Themen als Dateien zum Teilen exportieren.\n• Themen aus einer Datei oder über einen Link zu einer .json-Datei importieren. Nichts wird hinzugefügt, bevor du auswählst.\n• Große Bilder in Themen brauchen am meisten Platz. Lösche, was du nicht nutzt."
  },
  {
   "t": "Rückgängig, Versionen und Sicherungen",
   "p": "Im Bearbeitungsmodus kannst du Fehler rückgängig machen.\n• Strg+Z macht rückgängig, Strg+Y wiederholt, oder nutze die Tasten in der Werkzeugleiste.\n• Versionen werden beim Ändern automatisch gespeichert (höchstens alle 30 Minuten, die letzten 20 bleiben). Du kannst auch eine benannte Version speichern und jede wiederherstellen. Der Stand vor der Wiederherstellung wird zuerst gespeichert.\n• Täglich wird eine Sicherung im Ordner navet_dash_backups in deiner Konfiguration gespeichert."
  },
  {
   "t": "KI-Layout",
   "p": "Gemini kann Ansichten und Karten für dein Zuhause vorschlagen.\n• Du siehst und kannst ändern, was genau gesendet wird: die Anweisung und die Liste deiner Geräte (Name und ID pro Bereich).\n• Der Vorschlag wird zuerst angezeigt. Du wählst, welche Ansichten hinzugefügt werden, und nichts Vorhandenes wird entfernt."
  },
  {
   "t": "Navet Studio",
   "p": "Studio ist ein Labor zum Bauen und Ausprobieren von Dashboards, ohne das echte anzutasten.\n• Erstelle ein leeres Labor mit Demodaten oder eines, das dein echtes Zuhause spiegelt.\n• Vorschau in Telefon- oder Tabletgröße und Vergleich zweier Themen nebeneinander.\n• Fertige Labore in ein echtes Lovelace-Dashboard oder nach Navet Dash exportieren.\n• Studio erscheint in der Seitenleiste und lässt sich unter Konfigurieren abschalten."
  },
  {
   "t": "Barrierefreiheit",
   "p": "Unter Meine Optionen > Barrierefreiheit stellst du Textgröße, hohen Kontrast und weniger Bewegung ein. Die Einstellungen gelten nur für dich in diesem Browser."
  },
  {
   "t": "Fehlersuche",
   "p": "• Themenexport funktioniert nicht: Öffne den Exportdialog und lies die Diagnose. Eine defekte YAML-Datei im Themenordner verhindert das Laden aller Themen.\n• Gemini antwortet nicht: Prüfe den API-Schlüssel und ob das gewählte Modell existiert. Leere Antworten werden automatisch einmal wiederholt.\n• Entitäten für Automatisierungen fehlen: Öffne Navet Dash einmal als Administrator.\n• Nach einem Update sieht etwas falsch aus: Lade die Seite mit Strg+Umschalt+R neu.\n• Das Layout ist schiefgegangen: Nutze Rückgängig oder stelle eine frühere Version wieder her."
  },
  {
   "t": "Freie Fläche, 3D und Globus",
   "p": "Aktiviere Freie Fläche in den Ansichtseinstellungen, dann wird die Ansicht zu einer Leinwand, auf der Karten überall liegen können.\n• Ziehe eine Karte, um sie zu verschieben. Der Griff unten rechts ändert die Größe, der Punkt darüber dreht die Karte. Mit Alt entfällt das Einrasten.\n• Die Schaltfläche 3D und Form bietet Regler für Drehung, Neigung nach vorn oder hinten, Drehen der Seiten, sodass links tiefer liegt als rechts, Tiefe, Neigen, Spiegeln und Größe.\n• Die Form kann abgerundet, Pille, Kreis, Blob, Sechseck, Raute, Dreieck, Pfeil, Stern oder ein eigenes Polygon sein.\n• In 3D anordnen bietet fertige Anordnungen: Raster, Kaskade, Bogen, Karussell oder Zufall.\n• Die Ansichtseinstellungen steuern Perspektive, Breite der Fläche und eine Neigung der ganzen Fläche.\n• Der Kartentyp Globus (3D) legt deine Entitäten um eine Kugel. Ziehe, um sie in jede Richtung zu drehen, und tippe auf eine Entität für mehr Informationen.\n• Hintergrundunschärfe auf Karten kann in 3D in manchen Browsern ausfallen.\n• 3D-Modell (Gemini): Karte mit der Schaltfläche 3D-Modell hinzufügen anlegen. Beschreibe ein Objekt, z. B. ein Auto. Der gesendete Text wird angezeigt und lässt sich vorher ändern. Gemini baut ein einfaches Modell aus Teilen (wenig Details, nicht fotorealistisch), das du drehen kannst. Verbinde jede Entität mit einem Punkt am Modell.\n• Aussehen übernehmen: Unter Themes auf Aussehen aus Dashboard übernehmen tippen. Dashboard und Ansicht wählen. Es wird unsichtbar und lokal geöffnet, Farben, Rundung, Rahmen und Schatten werden zu einem eigenen Theme, das du anpassen kannst. Nichts wird gesendet. Bilder, card-mod und Spezialkarten fehlen.\n• Popups: Unter Themes auf Popups tippen. Füge Figuren hinzu, die über den Bildschirm laufen, Popup-Boxen mit Sprechblase und Dekore in Ecken. Emoji oder eigenes Bild wählen. Steuerung nach Datum und Regeln (Uhrzeit, Sonne, Wetter, Jahreszeit, Datum, Feiertag, Entität) oder manuell. Automatisierungen: Dienste navet_dash.show_popup, hide_popups und set_popup_enabled. Auf allen Dashboards sichtbar. Popup-Bilder: eingebaute Figur, Emoji, eigenes Bild oder ein in Navet erstelltes Bild wählen. Unter Zoom lässt sich das Bild auf einen Punkt zoomen und über einige Sekunden animieren. Unter Text zum Bild: Sprechblase, Textzeile, Laufschrift, Schreibmaschine, Wellen- oder Pulstext. Der Text kann mit {state}, {name}, {unit} aus einer Entität kommen und aktualisiert sich live."
  }
 ],
 "fi": [
  {
   "t": "Aloitus",
   "p": "Navet Dash rakentaa sinulle kojelaudan sen perusteella, mitä Home Assistant jo tietää: laitteet ryhmitellään alueen ja tyypin mukaan ja kortit valitaan automaattisesti.\n• Valikkorivin kynä käynnistää muokkauksen (ylläpitäjät).\n• Paletti avaa teemat, rataskuvake asetukset ja henkilökuvake Omat valinnat.\n• Ylhäällä oleva hakukenttä suodattaa nykyisen näkymän kortit."
  },
  {
   "t": "Näkymät ja kortit",
   "p": "Muokkaustilassa voit lisätä, siirtää, piilottaa ja poistaa kortteja ja näkymiä.\n• Vedä korttia siirtääksesi sitä. Vedä oikean alakulman kahvasta muuttaaksesi leveyttä ja korkeutta.\n• Kortin työkalupainikkeista avautuvat nimen, tyypin, kuvakkeen, leveyden ja korkeuden asetukset.\n• Piilotetut entiteetit löydät asetusten kohdasta Piilotetut.\n• Korttityyppejä ovat muun muassa valo, ilmasto, media, kamera, kaavio, kalenteri, kameraruudukko, usean sarjan kaavio, kartta ja energia."
  },
  {
   "t": "Teemat",
   "p": "Paletin alta valitset valmiista teemoista, esimerkiksi retropeli, seikkailu, kyberkaupunki, valssilaitos ja talvimaa.\n• Teema ohjaa värejä, fontteja, pyöristystä, taustaa, liikkuvia hahmoja ja tehosteita.\n• Voit luoda omia teemoja ja muokata niitä vapaasti.\n• Tehosteet voi sammuttaa kohdassa Omat valinnat > Saavutettavuus, jos ne häiritsevät.\n• Käytössä on kymmenen vuodenaika- ja juhlateemaa piirretyillä maisemilla ja hahmoilla: Kesäpäivä, Talvisatu, Kevätpäivä, Syysmetsä, Joulutunnelma, Pääsiäisilo, Halloween-ilta, Juhannus, Syntymäpäiväjuhlat ja Uudenvuodenaatto."
  },
  {
   "t": "Gemini ja tekoälyteemat",
   "p": "Navet Dash voi antaa Geminin rakentaa kokonaisen teeman kuvauksesta: värit, tausta, hahmot ja pyynnöstä kuvat.\n• Lisää oma Gemini API -avaimesi kohdassa Asetukset. Se tallennetaan vain Home Assistantiin eikä sitä koskaan lähetetä takaisin selaimeen.\n• Ennen lähettämistä tarkistusikkuna näyttää tarkalleen, mitä lähtee. Voit muokata tekstiä vapaasti tai peruuttaa.\n• Teksti- ja kuvamallin valitset itse luettelosta."
  },
  {
   "t": "Korttien ulkoasu",
   "p": "Korttien ulkoasua ohjataan kolmella tasolla, ja suppein voittaa: teema, korttityyppi ja yksittäinen kortti.\n• Aseta pyöristys, läpinäkyvyys, reunus ja animaatiot, kuten lumi, liekit tai pulssi.\n• Esimerkki: anna kaikille kelloille liekit ja anna muiden seurata teemaa."
  },
  {
   "t": "Automaattiset teemat ja profiilit",
   "p": "Automaattiset teemat vaihtavat teemaa sääntöjen mukaan. Ensimmäinen täsmäävä sääntö voittaa.\n• Säännöt on tehtävissä kellonajalle, auringolle (päivä/yö), säälle, vuodenajalle, entiteetin tilalle ja käyttäjälle.\n• Teema ei vaihdu, kun muokkaat tai ikkuna on auki.\nProfiili koskee vain tätä näyttöä tai selainta (Omat valinnat > Tämä laite).\n• Jokaisella profiililla voi olla oma teema, korttien vähimmäisleveys ja omat näkyvät näkymät.\n• Kioskitila piilottaa valikkorivin ja pitää näytön hereillä. Näytönsäästäjä näyttää kellon valitun joutoajan jälkeen.\n• Sääntötyypit Päivämäärä (alkaen ja asti, KK-PP) ja Juhla (joulu, uusivuosi, pääsiäinen, juhannus, halloween, syntymäpäivä) laskevat oikean päivän joka vuosi, esimerkiksi pääsiäisen ja juhannuksen. Painike Lisää vuodenajat ja juhlat luo valmiin paketin."
  },
  {
   "t": "Ohjaus automaatioista",
   "p": "Integraatio luo entiteettejä ja palveluita, joita automaatiot voivat käyttää.\n• select.navet_dash_tema vaihtaa teeman kaikilla näytöillä.\n• select.navet_dash_tema_<profiili> vaihtaa vain yhden profiilin, esimerkiksi keittiötabletin.\n• Arvo auto palauttaa ohjauksen säännöille.\n• Palvelu navet_dash.set_theme ottaa arvot theme ja valinnaisen profile.\n• Palvelu navet_dash.set_dashboard_theme asettaa Navet-teeman tavalliselle Home Assistant -kojelaudalle (theme ja dashboard; theme: none poistaa sen).\nAvaa Navet Dash ylläpitäjänä kerran, kun olet lisännyt teemoja tai profiileja, jotta luettelot synkronoituvat."
  },
  {
   "t": "Vienti Home Assistantiin",
   "p": "Navet-teemaa voi käyttää tavallisena Home Assistant -teemana.\n• Valitse Vie teema-asetuksissa.\n• Voit käyttää teemaa yleisesti tai yksittäisellä kojelaudalla (teema asetetaan kaikille kojelaudan näkymille).\n• Tämä edellyttää, että configuration.yaml lataa teemat kansiosta, esimerkiksi frontend: themes: !include_dir_merge_named themes. Navet Dash lukee tiedostosi ja käyttää samaa kansiota, joka sinulla jo on.\n• Jos teemaa ei ladata, ikkuna näyttää kansion, include-tyypin ja mahdolliset rikkinäiset YAML-tiedostot."
  },
  {
   "t": "Teemojen hallinta ja kirjasto",
   "p": "Teemanhallinta antaa sinulle hallinnan kaikkiin tallennettuihin teemoihin.\n• Näet koot, voit poistaa useita kerralla ja viedä yksittäisiä teemoja jaettaviksi tiedostoiksi.\n• Tuo teemoja tiedostosta tai linkistä .json-tiedostoon. Mitään ei lisätä ennen kuin valitset.\n• Teemojen suuret kuvat vievät eniten tilaa. Poista käyttämättömät."
  },
  {
   "t": "Kumoa, versiot ja varmuuskopiot",
   "p": "Muokkaustilassa voit kumota virheet.\n• Ctrl+Z kumoaa ja Ctrl+Y tekee uudelleen, tai käytä työkalurivin painikkeita.\n• Versiot tallennetaan automaattisesti muutosten yhteydessä (enintään 30 minuutin välein, 20 viimeisintä säilyy). Voit myös tallentaa nimetyn version ja palauttaa minkä tahansa. Ennen palautusta oleva tila tallennetaan ensin.\n• Varmuuskopio tallennetaan päivittäin config-kansion navet_dash_backups-kansioon."
  },
  {
   "t": "Tekoälyasettelu",
   "p": "Gemini voi ehdottaa näkymiä ja kortteja kodillesi.\n• Näet ja voit muokata tarkalleen, mitä lähetetään: ohjeen ja laitteidesi luettelon (nimi ja tunniste alueittain).\n• Ehdotus näytetään ensin. Valitset lisättävät näkymät, eikä mitään olemassa olevaa poisteta."
  },
  {
   "t": "Navet Studio",
   "p": "Studio on laboratorio kojelautojen rakentamiseen ja kokeiluun koskematta oikeaan.\n• Luo tyhjä laboratorio demodatalla tai laboratorio, joka peilaa oikeaa kotiasi.\n• Esikatsele puhelimen tai tabletin koossa ja vertaa kahta teemaa vierekkäin.\n• Vie valmiit laboratoriot oikeaan Lovelace-kojelautaan tai Navet Dashiin.\n• Studio näkyy sivupalkissa ja sen voi sammuttaa kohdassa Määritä."
  },
  {
   "t": "Saavutettavuus",
   "p": "Kohdassa Omat valinnat > Saavutettavuus asetat tekstin koon, korkean kontrastin ja vähemmän liikettä. Valinnat koskevat vain sinua tässä selaimessa."
  },
  {
   "t": "Vianetsintä",
   "p": "• Teeman vienti ei toimi: avaa vientiikkuna ja lue vianetsintä. Rikkinäinen YAML-tiedosto teemakansiossa estää kaikkien teemojen latauksen.\n• Gemini ei vastaa: tarkista API-avain ja että valittu malli on olemassa. Tyhjät vastaukset yritetään automaattisesti uudelleen kerran.\n• Automaatioiden entiteetit puuttuvat: avaa Navet Dash kerran ylläpitäjänä.\n• Jokin näyttää väärältä päivityksen jälkeen: lataa sivu uudelleen painamalla Ctrl+Shift+R.\n• Asettelu meni pieleen: käytä Kumoa tai palauta aiempi versio."
  },
  {
   "t": "Vapaa alue, 3D ja pallo",
   "p": "Ota Vapaa alue käyttöön näkymän asetuksista, niin näkymästä tulee kangas, jolle kortit voi sijoittaa minne haluat.\n• Vedä korttia siirtääksesi sitä. Oikean alakulman kahva muuttaa kokoa ja sen yläpuolella oleva piste kiertää korttia. Alt estää kohdistumisen ruudukkoon.\n• 3D ja muoto -painikkeessa on säätimet kiertoon, kallistukseen eteen tai taakse, sivujen kiertoon niin että vasen puoli on syvemmällä kuin oikea, syvyyteen, vinoutukseen, peilaukseen ja kokoon.\n• Muoto voi olla pyöristetty, pilleri, ympyrä, läiskä, kuusikulmio, vinoneliö, kolmio, nuoli, tähti tai oma monikulmio.\n• Järjestä 3D:ssä antaa valmiita asetteluja: ruudukko, kaskadi, kaari, karuselli tai satunnainen.\n• Näkymän asetuksilla säädetään perspektiiviä, alueen leveyttä ja koko alueen kallistusta.\n• Pallo (3D) -korttityyppi asettaa entiteettisi pallon ympärille. Vedä pyörittääksesi sitä mihin suuntaan tahansa ja napauta entiteettiä saadaksesi lisätietoja.\n• Korttien taustan sumennus voi lakata toimimasta 3D:ssä joissakin selaimissa.\n• 3D-malli (Gemini): lisää kortti painikkeella Lisää 3D-malli. Kuvaa esine, esim. auto. Lähetettävä teksti näytetään ja sitä voi muokata ensin. Gemini rakentaa yksinkertaisen mallin osista (vähän yksityiskohtia, ei valokuvamainen), jota voi pyörittää. Yhdistä jokainen entiteetti mallin pisteeseen.\n• Ulkoasun lukeminen: Teemoissa paina Lue ulkoasu kojelaudasta. Valitse kojelauta ja näkymä. Se avataan näkymättömästi paikallisesti ja värit, pyöristys, reuna ja varjo tulevat omaksi teemaksi, jota voit säätää. Mitään ei lähetetä. Kuvat, card-mod ja erikoiskortit eivät tule mukaan.\n• Ponnahdukset: Teemoissa paina Ponnahdukset. Lisää hahmoja, jotka kulkevat ruudun poikki, ponnahdusruutuja puhekuplalla ja koristeita kulmiin. Valitse emoji tai oma kuva. Ohjaa päivämäärällä ja säännöillä (kellonaika, aurinko, sää, vuodenaika, päivämäärä, juhlapyhä, entiteetti) tai käynnistä itse. Automaatiot: palvelut navet_dash.show_popup, hide_popups ja set_popup_enabled. Näkyy kaikilla kojelaudoilla. Ponnahduskuvat: valitse sisäänrakennettu hahmo, emoji, oma kuva tai Navetissa luotu kuva. Zoomauksessa kuvaa voi zoomata pisteeseen ja animoida sekunneissa. Tekstissä valitse puhekupla, tekstirivi, vierivä teksti, kirjoituskone, aaltoileva tai sykkivä teksti. Teksti voi tulla entiteetistä ({state}, {name}, {unit}) ja päivittyy näkyessään."
  }
 ],
 "nb": [
  {
   "t": "Kom i gang",
   "p": "Navet Dash bygger et dashboard for deg av det Home Assistant allerede vet: enheter grupperes etter område og type, og kortene velges automatisk.\n• Blyanten i menylinjen slår på redigering (administratorer).\n• Paletten åpner temaer, tannhjulet innstillinger og personikonet Mine valg.\n• Søkefeltet øverst filtrerer kortene i visningen du ser på."
  },
  {
   "t": "Visninger og kort",
   "p": "I redigeringsmodus kan du legge til, flytte, skjule og fjerne kort og visninger.\n• Dra et kort for å flytte det. Dra i hjørnehåndtaket nede til høyre for å endre bredde og høyde.\n• Verktøyknappene på kortet åpner innstillinger for navn, type, ikon, bredde og høyde.\n• Skjulte enheter finner du igjen under Skjulte i innstillingene.\n• Korttyper omfatter blant annet lys, klima, media, kamera, diagram, kalender, kamerarutenett, diagram med flere serier, kart og energi."
  },
  {
   "t": "Temaer",
   "p": "Under paletten velger du blant ferdige temaer, for eksempel retrospill, eventyr, cyberby, valseverket og vinterland.\n• Et tema styrer farger, skrifttyper, avrunding, bakgrunn, bevegelige figurer og effekter.\n• Du kan lage egne temaer og endre dem fritt.\n• Effekter kan slås av under Mine valg > Tilgjengelighet hvis de forstyrrer.\n• Det finnes ti årstids- og høytidstemaer med tegnede scener og figurer: Sommerdag, Vintereventyr, Vårdagen, Høstskogen, Julestemning, Påskeglede, Halloweenkvelden, Midtsommer, Bursdagsfest og Nyttårsaften."
  },
  {
   "t": "Gemini og AI-temaer",
   "p": "Navet Dash kan la Gemini bygge et helt tema ut fra en beskrivelse: farger, bakgrunn, figurer og på ønske bilder.\n• Legg inn din egen Gemini API-nøkkel under Innstillinger. Den lagres bare i Home Assistant og sendes aldri tilbake til nettleseren.\n• Før noe sendes, viser en gjennomgangsrute nøyaktig hva som sendes. Du kan endre teksten fritt eller avbryte.\n• Tekst- og bildemodell velger du selv i listen."
  },
  {
   "t": "Kortutseende",
   "p": "Utseendet på kortene styres på tre nivåer, og det smaleste vinner: temaet, korttypen og det enkelte kortet.\n• Still inn avrunding, gjennomsiktighet, kantlinje og animasjoner som snø, flammer eller puls.\n• Eksempel: gi alle klokker flammer, men la resten følge temaet."
  },
  {
   "t": "Automatiske temaer og profiler",
   "p": "Automatiske temaer bytter tema etter regler. Første regel som passer vinner.\n• Det finnes regler for klokkeslett, sol (dag/natt), vær, årstid, en entitets tilstand og bruker.\n• Temaet byttes ikke mens du redigerer eller har en dialog åpen.\nEn profil gjelder bare denne skjermen eller nettleseren (Mine valg > Denne enheten).\n• Hver profil kan ha eget tema, minste kortbredde og egne synlige visninger.\n• Kioskmodus skjuler menylinjen og holder skjermen våken. Skjermspareren viser en klokke etter valgt tid uten aktivitet.\n• Regeltypene Dato (fra og til, MM-DD) og Høytid (jul, nyttår, påske, midtsommer, halloween, bursdag) regner ut riktig dag hvert år, for eksempel påske og midtsommer. Knappen Legg til årstider og høytider lager en ferdig pakke."
  },
  {
   "t": "Styre fra automasjoner",
   "p": "Integrasjonen lager entiteter og tjenester som automasjoner kan bruke.\n• select.navet_dash_tema endrer temaet på alle skjermer.\n• select.navet_dash_tema_<profil> endrer bare én profil, for eksempel kjøkkenbrettet.\n• Verdien auto gir kontrollen tilbake til reglene.\n• Tjenesten navet_dash.set_theme tar theme og valgfri profile.\n• Tjenesten navet_dash.set_dashboard_theme setter et Navet-tema på et vanlig Home Assistant-dashboard (theme og dashboard; theme: none fjerner det).\nÅpne Navet Dash som administrator én gang etter at du har lagt til temaer eller profiler, så synkroniseres listene."
  },
  {
   "t": "Eksportere til Home Assistant",
   "p": "Et Navet-tema kan brukes som et vanlig Home Assistant-tema.\n• Velg Eksporter under temainnstillingene.\n• Du kan bruke temaet generelt eller på ett enkelt dashboard (temaet settes på alle visninger i det dashboardet).\n• Det krever at configuration.yaml leser temaer fra en mappe, for eksempel frontend: themes: !include_dir_merge_named themes. Navet Dash leser filen din og bruker samme mappe som du allerede har.\n• Hvis temaet ikke lastes, viser dialogen mappe, include-type og eventuelle ødelagte YAML-filer."
  },
  {
   "t": "Administrere temaer og bibliotek",
   "p": "Temabehandleren gir deg kontroll over alle lagrede temaer.\n• Se størrelser, slett flere om gangen og eksporter enkelttemaer som filer du kan dele.\n• Importer temaer fra en fil eller fra en lenke til en .json-fil. Ingenting legges til før du velger.\n• Store bilder i temaer tar mest plass. Slett de du ikke bruker."
  },
  {
   "t": "Angre, versjoner og sikkerhetskopier",
   "p": "Du kan angre feil i redigeringsmodus.\n• Ctrl+Z angrer og Ctrl+Y gjør om, eller bruk knappene i verktøylinjen.\n• Versjoner lagres automatisk når du endrer (høyst hvert 30. minutt, de 20 siste beholdes). Du kan også lagre en versjon med eget navn og gjenopprette hvilken som helst. Det som finnes før gjenoppretting lagres først.\n• En sikkerhetskopi lagres daglig i mappen navet_dash_backups i config."
  },
  {
   "t": "AI-layout",
   "p": "Gemini kan foreslå visninger og kort for hjemmet ditt.\n• Du ser og kan endre nøyaktig hva som sendes: instruksjonen og listen over enhetene dine (navn og id per område).\n• Forslaget vises først. Du velger hvilke visninger som legges til, og ingenting du har fra før fjernes."
  },
  {
   "t": "Navet Studio",
   "p": "Studio er et laboratorium for å bygge og prøve dashboards uten å røre det ekte.\n• Lag et tomt laboratorium med demodata eller et som speiler ditt ekte hjem.\n• Forhåndsvis i telefon- eller nettbrettstørrelse og sammenlign to temaer side om side.\n• Eksporter ferdige laboratorier til et ekte Lovelace-dashboard eller til Navet Dash.\n• Studio vises i sidemenyen og kan slås av under Konfigurer."
  },
  {
   "t": "Tilgjengelighet",
   "p": "Under Mine valg > Tilgjengelighet stiller du inn tekststørrelse, høy kontrast og mindre bevegelse. Valgene gjelder bare deg, i denne nettleseren."
  },
  {
   "t": "Feilsøking",
   "p": "• Temaeksport fungerer ikke: åpne eksportdialogen og les feilsøkingen. En ødelagt YAML-fil i temamappen stopper innlastingen av alle temaer.\n• Gemini svarer ikke: kontroller API-nøkkelen og at valgt modell finnes. Tomme svar forsøkes automatisk på nytt én gang.\n• Entiteter for automasjoner mangler: åpne Navet Dash som administrator én gang.\n• Noe ser feil ut etter en oppdatering: last siden på nytt med Ctrl+Shift+R.\n• Layouten gikk galt: bruk Angre eller gjenopprett en tidligere versjon."
  },
  {
   "t": "Fri flate, 3D og globus",
   "p": "Slå på Fri flate i visningsinnstillingene, så blir visningen en duk der kortene plasseres hvor du vil.\n• Dra et kort for å flytte det. Håndtaket nede til høyre endrer størrelse og prikken over det vrir kortet. Hold Alt for å slippe magnetiske steg.\n• Knappen 3D og form gir regulatorer for vridning, tipping fremover eller bakover, vridning av sidene slik at venstre ligger dypere enn høyre, dybde, skjevstilling, speilvending og størrelse.\n• Formen kan være avrundet, pille, sirkel, blob, sekskant, rombe, trekant, pil, stjerne eller en egen polygon.\n• Ordne i 3D gir ferdige oppstillinger: rutenett, kaskade, bue, karusell eller tilfeldig.\n• Visningsinnstillingene styrer perspektivet, flatens bredde og en tipping av hele flaten.\n• Korttypen Globus (3D) legger entitetene dine rundt en kule. Dra for å rotere den i alle retninger og trykk på en entitet for mer informasjon.\n• Bakgrunnsuskarphet på kort kan slutte å virke i 3D i noen nettlesere.\n• 3D-modell (Gemini): legg til kortet med knappen Legg til 3D-modell. Beskriv en gjenstand, f.eks. en bil. Teksten som sendes vises og kan endres først. Gemini bygger en enkel modell av deler (lite detaljer, ikke fotorealistisk) som du kan vri. Koble hver entitet til et punkt på modellen.\n• Les inn utseende: i Temaer, trykk Les inn utseende fra dashbord. Velg dashbord og visning. Det åpnes usynlig lokalt og farger, rundning, kantlinje og skygge blir et eget tema du kan justere. Ingenting sendes. Bilder, card-mod og spesialkort følger ikke med.\n• Popups: under Temaer, trykk Popups. Legg til figurer som går over skjermen, popup-bokser med snakkeboble og dekorer i hjørner. Velg emoji eller eget bilde. Styr med dato og regler (klokkeslett, sol, vær, årstid, dato, høytid, entitet) eller kjør selv. Automasjoner: tjenestene navet_dash.show_popup, hide_popups og set_popup_enabled. Vises på alle dashbord. Popup-bilder: velg innebygd figur, emoji, eget bilde eller et bilde laget i Navet. Under Zoom kan bildet zoomes mot et punkt og animeres over et antall sekunder. Under Tekst til bildet velger du snakkeboble, tekstlinje, rullende tekst, skrivemaskin, bølgende eller pulserende tekst. Teksten kan hentes fra en entitet med {state}, {name}, {unit} og oppdateres mens den vises."
  }
 ],
 "da": [
  {
   "t": "Kom i gang",
   "p": "Navet Dash bygger et dashboard til dig ud fra det, Home Assistant allerede ved: enheder grupperes efter område og type, og kortene vælges automatisk.\n• Blyanten i menulinjen slår redigering til (administratorer).\n• Paletten åbner temaer, tandhjulet indstillinger og personikonet Mine valg.\n• Søgefeltet øverst filtrerer kortene i den visning, du ser."
  },
  {
   "t": "Visninger og kort",
   "p": "I redigeringstilstand kan du tilføje, flytte, skjule og fjerne kort og visninger.\n• Træk et kort for at flytte det. Træk i hjørnehåndtaget nederst til højre for at ændre bredde og højde.\n• Værktøjsknapperne på kortet åbner indstillinger for navn, type, ikon, bredde og højde.\n• Skjulte enheder finder du igen under Skjulte i indstillingerne.\n• Korttyper omfatter blandt andet lys, klima, medie, kamera, diagram, kalender, kamerarutenet, diagram med flere serier, kort og energi."
  },
  {
   "t": "Temaer",
   "p": "Under paletten vælger du blandt de færdige temaer, for eksempel retrospil, eventyr, cyberby, valseværket og vinterland.\n• Et tema styrer farver, skrifttyper, afrunding, baggrund, bevægelige figurer og effekter.\n• Du kan oprette egne temaer og ændre dem frit.\n• Effekter kan slås fra under Mine valg > Tilgængelighed, hvis de forstyrrer.\n• Der findes ti årstids- og højtidstemaer med tegnede scener og figurer: Sommerdag, Vintereventyr, Forårsdag, Efterårsskoven, Julestemning, Påskeglæde, Halloweenaftenen, Sankthans, Fødselsdagsfest og Nytårsaften."
  },
  {
   "t": "Gemini og AI-temaer",
   "p": "Navet Dash kan lade Gemini bygge et helt tema ud fra en beskrivelse: farver, baggrund, figurer og på ønske billeder.\n• Indtast din egen Gemini API-nøgle under Indstillinger. Den gemmes kun i Home Assistant og sendes aldrig tilbage til browseren.\n• Før noget sendes, viser en gennemgangsdialog præcis, hvad der sendes. Du kan ændre teksten frit eller annullere.\n• Tekst- og billedmodel vælger du selv på listen."
  },
  {
   "t": "Kortudseende",
   "p": "Kortenes udseende styres på tre niveauer, og det smalleste vinder: temaet, korttypen og det enkelte kort.\n• Indstil afrunding, gennemsigtighed, kant og animationer som sne, flammer eller puls.\n• Eksempel: giv alle ure flammer, men lad resten følge temaet."
  },
  {
   "t": "Automatiske temaer og profiler",
   "p": "Automatiske temaer skifter tema efter regler. Den første regel, der passer, vinder.\n• Der findes regler for klokkeslæt, sol (dag/nat), vejr, årstid, en entitets tilstand og bruger.\n• Temaet skifter ikke, mens du redigerer eller har en dialog åben.\nEn profil gælder kun denne skærm eller browser (Mine valg > Denne enhed).\n• Hver profil kan have eget tema, mindste kortbredde og egne synlige visninger.\n• Kioskfunktion skjuler menulinjen og holder skærmen vågen. Pauseskærmen viser et ur efter den valgte inaktivitetstid.\n• Regeltyperne Dato (fra og til, MM-DD) og Højtid (jul, nytår, påske, midtsommer, halloween, fødselsdag) beregner den rigtige dag hvert år, for eksempel påske og midtsommer. Knappen Tilføj årstider og højtider laver en færdig pakke."
  },
  {
   "t": "Styr fra automationer",
   "p": "Integrationen opretter entiteter og tjenester, som automationer kan bruge.\n• select.navet_dash_tema ændrer temaet på alle skærme.\n• select.navet_dash_tema_<profil> ændrer kun én profil, for eksempel køkkentabletten.\n• Værdien auto giver kontrollen tilbage til reglerne.\n• Tjenesten navet_dash.set_theme tager theme og valgfri profile.\n• Tjenesten navet_dash.set_dashboard_theme sætter et Navet-tema på et almindeligt Home Assistant-dashboard (theme og dashboard; theme: none fjerner det).\nÅbn Navet Dash som administrator én gang, efter at du har tilføjet temaer eller profiler, så listerne synkroniseres."
  },
  {
   "t": "Eksportér til Home Assistant",
   "p": "Et Navet-tema kan bruges som et almindeligt Home Assistant-tema.\n• Vælg Eksportér under temaindstillingerne.\n• Du kan bruge temaet generelt eller på ét enkelt dashboard (temaet sættes på alle visninger i det dashboard).\n• Det kræver, at configuration.yaml indlæser temaer fra en mappe, for eksempel frontend: themes: !include_dir_merge_named themes. Navet Dash læser din fil og bruger den samme mappe, du allerede har.\n• Hvis temaet ikke indlæses, viser dialogen mappe, include-type og eventuelle ødelagte YAML-filer."
  },
  {
   "t": "Administrer temaer og bibliotek",
   "p": "Temahåndteringen giver dig kontrol over alle gemte temaer.\n• Se størrelser, slet flere ad gangen og eksportér enkelte temaer som filer til deling.\n• Importér temaer fra en fil eller fra et link til en .json-fil. Intet tilføjes, før du vælger.\n• Store billeder i temaer fylder mest. Slet dem, du ikke bruger."
  },
  {
   "t": "Fortryd, versioner og sikkerhedskopier",
   "p": "Du kan fortryde fejl i redigeringstilstand.\n• Ctrl+Z fortryder og Ctrl+Y gentager, eller brug knapperne i værktøjslinjen.\n• Versioner gemmes automatisk, når du ændrer (højst hvert 30. minut, de 20 seneste beholdes). Du kan også gemme en version med eget navn og gendanne en hvilken som helst. Det, der findes før gendannelse, gemmes først.\n• En sikkerhedskopi gemmes dagligt i mappen navet_dash_backups i din config."
  },
  {
   "t": "AI-layout",
   "p": "Gemini kan foreslå visninger og kort til dit hjem.\n• Du ser og kan ændre præcis, hvad der sendes: instruktionen og listen over dine enheder (navn og id pr. område).\n• Forslaget vises først. Du vælger, hvilke visninger der tilføjes, og intet, du allerede har, fjernes."
  },
  {
   "t": "Navet Studio",
   "p": "Studio er et laboratorium til at bygge og afprøve dashboards uden at røre det rigtige.\n• Opret et tomt laboratorium med demodata eller et, der spejler dit rigtige hjem.\n• Forhåndsvis i telefon- eller tabletstørrelse og sammenlign to temaer side om side.\n• Eksportér færdige laboratorier til et rigtigt Lovelace-dashboard eller til Navet Dash.\n• Studio vises i sidemenuen og kan slås fra under Konfigurér."
  },
  {
   "t": "Tilgængelighed",
   "p": "Under Mine valg > Tilgængelighed indstiller du tekststørrelse, høj kontrast og mindre bevægelse. Valgene gælder kun dig, i denne browser."
  },
  {
   "t": "Fejlfinding",
   "p": "• Temaeksport virker ikke: åbn eksportdialogen og læs fejlfindingen. En ødelagt YAML-fil i temamappen stopper indlæsningen af alle temaer.\n• Gemini svarer ikke: kontrollér API-nøglen, og at den valgte model findes. Tomme svar forsøges automatisk igen én gang.\n• Entiteter til automationer mangler: åbn Navet Dash som administrator én gang.\n• Noget ser forkert ud efter en opdatering: genindlæs siden med Ctrl+Shift+R.\n• Layoutet gik galt: brug Fortryd eller gendan en tidligere version."
  },
  {
   "t": "Fri flade, 3D og globus",
   "p": "Slå Fri flade til i visningsindstillingerne, så bliver visningen en lærred, hvor kortene placeres hvor du vil.\n• Træk et kort for at flytte det. Håndtaget nederst til højre ændrer størrelse, og prikken over det drejer kortet. Hold Alt for at undgå magnetiske trin.\n• Knappen 3D og form giver skydere til drejning, vipning frem eller tilbage, drejning af siderne så venstre ligger dybere end højre, dybde, skævstilling, spejlvending og størrelse.\n• Formen kan være afrundet, pille, cirkel, blob, sekskant, rombe, trekant, pil, stjerne eller en egen polygon.\n• Arranger i 3D giver færdige opstillinger: gitter, kaskade, bue, karrusel eller tilfældig.\n• Visningsindstillingerne styrer perspektivet, fladens bredde og en vipning af hele fladen.\n• Korttypen Globus (3D) lægger dine entiteter rundt om en kugle. Træk for at dreje den i alle retninger, og tryk på en entitet for mere information.\n• Baggrundsslør på kort kan holde op med at virke i 3D i nogle browsere.\n• 3D-model (Gemini): tilføj kortet med knappen Tilføj 3D-model. Beskriv en genstand, fx en bil. Teksten der sendes vises og kan ændres først. Gemini bygger en enkel model af dele (lidt detaljer, ikke fotorealistisk), som du kan dreje. Forbind hver entitet med et punkt på modellen.\n• Indlæs udseende: i Temaer, tryk Indlæs udseende fra dashboard. Vælg dashboard og visning. Det åbnes usynligt lokalt, og farver, afrunding, kant og skygge bliver til et eget tema, du kan justere. Intet sendes. Billeder, card-mod og specialkort følger ikke med.\n• Popups: under Temaer, tryk Popups. Tilføj figurer, der går hen over skærmen, popup-bokse med talebobbel og dekorer i hjørner. Vælg emoji eller eget billede. Styr med dato og regler (klokkeslæt, sol, vejr, årstid, dato, højtid, entitet) eller kør selv. Automationer: tjenesterne navet_dash.show_popup, hide_popups og set_popup_enabled. Vises på alle dashboards. Popup-billeder: vælg indbygget figur, emoji, eget billede eller et billede lavet i Navet. Under Zoom kan billedet zoomes mod et punkt og animeres over et antal sekunder. Under Tekst til billedet vælger du talebobbel, tekstlinje, rullende tekst, skrivemaskine, bølgende eller pulserende tekst. Teksten kan hentes fra en entitet med {state}, {name}, {unit} og opdateres, mens den vises."
  }
 ],
 "es": [
  {
   "t": "Primeros pasos",
   "p": "Navet Dash construye un panel con lo que Home Assistant ya sabe: los dispositivos se agrupan por área y tipo, y las tarjetas se eligen automáticamente.\n• El lápiz de la barra de menú activa la edición (administradores).\n• La paleta abre los temas, el engranaje los ajustes y el icono de persona Mis opciones.\n• El cuadro de búsqueda superior filtra las tarjetas de la vista actual."
  },
  {
   "t": "Vistas y tarjetas",
   "p": "En modo de edición puedes añadir, mover, ocultar y eliminar tarjetas y vistas.\n• Arrastra una tarjeta para moverla. Arrastra el tirador de la esquina inferior derecha para cambiar ancho y alto.\n• Los botones de herramientas de la tarjeta abren los ajustes de nombre, tipo, icono, ancho y alto.\n• Las entidades ocultas se recuperan en Ocultas, dentro de los ajustes.\n• Los tipos de tarjeta incluyen luz, clima, multimedia, cámara, gráfico, calendario, cuadrícula de cámaras, gráfico con varias series, mapa y energía."
  },
  {
   "t": "Temas",
   "p": "Bajo la paleta eliges entre los temas ya hechos, por ejemplo videojuego retro, aventura, ciudad cíber, laminador y tierra de invierno.\n• Un tema controla colores, fuentes, redondeo, fondo, figuras en movimiento y efectos.\n• Puedes crear tus propios temas y modificarlos libremente.\n• Los efectos se pueden desactivar en Mis opciones > Accesibilidad si molestan.\n• Hay diez temas de estaciones y festividades con escenas y figuras dibujadas: Día de verano, Cuento de invierno, Día de primavera, Bosque de otoño, Ambiente navideño, Alegría de Pascua, Noche de Halloween, Solsticio de verano, Fiesta de cumpleaños y Nochevieja."
  },
  {
   "t": "Gemini y temas con IA",
   "p": "Navet Dash puede dejar que Gemini construya un tema completo a partir de una descripción: colores, fondo, figuras y, si quieres, imágenes.\n• Introduce tu propia clave API de Gemini en Ajustes. Se guarda solo en Home Assistant y nunca se devuelve al navegador.\n• Antes de enviar nada, un cuadro de revisión muestra exactamente lo que se envía. Puedes editar el texto libremente o cancelar.\n• Tú eliges los modelos de texto e imagen en la lista."
  },
  {
   "t": "Aspecto de las tarjetas",
   "p": "El aspecto de las tarjetas se controla en tres niveles y gana el más específico: el tema, el tipo de tarjeta y la tarjeta individual.\n• Ajusta redondeo, transparencia, borde y animaciones como nieve, llamas o pulso.\n• Ejemplo: da llamas a todos los relojes y deja que el resto siga el tema."
  },
  {
   "t": "Temas automáticos y perfiles",
   "p": "Los temas automáticos cambian de tema según reglas. Gana la primera regla que coincide.\n• Hay reglas para la hora, el sol (día/noche), el tiempo, la estación, el estado de una entidad y el usuario.\n• El tema no cambia mientras editas o hay un diálogo abierto.\nUn perfil se aplica solo a esta pantalla o navegador (Mis opciones > Este dispositivo).\n• Cada perfil puede tener su propio tema, ancho mínimo de tarjeta y vistas visibles.\n• El modo quiosco oculta la barra de menú y mantiene la pantalla encendida. El salvapantallas muestra un reloj tras el tiempo de inactividad elegido.\n• Los tipos de regla Fecha (desde y hasta, MM-DD) y Festividad (Navidad, Año Nuevo, Pascua, solsticio de verano, Halloween, cumpleaños) calculan el día correcto cada año, por ejemplo Pascua y el solsticio. El botón Añadir estaciones y festividades crea un conjunto listo."
  },
  {
   "t": "Controlar desde automatizaciones",
   "p": "La integración crea entidades y servicios que las automatizaciones pueden usar.\n• select.navet_dash_tema cambia el tema en todas las pantallas.\n• select.navet_dash_tema_<perfil> cambia solo un perfil, por ejemplo la tableta de la cocina.\n• El valor auto devuelve el control a las reglas.\n• El servicio navet_dash.set_theme recibe theme y un profile opcional.\n• El servicio navet_dash.set_dashboard_theme aplica un tema Navet a un panel normal de Home Assistant (theme y dashboard; theme: none lo quita).\nAbre Navet Dash como administrador una vez después de añadir temas o perfiles para que las listas se sincronicen."
  },
  {
   "t": "Exportar a Home Assistant",
   "p": "Un tema Navet se puede usar como tema normal de Home Assistant.\n• Elige Exportar en los ajustes del tema.\n• Puedes usar el tema de forma general o en un panel concreto (el tema se aplica a todas las vistas de ese panel).\n• Requiere que configuration.yaml cargue los temas desde una carpeta, por ejemplo frontend: themes: !include_dir_merge_named themes. Navet Dash lee tu archivo y usa la misma carpeta que ya tienes.\n• Si el tema no se carga, el diálogo muestra la carpeta, el tipo de include y los archivos YAML rotos, si los hay."
  },
  {
   "t": "Gestionar temas y biblioteca",
   "p": "El gestor de temas te da control sobre todos los temas guardados.\n• Ve los tamaños, elimina varios a la vez y exporta temas individuales como archivos para compartir.\n• Importa temas desde un archivo o desde un enlace a un archivo .json. No se añade nada hasta que elijas.\n• Las imágenes grandes en los temas ocupan más espacio. Elimina las que no uses."
  },
  {
   "t": "Deshacer, versiones y copias de seguridad",
   "p": "Puedes deshacer errores en modo de edición.\n• Ctrl+Z deshace y Ctrl+Y rehace, o usa los botones de la barra de herramientas.\n• Las versiones se guardan automáticamente al cambiar (como máximo cada 30 minutos, se conservan las 20 últimas). También puedes guardar una versión con nombre y restaurar cualquiera. Lo que hay antes de restaurar se guarda primero.\n• Cada día se guarda una copia de seguridad en la carpeta navet_dash_backups de tu config."
  },
  {
   "t": "Diseño con IA",
   "p": "Gemini puede sugerir vistas y tarjetas para tu casa.\n• Ves y puedes editar exactamente lo que se envía: la instrucción y la lista de tus dispositivos (nombre e id por área).\n• La sugerencia se muestra primero. Eliges qué vistas añadir y no se elimina nada de lo que ya tienes."
  },
  {
   "t": "Navet Studio",
   "p": "Studio es un laboratorio para construir y probar paneles sin tocar el real.\n• Crea un laboratorio vacío con datos de demostración o uno que refleje tu casa real.\n• Previsualiza en tamaño de teléfono o tableta y compara dos temas lado a lado.\n• Exporta los laboratorios terminados a un panel Lovelace real o a Navet Dash.\n• Studio aparece en la barra lateral y se puede desactivar en Configurar."
  },
  {
   "t": "Accesibilidad",
   "p": "En Mis opciones > Accesibilidad ajustas el tamaño del texto, el alto contraste y el menor movimiento. Las opciones se aplican solo a ti, en este navegador."
  },
  {
   "t": "Solución de problemas",
   "p": "• La exportación del tema no funciona: abre el diálogo de exportación y lee el diagnóstico. Un archivo YAML roto en la carpeta de temas impide cargar todos los temas.\n• Gemini no responde: comprueba la clave API y que el modelo elegido exista. Las respuestas vacías se reintentan una vez automáticamente.\n• Faltan las entidades para automatizaciones: abre Navet Dash como administrador una vez.\n• Algo se ve mal tras una actualización: recarga la página con Ctrl+Mayús+R.\n• El diseño salió mal: usa Deshacer o restaura una versión anterior."
  },
  {
   "t": "Lienzo libre, 3D y globo",
   "p": "Activa Lienzo libre en los ajustes de la vista y esta se convierte en un lienzo donde las tarjetas van donde quieras.\n• Arrastra una tarjeta para moverla. El tirador de abajo a la derecha cambia el tamaño y el punto de arriba la gira. Mantén Alt para evitar el ajuste a la cuadrícula.\n• El botón 3D y forma tiene controles de giro, inclinación hacia delante o atrás, giro de los lados para que la izquierda quede más profunda que la derecha, profundidad, sesgo, reflejo y tamaño.\n• La forma puede ser redondeada, píldora, círculo, mancha, hexágono, rombo, triángulo, flecha, estrella o un polígono propio.\n• Ordenar en 3D ofrece disposiciones listas: cuadrícula, cascada, arco, carrusel o al azar.\n• Los ajustes de la vista controlan la perspectiva, el ancho del lienzo y una inclinación de todo el lienzo.\n• El tipo de tarjeta Globo (3D) coloca tus entidades alrededor de una esfera. Arrastra para girarla en cualquier dirección y toca una entidad para ver más información.\n• El desenfoque de fondo de las tarjetas puede dejar de funcionar en 3D en algunos navegadores.\n• Modelo 3D (Gemini): añade la tarjeta con el botón Añadir modelo 3D. Describe un objeto, p. ej. un coche. El texto que se envía se muestra y se puede editar antes. Gemini construye un modelo sencillo con piezas (poco detalle, no fotorrealista) que puedes girar. Conecta cada entidad a un punto del modelo.\n• Importar aspecto: en Temas, pulsa Importar aspecto de un panel. Elige panel y vista. Se abre de forma invisible y local, y los colores, el redondeo, el borde y la sombra pasan a un tema propio que puedes ajustar. No se envía nada. Imágenes, card-mod y tarjetas especiales no se incluyen.\n• Popups: en Temas, pulsa Popups. Añade personajes que cruzan la pantalla, cuadros emergentes con globo de texto y decoraciones en las esquinas. Elige un emoji o tu propia imagen. Contrólalos por fecha y reglas (hora, sol, tiempo, estación, fecha, festivo, entidad) o ejecútalos tú. Automatizaciones: los servicios navet_dash.show_popup, hide_popups y set_popup_enabled. Se muestran en todos los paneles. Imágenes de popup: elige una figura integrada, emoji, tu propia imagen o una imagen creada en Navet. En Zoom la imagen se puede acercar hacia un punto y animar durante unos segundos. En Texto para la imagen elige globo, línea de texto, texto desplazable, máquina de escribir, texto ondulante o pulsante. El texto puede venir de una entidad con {state}, {name}, {unit} y se actualiza mientras se muestra."
  }
 ]
};
