# Turnhalle

Trainings-Web-App: Trainingsplan über 26 Wochen, 53 Übungen mit 3D-Trainer (Modell aus MakeHuman, CC0; Three.js, MIT), 8 Programme, Timer mit Stimme, Serie und Verlauf. Kein Abo, keine Werbung, kein Build-Schritt.

- `index.html` enthält Oberfläche, Übungen und Ablauf.
- `sw.js` macht die App offline nutzbar.

## Bereitstellen

GitHub Pages: **Settings → Pages → Deploy from a branch**, Branch `main`, Ordner `/ (root)`. Jede Änderung auf `main` aktualisiert die Website nach ein bis zwei Minuten. Bei Änderungen an der App die Nummer von `CACHE` in `sw.js` erhöhen.

Am iPhone die Adresse in Safari öffnen, **Teilen → Zum Home-Bildschirm**.

Trainingsdaten liegen nur auf dem Gerät. Sicherung: Einstellungen → Sicherung.

## Stimme

Die Ansagen in `voice/` sind vorab mit Qwen3-TTS 1.7B (Alibaba, Apache 2.0) erzeugt. Beide Stimmen sind frei erfunden (Stimmbeschreibung), keine echte Person. Ansagen mit der Endung `_2` oder `_3` sind andere Formulierungen, eine davon wird ausgelost. `index.json` nennt für jede Ansage Anfang und Länge in Byte. Neue Übungen brauchen die Ansagen `n_<id>` und `s_<id>`. Skripte: `werkzeuge/stimme/`.

Die Muskelkarte steht in `3d/muscles.js` (Lage der Muskeln auf der Figur) und in `M` in `index.html` (welche Übung welche Muskeln trainiert). Schrift: Archivo (SIL Open Font License).

## Trainingslogik

- Plan: `PHASES` und `planW`. `slots` und `ahead` verteilen die offenen Trainings der Reihe nach auf die nächsten Trainingstage, Verpasstes kommt zuerst. Die frühere Kurzfassung (`plan…-k`) steht nur noch in alten Verläufen.
- Stufen: `UP` nennt je Übung die schwereren Ausführungen, jede mit eigener Bewegung in `3d/steps.js` und eigenem Bild (`3d/img/<id>_<n>.jpg`). `RAMP` verteilt sie auf die 26 Wochen, `stepAt` liefert die Stufe einer Woche. Früher erreichte Stufen gehen nicht verloren (`earned`).
- Bewertung: Nach dem ganzen Training ein Tipp auf einer Skala von 1 (viel zu leicht) bis 5 (viel zu schwer), gespeichert als `f`. „Etwas“ ändert die Übungszeit um 5 Sekunden, „viel“ verschiebt alle Stufen um eine (`rate`, `D.set.lift`).
- Bei „zwei Sekunden halten“ hält auch der Trainer an (`holdAt`, `hold` in `3d/stage.js`). Ruckelt das Gerät, rechnet die Bühne gröber (`ease`).
- `WHY` enthält die Texte und Quellen der Seite „Warum das wirkt“.

## Bewegungen

- `steady` in `3d/trainer.js` rechnet jede Bewegung einmal vor und glättet Ellbogen, Hände und Unterarme. Gestreckte Arme laufen dabei auf Bögen.
- `3d/band.js` spannt das Band Bild für Bild um den Körper: Eine Kette aus Punkten wird straff gezogen und aus den Körperteilen herausgeschoben.

- Ähneln sich zwei Haltungen, geht die Figur weich in die nächste Übung über (`near2`, `blend` in `3d/stage.js`), sonst blendet die Bühne kurz ab. Beim Dehnen zeigt sie den Atemtakt (`CALM`).
- `snap` macht ein Standbild in eigener Größe, daraus baut `share` das Bild zum Teilen.

## Zubehör

`ON` und `BAND` in `index.html` legen fest, was jede Übung braucht, bei Bändern mit Farbe aus dem Satz `LOOP`. Jede Übung lässt sich auf ein anderes Band umstellen (`D.set.bd`), die Figur trägt dessen Farbe. Eine höhere Stufe kann etwas anderes brauchen (`pike_3`). Angezeigt wird es auf der Startseite, im Programm, bei der Übung und in der Pause vor der Übung.

## Motivation

- Level und Punkte (`level`), Rekorde (`records`), Medaillen (`medals`) und die Serie mit Jokern (`chain`) werden immer aus dem Verlauf gerechnet, nichts davon wird extra gespeichert.
- Reise durchs Weltall: Jedes Level ist ein Ziel (`WELT`). `3d/welt.js` zeichnet Planeten, Sterne, Flug und Schwarzes Loch mit einem einzigen Shader, die kleinen Bilder in `welt/` stammen daraus. `showLevel` zeigt die Level-Seite, `showUp` den Flug beim Aufstieg. `LIGHT` legt fest, ab welchem Level es welche Lichtfarbe gibt (`D.set.light`), ab Level 10 ist die Rakete golden. `TASKS` ist die Aufgabe der Woche (+50 Punkte), `worth` schätzt die Punkte des nächsten Trainings.
- Zurufe im Training: `cheer` und `between`. Die Aufnahmen heißen `halb`, `zehn`, `lob`, `mitte`, `letzte`, `schluss`, `woche`, `rekord`, `level`, `wieder`. Technik-Hinweise (`TIP`) heißen `t_…`.
- Erinnerung: `remind` erzeugt eine Kalenderdatei mit drei wöchentlichen Terminen.
- Studiolicht: `mood` in `3d/stage.js` (0 neutral, 1 Übung läuft, 2 Jubel). Punkte gibt es auch für neue Stufen und für den Wiedereinstieg nach fünf oder mehr Tagen.

## Musik und Apple Health

Die App meldet sich auf iOS als `ambient` an, Musik aus anderen Apps läuft also weiter. Automatisch leiser machen kann eine Web-App sie dort nicht, deshalb verstärkt „Lauter für Musik“ Stimme und Signaltöne. In Health schreiben darf eine Web-App auch nicht. Sie ruft stattdessen den Kurzbefehl `Turnhalle` auf und übergibt die Minuten, Anleitung in den Einstellungen.

## Trainer anpassen

`3d/dress.js` enthält alle wählbaren Formen und Farben (`FORMS`, `STYLES`, `SKINS` und so weiter) und kleidet die Figur um. Die Auswahl liegt in `D.set.look`. `male.glb` und `female.glb` baut `build2.py` in `werkzeuge/figur/` (Blender als Python-Modul und die Daten von MPFB). Weicht das Aussehen vom Standard ab, rechnet die App die Übungsbilder einmal auf dem Gerät und speichert sie dort.
