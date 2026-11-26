# Security Policy

## Unterstützte Versionen

Solange Finalgrade noch keine stabile Veröffentlichung erreicht hat, werden ausschließlich die jeweils aktuell freigegebenen Versionen unterstützt.

Nach der ersten stabilen Veröffentlichung wird hier dokumentiert, welche Agent- und App-Versionen Sicherheitsupdates erhalten.

## Sicherheitslücken melden

Sicherheitsprobleme dürfen nicht in öffentlichen Issues veröffentlicht werden, solange keine abgestimmte Behebung vorliegt.

Eine Sicherheitsmeldung sollte mindestens enthalten:

- betroffene Komponente und Version
- nachvollziehbare Beschreibung der Schwachstelle
- Schritte zur Reproduktion
- mögliche Auswirkungen
- bekannte Voraussetzungen für einen Angriff
- vorhandene Beweise, Logs oder Testdaten ohne echte Schülerdaten

Der vertrauliche Meldeweg und die zuständige Kontaktadresse werden vor dem öffentlichen Produktivbetrieb ergänzt.

## Umgang mit Sicherheitsmeldungen

Nach Eingang einer Meldung wird:

1. der Eingang bestätigt,
2. die Schwachstelle reproduziert und bewertet,
3. eine betroffene Versionsspanne bestimmt,
4. eine Behebung entwickelt und getestet,
5. ein Update veröffentlicht,
6. die Sicherheitsinformation nach angemessener Frist veröffentlicht.

Es werden keine Garantien zu festen Reaktionszeiten gegeben, solange hierfür kein verbindlicher Supportprozess eingerichtet ist.

## Sicherheitsarchitektur

Finalgrade verwendet getrennte Linux-Benutzer, systemd-Dienste und Datenverzeichnisse pro Tenant. Der Agent läuft unprivilegiert. Nur ein eng begrenzter Privileged Helper führt einzelne Systemoperationen als Root aus.

Die ausführliche Beschreibung befindet sich in:

- [docs/architecture.md](docs/architecture.md)
- [docs/security-model.md](docs/security-model.md)
- [docs/operations.md](docs/operations.md)

## Vertrauensbasis

Zur Vertrauensbasis gehören insbesondere:

- Linux-Betriebssystem und systemd
- Root-Administratoren des Servers
- Installationsskript
- Node.js-Runtime unter `/usr/bin/node`
- Agent- und Helper-Artefakte
- Caddy
- veröffentlichte Pakete `@finalgrade/agent` und `@finalgrade/app`
- npm-Publisher-Konten und Release-Prozess
- kryptografische Schlüssel und Credentials des Servers

Die Kompromittierung eines Bestandteils dieser Vertrauensbasis kann die Sicherheitsgrenzen des Systems aufheben.

## Schutz personenbezogener Daten

Sicherheitsmeldungen, Logs und Testfälle dürfen keine echten Zeugnis-, Schüler-, Zugangsdaten oder produktiven Secrets enthalten. Erforderliche Beispiele müssen anonymisiert oder synthetisch sein.
