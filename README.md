# Turnhalle

Trainings-Web-App: Trainingsplan über 26 Wochen, 53 Übungen mit 3D-Trainer (Modell aus MakeHuman, CC0; Three.js, MIT), 8 Programme, Timer mit Stimme, Serie und Verlauf. Kein Abo, keine Werbung, kein Build-Schritt.

- `docs/` ist die fertige App. `docs/index.html` enthält Oberfläche, Übungen und Ablauf.
- `docs/sw.js` macht die App offline nutzbar.

## Bereitstellen

GitHub Pages: **Settings → Pages → Deploy from a branch**, Branch `main`, Ordner `/docs`. Jede Änderung auf `main` aktualisiert die Website nach ein bis zwei Minuten. Bei Änderungen an der App die Nummer von `CACHE` in `docs/sw.js` erhöhen.

Am iPhone die Adresse in Safari öffnen, **Teilen → Zum Home-Bildschirm**.

Trainingsdaten liegen nur auf dem Gerät. Sicherung: Einstellungen → Sicherung.

## Stimme

Die Ansagen in `docs/voice/` sind vorab mit Qwen3-TTS 1.7B (Alibaba, Apache 2.0) erzeugt. Beide Stimmen sind frei erfunden (Stimmbeschreibung), keine echte Person. Ansagen mit der Endung `_2` oder `_3` sind andere Formulierungen, eine davon wird ausgelost. `index.json` nennt für jede Ansage Anfang und Länge in Byte. Neue Übungen brauchen die Ansagen `n_<id>` und `s_<id>`. Skripte: `werkzeuge/stimme/`.

Die Muskelkarte steht in `docs/3d/muscles.js` (Lage der Muskeln auf der Figur) und in `M` in `docs/index.html` (welche Übung welche Muskeln trainiert). Schrift: Archivo (SIL Open Font License).

## Trainer anpassen

`docs/3d/dress.js` enthält alle wählbaren Formen und Farben (`FORMS`, `STYLES`, `SKINS` und so weiter) und kleidet die Figur um. Die Auswahl liegt in `D.set.look`. `male.glb` und `female.glb` baut `build2.py` in `werkzeuge/figur/` (Blender als Python-Modul und die Daten von MPFB). Weicht das Aussehen vom Standard ab, rechnet die App die Übungsbilder einmal auf dem Gerät und speichert sie dort.
