# GlotzeTV

Kinderfreundlicher TV-Begleiter auf React + TypeScript + Vite.

## Starten

```bash
npm install
npm run dev
```

## Mobile App

Capacitor ist eingerichtet. Native Projekte liegen jetzt unter [android](/Users/davidwegener/Desktop/neue-apps/GlotzeTV/android) und [ios/App](/Users/davidwegener/Desktop/neue-apps/GlotzeTV/ios/App).

```bash
npm run mobile:build
npm run mobile:open:android
npm run mobile:open:ios
```

### Lokal geprueft

- `npm run mobile:build` funktioniert
- Android-Projekt ist angelegt und synchronisiert
- iOS-Projekt ist angelegt und synchronisiert

### Lokale Rechner-Blocker

- Android Build braucht eine Gradle-kompatible Java-Version, ideal Java 21
- iOS Build braucht in Xcode die iOS-Plattform `26.2` unter `Xcode > Settings > Components`

## Was schon drin ist

- gespeicherte Favoriten
- gespeichertes Altersprofil
- gespeicherte Hauptansicht
- lokale Handy-Erinnerungen fuer Favoriten via Capacitor
- Elternbereich mit PIN, Ruhezeiten, Tageslimit und Tagesfreigaben
- echte Programmdaten fuer KiKA und Das Erste ueber die offizielle ARD-Program-API
- kuratierte Sendungsauswahl fuer Kinder
- saubere Komponentenstruktur statt einer Einzeldatei

## Erinnerungen testen

1. App auf iPhone oder Android starten
2. Auf der Startseite "Benachrichtigungen erlauben" tippen
3. Erinnerungen aktivieren und Vorwarnzeit waehlen
4. Favoriten anpassen und mit "Jetzt neu planen" synchronisieren

Im Browser bleibt es bei In-App-Hinweisen. Echte lokale Notifications erscheinen nur in der nativen App.

## Elternbereich testen

- Standard-PIN beim ersten Start: `1234`
- Im Elternbereich lassen sich Tageslimit, Ruhezeiten und "nur heute freigegebene Sendungen" steuern
- Das Tageslimit wird aktuell manuell ueber die +5/+15-Minuten-Knoepfe mitgefuehrt, weil die App selbst noch keine Video-Wiedergabe misst

## Echte Programmdaten

- Die App nutzt jetzt offizielle ARD-Nownext-Daten fuer `KiKA` und `Das Erste`
- Super RTL, Disney Channel und Nick bleiben vorerst ohne offene offizielle Quelle in der App
- Falls die API nicht erreichbar ist, faellt die App auf den Demo-Fahrplan zurueck

## Was als Naechstes sinnvoll ist

1. Weitere echte Programmdaten fuer ZDF, Super RTL, Disney Channel und Nick anbinden
2. Tageslimit automatisch an echter Video-Wiedergabe statt manuell messen
3. App-Icons, Splash-Screen und Store-Metadaten vorbereiten
4. Elternbereich um mehrere Kinderprofile und Wochenplaene erweitern
