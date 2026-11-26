<img src="./website/public/favicons/favicon.svg" width="24px" alt="FinalGrade Logo" />

# FinalGrade

**Quelloffene Plattform für die Verwaltung von Noten und Zeugnissen an Schulen**

**FinalGrade** unterstützt Schulen bei der konsistenten Verwaltung von Stundentafeln, Kursen, Noten und Zeugnissen. Aus der konfigurierten Stundentafel leitet FinalGrade die benötigten Kurse automatisch ab. Dadurch entfällt das aufwendige manuelle Anlegen einzelner Kurse, und widersprüchliche Fach- oder Kurszuordnungen werden vermieden.

![Alpha](https://img.shields.io/badge/status-alpha-orange)

![FinalGrade Zeugnis Editor Vorschau](./website/public/screenshots/documents-light.webp)

## Funktionen

- **Stundentafel konfigurieren**: Die Stundentafel einer Schule bildet die Grundlage für die Kursstruktur in FinalGrade. Aus der Stundentafel werden die benötigten Kurse automatisch abgeleitet. Damit entfällt das Anlegen von Einzelkursen, und widersprüchliche Fach- oder Kurszuordnungen werden vermieden.

- **Zeugnisse live ansehen**: Zeugnisse können bereits während der Bearbeitung mit den tatsächlichen Daten der Schülerinnen und Schüler in einer Live-Vorschau geprüft werden. Auf fehlende oder fehlerhafte Daten wird hingewiesen. Anschließend können die Zeugnisse als PDF-Dateien exportiert werden.

- **Flexible Zeugnis-Templates verwenden**: Templates bestimmen Aufbau, Gestaltung und Logik der Zeugnisse. Sie werden mit **html, css und javascript (jsx)** geschrieben. Templates können **zusätzliche Eingabefelder**, **Warnungen** und **Fehler** definieren. Dadurch kann FinalGrade durch andere Entwickler für unterschiedliche Schulen, Bundesländer und Bildungssysteme angepasst werden.

- **Daten importieren**: Der Importer ist so strukturiert, dass er leicht um neue Datenquellen erweitert werden kann. So können Daten aus unterschiedlichen Programmen in FinalGrade importiert werden.

- **Änderungen pro Halbjahr abbilden**: Organisatorische Daten können für jedes Halbjahr separat verwaltet werden. Dazu gehören unter anderem:
  - Klassenzugehörigkeiten
  - Klassenleitungen
  - Zuordnungen von Lehrkräften zu Kursen
  - fachspezifische Einstellungen
  - Noten und Zeugnis-Einstellungen

- **Server-Agent**: Der Server-Agent ermöglicht die Verwaltung und Administration von mehreren Schulen auf einem Server. Eine konsequente Mandantentrennung stellt sicher, dass jede Instanz unter einem eigenen Linux-Benutzer ausgeführt wird und ausschließlich auf ihre eigenen Daten zugreifen kann. Der Agent übernimmt administrative Aufgaben wie die Bereitstellung, Aktualisierung und Überwachung der Instanzen oder das Erstellen von **Backups**.

- **Code-Qualität**: FinalGrade ist in **TypeScript** geschrieben und _100% typesafe_. Human-made. Not vibecoded.

## Entwicklung

### Voraussetzungen

Für die lokale Entwicklung werden folgende Werkzeuge benötigt:

- [Node.js](https://nodejs.org/)
- [nubjs](https://nubjs.com/)
- [pnpm](https://pnpm.io/)

### Projekt einrichten

Installiere zunächst die Abhängigkeiten:

```shell
pnpm install
```

Dann muss die Sqlite-Datenbank initialisiert und geseedet werden. Dies geschieht mit dem folgenden Befehl:

```shell
pnpm run api:fresh
```

Starte anschließend als ersten Entwicklungsbefehl, um mit der Entwicklung der Hauptanwendung zu beginnen:

```shell
nub run dev
```

## Erste Schritte

Informationen zur Installation und Einrichtung von FinalGrade findest du auf der [finalgrade.de](https://finalgrade.de/docs/get-started).

## Dokumentation

Die Dokumentation für Administration, Nutzung und Template-Entwicklung ist auf der [FinalGrade-Webseite](https://finalgrade.de/docs) verfügbar.

## Lizenz

Dieses Repository enthält Quellcode und Komponenten, für die unterschiedliche Lizenzen gelten. Abhängig vom jeweiligen Paket, Verzeichnis oder der jeweiligen Datei findet eine der folgenden Lizenzen Anwendung:

- [GNU Affero General Public License Version 3](https://www.gnu.org/licenses/agpl-3.0.html)
- [Elastic License 2.0](https://www.elastic.co/licensing/elastic-license)
- [MIT-Lizenz](https://opensource.org/license/mit/)

Maßgeblich sind die Lizenzdateien und Lizenzhinweise im jeweils betroffenen Teil des Repositories. Sofern nicht ausdrücklich anders angegeben, bedeutet die Verwendung mehrerer Lizenzen nicht, dass frei zwischen ihnen gewählt werden kann.
