# Ändringslogg

Varje version har en rubrik `## 3.8.0`. Texten under rubriken blir release-texten på GitHub.

## 3.7.1

- **Läs in utseende** visar nu alla paneler i sidomenyn, även de som integrationer lägger in och som inte är vanliga Lovelace-dashboards (markerade med panelens typ). Utseendet läses då av från det som visas och kan bli ungefärligt.
- Release och HACS: skripten körs med `bash`, `lovelace` som `after_dependencies`, ikon, licens och länkar i manifestet.

## 3.7.0

- **Läs in utseende från dashboard** (Teman): öppnar en vald dashboard och vy osynligt och lokalt, läser av färger, rundning, kantlinje, skugga och bakgrundsfärg och gör dem till ett eget tema som kan justeras och exporteras. Fungerar även för dashboards skapade av integrationer och för standarddashboarden.
- Inget skickas till Gemini eller någon annan. Bakgrundsbilder, card-mod-effekter och specialkort följer inte med.

## 3.6.0

- Nytt kort **3D-modell (Gemini)**: beskriv ett föremål (t.ex. en bil), Gemini bygger en enkel modell av delar som kan vridas fritt med fingret eller musen. Entiteter hänger på punkter på modellen och följer med när den roterar.
- Texten som skickas till Gemini visas i fält och kan ändras innan du skickar. Modellens JSON kan också klistras in eller tas bort.
- Modellen är stiliserad och låg i detalj, inte fotorealistisk. Kvaliteten beror på Gemini. Varje generering är en förfrågan på din egen API-nyckel.
- Knapp "Lägg till 3D-modell (Gemini)" i verktygsfältet. Kortet fungerar också på Fri yta.

## 3.5.0
- **Globens utseende:** yta som trådnät, enfärgad kula, animerat mönster (plasma, norrsken, lava, vågor, stjärnhimmel m.fl.), statiskt mönster eller egen bild (jordglobsbild). Pulserande sken, stjärnor i bakgrunden och banor med rörliga ljuspunkter.
- **Etiketter på globen:** egna färger för bakgrund, text, kant och "på"-färg per globkort, och en egen färg per entitet. Tomt värde följer huvudtemat.

## 3.4.1
- Egen knapp Lägg till glob (3D) i redigeringsraden. Globen finns också som korttyp Glob (3D) i Lägg till kort.

## 3.4.0
- **Fri yta (3D):** slå på i Vyinställningar. Kort placeras var som helst med dra och släpp, storlek med handtaget och vridning med pricken ovanför.
- **3D och form:** vridning i planet, lutning framåt och bakåt, sidorna vridna så vänster och höger ligger på olika djup, djup, snedställning, spegelvändning, och former (rundad, pill, cirkel, blob, sexhörning, romb, triangel, pil, stjärna, egen polygon).
- **Ordna i 3D:** rutnät, kaskad, båge, karusell eller slump. Perspektiv, ytans bredd och lutning av hela ytan ställs i Vyinställningar.
- **Glob (3D):** nytt kort som lägger entiteter över ett klot. Dra för att snurra åt alla håll, tryck på en entitet för mer information.
- Hjälpen har fått ett avsnitt om detta på alla språk.

## 3.3.8
- HA-tema: exporten skriver nu under modes: (dark eller light efter bakgrundens ljusstyrka), sätter panel- och tabellbakgrunder och några tillståndsfärger (ljus, brytare, värme, rullgardin, mediaspelare).

## 3.3.7
- Studio kan kopiera automatiska dashboards och strategi-dashboards (original-states, areas): dashboarden öppnas osynligt och det Home Assistant byggt läses av.

## 3.3.6
- Studio visar efter inläsning hur många vyer och kort som lästes in, hoppar över vyer som inte går att läsa och visar felet i klartext.

## 3.3.5
- Dashboardlistan (export och Studio) visar alla dashboards, även YAML-dashboards och de som bara finns som paneler.

## 3.3.4
- Inläsning av dashboard i Studio döljer inte längre fel. Automatiska dashboards får en tydlig förklaring.

## 3.3.3
- Automatiska dashboards (utan sparad konfiguration) kan också kopieras till Studio. Då byggs en översikt per område av dina riktiga enheter.

## 3.3.2
- Studio: nytt labb som kopia av en befintlig dashboard. Varje vy blir en vy och varje kort ett HA-kort du kan flytta, redigera och prova teman på. Skicka tillbaka med "Till en vanlig dashboard" (kryssa i Ersätt).

## 3.3.1
- Studio har nu samma exportdialog som Navet Dash (hela HA, enskild dashboard, temafil) och använder dina riktiga enheter. Du kan även välja en enskild vy i en dashboard.

## 3.3: årstider och högtider

- Tio nya teman med egenritade scener, rörliga figurer, effekter och egna kortutseenden: Sommardag, Vintersaga, Vårdagen, Höstskogen, Julstämning, Påskglädje, Halloweenkvällen, Midsommar, Födelsedagsfest och Nyårsafton.
- Nya regeltyper för automatiska teman: Datum (MM-DD till MM-DD) och Högtid (jul 20-26 dec, nyår 30 dec-2 jan, påsk skärtorsdag-annandag, midsommar fredag-lördag, halloween 25-31 okt, födelsedag på valt datum). Påsk och midsommar räknas ut varje år.
- Knappen Lägg till årstider och högtider skapar ett färdigt regelpaket (högtider först, sedan årstider).

## 3.2

- **Inbyggd hjälp** (frågetecknet i menyraden): 14 avsnitt, sökbar och på samma språk som du valt (sv, en, de, fi, nb, da, es). Texterna ligger i `frontend/helptext.js`.
- **Tema på en vanlig dashboard från automationer**: tjänsten `navet_dash.set_dashboard_theme` sätter ett Navet-tema på alla vyer i en vanlig Home Assistant-dashboard. Temat exporteras till Home Assistants teman vid behov, och `theme: none` tar bort det.

```yaml
action: navet_dash.set_dashboard_theme
data:
  dashboard: min-dashboard   # url-sökvägen, eller lovelace för standard
  theme: Nattväktaren
```

Dashboarden måste vara en sparad (redigerad) dashboard, inte automatisk eller YAML.

## 3.1: styr teman från automationer

Integrationen skapar val-entiteter som automationer kan sätta med vanliga Home Assistant-tjänster:

- `select.navet_dash_tema` gäller alla skärmar.
- `select.navet_dash_tema_<profil>` gäller bara en profil (en skärm, till exempel `select.navet_dash_tema_kok`).
- Värdet `auto` släpper tillbaka till panelens egna regler. Ett tema som en automation satt går före reglerna, och profilens val går före det gemensamma.
- Tjänsten `navet_dash.set_theme` tar `theme` (namn eller id, eller `auto`) och valfri `profile`.

```yaml
action: navet_dash.set_theme
data:
  theme: Nattväktaren
  profile: Kök
```

Listan med teman och profiler synkas när en administratör öppnar Navet Dash. Öppna panelen en gång efter uppdateringen och efter att du lagt till teman eller profiler.

## 3.0

- **Automatiska teman**: regler på klockslag, sol, väder, årstid, entitet eller användare. Första träffen vinner.
- **Enhetsprofiler**: varje skärm kan ha eget tema, kortbredd, vyer, kioskläge och skärmsläckare (Den här enheten).
- **Kioskläge och skärmsläckare**: döljer menyraden, håller skärmen vaken och visar klocka efter inaktivitet.
- **Fri layout**: dra i handtaget nere till höger på ett kort för att ändra bredd och höjd. Ångra och gör om (Ctrl+Z / Ctrl+Y).
- **Versioner och säkerhetskopior**: automatiska versioner (de 20 senaste) och en daglig kopia i `navet_dash_backups`.
- **AI-layout**: Gemini föreslår vyer och kort. Du ser och kan ändra exakt vad som skickas innan det går iväg.
- **Temabibliotek**: importera teman från en länk (.json).
- **Nya kort**: kalender, kamerarutnät, diagram med flera serier, karta och energi.
- **Studio**: förhandsvisning i telefon- och plattstorlek samt jämförelse av två teman.
- **Tillgänglighet**: textstorlek, hög kontrast och mindre rörelse, per användare.
- **Temaexport**: läser din configuration.yaml för att hitta rätt temamapp och visar felsökning om temat inte laddas.
