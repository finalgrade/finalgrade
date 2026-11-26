# Finalgrade Agent

Der Finalgrade Agent verwaltet mehrere voneinander getrennte Finalgrade-Schulinstanzen auf einem Linux-Server. Jede Schule wird als eigener Tenant mit eigenem Linux-Benutzer, eigener systemd-Unit, eigener SQLite-Datenbank und eigenem Datenverzeichnis betrieben.

Der Agent verbindet sich ausgehend mit einem zentralen Control-Panel. Er meldet den Zustand des Servers und der Schulinstanzen und verarbeitet freigegebene Verwaltungsaufträge. Privilegierte Betriebssystemoperationen werden nicht vom Agent selbst, sondern durch einen eng begrenzten Privileged Helper ausgeführt.

## Projektstatus

Das System befindet sich in Entwicklung. Einige in der Dokumentation beschriebene Schutzmaßnahmen können noch den Status „geplant“ oder „in Umsetzung“ haben. Der jeweils tatsächliche Implementierungsstatus muss vor einem Produktivbetrieb geprüft werden.

## Komponenten

- **Finalgrade App:** Webanwendung einer einzelnen Schule
- **Agent:** Unprivilegierter Verwaltungsdienst und CLI
- **Privileged Helper:** Eng begrenzte Root-Schnittstelle für Systemoperationen
- **Caddy:** Öffentlicher HTTPS-Reverse-Proxy
- **Control-Panel:** Externes System zur zentralen Verwaltung mehrerer Server

## Grundprinzip

```text
Internet
   |
   v
Caddy :80/:443
   |
   +--> 127.0.0.1:Tenant-Port A --> Finalgrade App A
   +--> 127.0.0.1:Tenant-Port B --> Finalgrade App B
   +--> 127.0.0.1:Tenant-Port C --> Finalgrade App C

Control-Panel
   ^
   | ausgehende HTTPS-Verbindung
   |
Finalgrade Agent
   |
   | eng begrenzter sudo-Aufruf
   v
Privileged Helper
```

## Dokumentation

- [Documentation](docs/security.md)

## Installation

Die Installation und Aktualisierung erfolgt über das Root-Installationsskript:

```bash
sudo ./install.sh 1.4.2
```

Das Skript installiert eine exakt angegebene Version von `@finalgrade/agent` unter:

```shell
/opt/finalgrade-agent
```

Nach erfolgreicher Installation ist die CLI systemweit verfügbar:

```bash
finalgrade-agent doctor
finalgrade-agent list
finalgrade-agent create
```

Die endgültige Syntax der CLI-Kommandos ist Bestandteil der Implementierung und kann sich bis zur ersten stabilen Version ändern.

## Entwicklung

Agent und Helper werden in TypeScript entwickelt und als fertige JavaScript-Artefakte im npm-Paket `@finalgrade/agent` veröffentlicht. Auf dem Produktivserver findet keine TypeScript-Kompilierung statt.

Der Helper sollte so wenige Abhängigkeiten wie möglich besitzen. Alle geladenen Dateien und Module müssen im Root-eigenen Installationsbaum liegen und dürfen vom Benutzer `finalgrade-agent` nicht verändert werden.

## Lizenz

Die Lizenzierung wird vor der öffentlichen Veröffentlichung festgelegt.
