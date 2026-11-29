# Klinq · AccessGuard

**Toezicht op dossierinzage voor zorgorganisaties.**

AccessGuard controleert alle inzages in het EPD of ECD volgens NEN 7513, niet een steekproef. Alle verwerking gebeurt in de browser van de gebruiker; gegevens van patiënten en medewerkers gaan niet naar de leverancier.

- Website: https://koppe00.github.io/Accessguard/
- Applicatie: https://koppe00.github.io/Accessguard/app/

## Opbouw

| Pad | Inhoud |
|---|---|
| `/` en submappen | Marketingsite (statische HTML, geïndexeerd) |
| `/app/` | De applicatie AccessGuard (één bestand, `noindex`) |
| `/assets/` | Stijl, lettertypen (IBM Plex, OFL) en logo |
| `sitemap.xml`, `robots.txt` | Voor zoekmachines; `/app/` staat uitgesloten |

**Slotbout.** `app/index.html` bevat een Content Security Policy met `connect-src 'none'`: de browser weigert elke verbinding naar buiten. De app test dit bij het starten (tabblad Veiligheid) en logt geblokkeerde pogingen. De site heeft een eigen, iets ruimere policy (alleen eigen bestanden, geen verbindingen).

Bij een eigen domein: pas `BASE` aan in het buildscript en in `sitemap.xml`, `robots.txt` en de canonical-links.

Klinq is een handelsnaam van Koppelaar Informatieadvies (KvK 95233784). AccessGuard is in de pilotfase.

## Automatisch koppelen

Afwijkende exports koppelt AccessGuard zelf, zonder AI: met vaste regels (gedeelde codes tussen bestanden, vormen van kolommen) en het gedrag in de data (wie bekijkt de patiënten van een afdelingscode, wanneer en met welke reden komt een handeling voor). Elke beslissing krijgt het bewijs erbij; bij twijfel vraagt de app het de gebruiker. Alles gebeurt op de eigen computer.

## Structuurmelding

Lukt het koppelen niet goed, dan kan de gebruiker onder Bron koppelen de opbouw van de bestanden insturen. De melding bevat kolomnamen, soorten, vulgraad, ruime klassen voor aantallen, vormen en de waarschijnlijke indeling met bewijs uit gedrag. Geen regels, nummers, namen of datums. Codelijsten en bestandsnamen alleen als de gebruiker dat aanzet. Voor versturen controleert de app of er waarden uit de bestanden in de melding staan; zo ja, dan is versturen geblokkeerd. In de Claude-versie komt de melding binnen in de eigen opslag (menu Meldingen, alleen voor de eigenaar). In de GitHub-versie is er geen verbinding: de gebruiker downloadt de melding en mailt die.

## Bronformaten

CSV en tekst (tekenset en scheidingsteken worden herkend: UTF-8, UTF-16, Windows-1252), Excel (.xlsx, elk tabblad een tabel), JSON, NDJSON en FHIR (AuditEvent STU3/R4/BALP en Encounter, als NDJSON of Bundle). Datum en tijd in twee kolommen worden samengevoegd. Codes die alleen in schrijfwijze verschillen (hoofdletters, voorloopnullen, voorvoegsel) worden gelijkgetrokken als de koppeling daar duidelijk beter van wordt en er geen nummers samenvallen. Grote bestanden worden in blokken gelezen: 2 miljoen regels (119 MB) in ongeveer 7 seconden, met een piekgeheugen van ongeveer 0,9 GB in Chromium.

## Maand op maand

Goedgekeurde koppelingen, openstaande signalen, uitzonderingen (met einddatum en reden) en cijfers per maand gaan versleuteld de kluis in. Volgende maand herkent de app dezelfde opbouw, ook bij andere bestandsnamen, en neemt open signalen mee. De kluis kan ook als versleuteld bestand op de eigen computer worden bewaard (nodig in deze GitHub-versie, die geen online opslag heeft). Een herstelcode opent de kluis als de wachtwoordzin kwijt is: de gegevenssleutel ligt twee keer ingepakt naast de kluis, met de wachtwoordzin en met de herstelcode. Elk oordeel, elke toelichting en elke stap in de afhandeling wordt vastgelegd met wie en wanneer.

## Rapport en databaseroute

Het rapport is per controle of per kwartaal te downloaden als HTML (af te drukken als PDF, te openen in Word), de signalen als CSV. Voor organisaties die rechtstreeks uit de database willen exporteren staan in de app (Proefperiode, laag "Voor IT") sjablonen: SQL Server-views met patiëntcodes in de view, een leesaccount en een PowerShell-taak voor de maandelijkse export naar een netwerkmap. In de app kies je die map; de nieuwste maandmap wordt vanzelf gebruikt.

## Tests

`tests/` bevat de volledige testset (jsdom voor de schermen, Node voor de rekenmotor). Lokaal: `cd tests && npm ci && node run.js`. Op GitHub draait de set bij elke wijziging (`.github/workflows/tests.yml`).

## Versie controleren

`versies.json` bevat per versie de SHA-256 van `app/index.html`; de pagina Veiligheid van de site toont dezelfde waarden. Na een wijziging aan de app: `python3 tools/release.py`. De tests op GitHub falen als de vingerafdruk niet klopt met `versies.json`.

Zelf nagaan: sla `app/index.html` van de site op en bereken de vingerafdruk (`certutil -hashfile index.html SHA256` op Windows, `shasum -a 256 index.html` op macOS of Linux).
