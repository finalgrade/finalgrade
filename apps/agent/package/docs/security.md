# Architektur

Für alles gilt: wir halten es simpel.

## Komponenten

- Control-Panel
- Agent
- Privileged Helper
- Caddy
- Finalgrade Instanz pro tenant

## Bedrohungsmodell

Dem Agent als auch dem Control-Panel wird prinzipiell vertraut. Wir gehen nicht davon aus, dass ein Angreifer den Agenten oder das Control-Panel kompromittiert.

Dennoch gilt die Kommunikation zwischen Agent und Control-Panel als nicht vertrauenswürdig. Alle vom Control-Panel übermittelten Daten und Tasks müssen vom Agent validiert werden. Ein Control-Panel darf ausschließlich die fest definierten und lokal validierten Verwaltungsaktionen auslösen. Es darf keine beliebigen Befehle, Dateipfade, Linux-Benutzer, systemd-Units, npm-Pakete oder Programmdateien bestimmen.

Der Agent ist vertrauenswürdiger Anwendungscode, läuft aber bewusst ohne Root-Rechte. Um dennoch privilegierte Aktionen durchführen zu können, wird ein Privileged Helper verwendet, der nur vom Agent aufgerufen werden kann und als Root läuft. Der Helper akzeptiert ausschließlich eine fest definierte Menge von Aktionen und validiert sämtliche Parameter erneut. Auch bei vollständiger Kompromittierung des Agents darf über den Privileged Helper kein allgemeiner Root-Zugriff möglich sein. Die Auswirkungen müssen auf die ausdrücklich implementierten Helper-Aktionen begrenzt bleiben.

Eine kompromittierte Tenant-Instanz darf keine Dateien, Prozesse, Secrets oder
administrativen Schnittstellen anderer Tenants direkt verwenden.

Da alle Tenant-Dienste über die gemeinsame Loopback-Schnittstelle erreichbar
sind, kann eine kompromittierte Instanz HTTP-Anfragen an andere
Tenant-Instanzen senden. Deshalb gelten Authentifizierung, Autorisierung,
Validierung und Rate-Limits unabhängig von der Herkunft einer Anfrage.

## Sicherheitsgarantien

Das System verfolgt folgende Sicherheitsziele:

1. Der Agent ist vertrauenswürdiger Anwendungscode und Bestandteil der
   Vertrauensbasis des Systems. Er ist berechtigt, die Agent-Konfiguration, Agent-Credentials und den Verwaltungszustand entsprechend den lokal ausgeführten CLI-Befehlen zu verwalten. Er läuft nicht als Root. Auch bei einer vollständigen Kompromittierung des Agent-Prozesses darf der Agent über den Privileged Helper keinen allgemeinen Root-Zugriff erlangen.
2. Jeder Tenant läuft unter einem eigenen Linux-Benutzer und einer eigenen
   Gruppe.
3. Ein Tenant besitzt ausschließlich Schreibrechte auf sein eigenes App-Datenverzeichnis (`app`).
   Das Tenant-Verzeichnis selbst, Backups, Lizenz und Secrets des Tenants können vom Tenant weder verändert noch ersetzt werden.
4. App-Releases, Agent, Helper, systemd-Units und Caddy-Konfigurationen sind
   ausschließlich durch Root veränderbar.
5. Der Privileged Helper akzeptiert nur eine feste Menge privilegierter
   Aktionen und keine beliebigen Befehle oder Pfade. Daten des Control-Panels und des Agents werden vom Helper stets erneut validiert.
6. Tenant-Dienste sind nicht über externe Netzwerkschnittstellen erreichbar.
7. Caddy ist der einzige öffentlich erreichbare Anwendungsdienst.
8. Eine kompromittierte Tenant-Instanz darf trotz möglicher Netzwerkverbindungen zu anderen Tenant-Diensten keine autorisierten Aktionen ausführen, keine vertraulichen Daten lesen und die Verfügbarkeit anderer Tenants nur innerhalb definierter und technisch erzwungener Rate- und Ressourcenlimits beeinflussen.

### Lokale Administration

Die lokale Konfiguration des Agents erfolgt durch einen autorisierten
Systemadministrator über die Agent-CLI.

Privilegierte Konfigurationsbefehle werden lokal mit `sudo` ausgeführt:

```shell
sudo finalgrade config
sudo finalgrade config-s3
sudo finalgrade generate-age-key
```

## Implementations-Details

### Struktur

Die packages `@finalgrade/app` und `@finalgrade/agent` werden auf npm in einer öffentlichen Registry veröffentlicht. Für die Installation des Agents wird ein eigenes Verzeichnis `/opt/finalgrade` verwendet. Darin wird mittels `npm install` das package `@finalgrade/agent` installiert. Updates werden ebenfalls über npm durchgeführt.

Außerdem wird ein bin-Ordner angelegt für die ausführbaren Dateien `agent` und `priv-helper`. Diese verweisen auf die entsprechenden Dateien im `node_modules`-Verzeichnis.

```shell
/opt/finalgrade/
├── package.json
├── package-lock.json
├── node_modules/
│   └── @finalgrade/
│       └── agent/
│           ├── package.json
│           └── dist/
│               ├── agent.mjs
│               └── priv-helper.mjs
├── bin/
│   ├── agent
│   └── priv-helper
└── apps/
    └── <version>/
```

Für den Agent wird eine systemweite Verknüpfung erstellt, um den Agent als `finalgrade` über das Terminal aufrufen zu können.

```shell
/usr/local/bin/finalgrade -> /opt/finalgrade/bin/agent
```

Der Privileged Helper wird nicht systemweit verknüpft, sondern nur über den Agent gestartet.

Alle veränderlichen Daten liegen unter dem einzigen Datenverzeichnis `/var/lib/finalgrade`. Es enthält den Agent-State (`agent`), ein Verzeichnis pro Tenant (`tenants/<tenant-id>`) und das Build-Verzeichnis (`build`, siehe Installation der App).

Der Agent speichert Verwaltungs- und Zustandsdaten in einer sqlite-datenbank unter:

`/var/lib/finalgrade/agent/agent.db`

Alle Daten einer Schulinstanz liegen unter:

`/var/lib/finalgrade/tenants/<tenant-id>`

Darin liegen die App-Daten (`app`), die Backups (`backups`), die Lizenz (`license.json`) und die Credentials (`proxy-server-secret`) des Tenants.

Der Agent besitzt ausschließlich Zugriff auf `tenants/<tenant-id>/backups` (für den S3-Upload und -Download). Auf alle anderen Dateien und Verzeichnisse im `tenants`-Verzeichnis, insbesondere die App-Daten, hat er weder Lese- noch Schreibrechte. Der Helper greift auf App-Daten ausschließlich im Rahmen der konkret angeforderten und validierten Aktion zu.

Agent und Helper importieren keine Module aus dem aktuellen Arbeitsverzeichnis,
dem Tenant-Verzeichnis, Benutzerverzeichnissen oder anderen durch
`finalgrade-agent` beschreibbaren Pfaden.

Der Node.js-Interpreter wird über den festen Pfad `/usr/bin/node` gestartet.
Der Helper übernimmt keinen `NODE_PATH`, keine Node.js-Loader-Optionen und
keine sonstigen ausführungsrelevanten Umgebungsvariablen vom Agent.

### Tenant-ID

Jede Schulinstanz erhält eine ID, die als `<tenant-id>` bezeichnet wird.
Die Tenant-Id ist eine nanoid (^[a-z][a-z0-9_-]{20}$).

Die Tenant-ID wird (abgesehen von Benutzer-, Gruppen- und Verzeichnisnamen) ausschließlich für die interne Verwaltung der Schulinstanzen verwendet und ist nicht öffentlich sichtbar. Vor der Verwendung wird zusätzlich geprüft, dass kein gleichnamiger Tenant, Linux-Benutzer, keine gleichnamige Gruppe und keine gleichnamige systemd-Unit existiert.

### Installation und Updates des Agents

Installationen und Updates werden ausschließlich durch das Root-Installationsskript `install.sh` durchgeführt. Der laufende Agent kann seine eigene Installation nicht verändern.

Es werden ausschließlich exakt angegebene Paketversionen installiert. Die
Verwendung von `latest`, Versionsbereichen oder frei übermittelten Paketnamen
ist nicht zulässig.

Beispiel:

```shell
  @finalgrade/agent@1.4.2
```

Die Installation erfolgt mit deaktivierten npm-Lifecycle-Skripten:

    npm install --omit=dev --ignore-scripts --save-exact

Nach der Installation werden Eigentümer und Dateirechte erneut auf die
erwarteten Werte gesetzt.

Nach der Installation werden mindestens folgende Prüfungen durchgeführt:

- Die installierte Paketversion entspricht exakt der angeforderten Version.
- Die erwarteten Entrypoints existieren.
- Alle Installationsdateien gehören `root:root`.
- Keine Installationsdatei ist für Gruppe oder andere Benutzer beschreibbar.
- Der Agent besteht einen lokalen Self-Test.
- Die sudoers-Datei besteht `visudo -cf`.
- Die systemd-Unit besteht `systemd-analyze verify`.

Erst danach wird der Agent neu gestartet.

### Installation und Updates der App

Die App wird ausschließlich über den Privileged Helper installiert. Der Helper akzeptiert nur bestimmte Releases.

1. Der Agent lädt die release.json von der Projekt-Webseite herunter.
2. Der Server-Agent prüft die Signatur der release.json mit dem öffentlichen Schlüssel des Projekts. Anschließend wird die release.json unter `/var/lib/finalgrade/agent/trusted-release-manifest.json` gespeichert. Ein trusted-release-manifest kann nur dann gespeichert werden, wenn die sequenz-nummer der neuen release.json größer ist als die bisher gespeicherte. Das verhindert, dass ein Angreifer eine ältere, unsichere Version der release.json übermittelt.
3. Der privileged Helper installiert nur Versionen der app, die in dem trusted-release-manifest als vertrauenswürdig markiert sind. Beim Download über npm wird die Integrität der heruntergeladenen Dateien mit den in dem Manifest angegebenen SHA256-Hashes überprüft. Pro Version wird ein neuer Ordner angelegt.

Der Helper führt nie Code aus dem App-Paket als Root aus. `npm install --ignore-scripts` und der anschließende `npm rebuild` der nativen Pakete (`better-sqlite3`, `puppeteer`) laufen als Benutzer `finalgrade-build` in einer transienten systemd-Unit (`systemd-run --wait`, `ProtectSystem=strict`, `NoNewPrivileges`, Schreibrechte nur im Build-Verzeichnis unter `/var/lib/finalgrade/build`). Die Unit endet mit dem Befehl, sodass keine Build-Prozesse überleben. Erst danach übernimmt Root das Verzeichnis (`chown -R root:root`, keine Schreibrechte für Gruppe und andere, keine setuid-/Geräte-Dateien) und verschiebt es nach `/opt/finalgrade/apps/<version>`. Chrome liegt im Unterordner `browser-cache` der Installation (`PUPPETEER_CACHE_DIR`).

### Schnittstelle des Privileged Helpers

Eingabeparameter werden stets mit zod validiert.
Der Helper verwendet keine Shell zur Ausführung zusammengesetzter Befehle.
Externe Programme werden über absolute Pfade und separate Argumentlisten
gestartet.

Verzeichnisse, die ein Tenant kontrolliert (`app` einschließlich des Staging-Ordners),
werden vom Helper nie mit Root-Rechten gelesen, beschrieben oder gelöscht, weil
der Tenant dort Symlinks oder Race-Conditions platzieren könnte. Solche Zugriffe
führt der Helper in einem Kindprozess mit UID und GID des Tenants aus
(`setpriv`, ohne Zusatzgruppen, mit `no-new-privs`). Daten gibt er per Pipe an
den Root-Prozess weiter. Das gilt auch für Suchen (z.B. `glob`) über das
`tenants`-Verzeichnis: sie dürfen nicht in `app` hineinreichen. Der System-Check
prüft, dass die dafür benötigten Programme (`setpriv`, `cat`, `find`, `tee`,
`mkdir`, `rm`) vorhanden sind.

### Agent-State

Um den Agent zu konfigurieren, wird das Verzeichnis `/etc/finalgrade` (`root:finalgrade-agent` 0750) und darin die Konfigurationsdatei `/etc/finalgrade/settings.json` verwendet. Diese Datei gehört `root:finalgrade-agent` (0640).

Credentials werden wie folgt gespeichert:

`/etc/finalgrade/root-secrets.json` (`root:root` 0600): speichert root-only secrets, die nur vom Privileged Helper gelesen werden können. Der Agent hat keinen Zugriff auf diese Datei.

`/etc/finalgrade/agent-secrets.json` (`root:finalgrade-agent` 0640): speichert Agent-secrets, die vom Agent gelesen werden können.

Die Credentials eines Tenants (`proxy-server-secret`) liegen im Tenant-Verzeichnis (siehe Schreibrechte).

Der Agent speichert seinen Verwaltungszustand unter
`/var/lib/finalgrade/agent/agent.db`. Diese Datei gehört `finalgrade-agent:finalgrade-agent` (0600).

Die Lizenz des Servers liegt unter `/var/lib/finalgrade/agent/license.json` (`finalgrade-agent` 0600). Sie ist signiert und wird bei jeder Verwendung verifiziert; eine Manipulation durch den Agent hat daher keine Wirkung.

Der Privileged Helper behandelt die Registry nicht als uneingeschränkt
vertrauenswürdige Konfiguration. Alle sicherheitsrelevanten Werte werden vor
einer privilegierten Operation erneut validiert.

Systemnamen und Pfade werden nicht frei aus der Registry übernommen. Der
Helper leitet Linux-Benutzernamen, Gruppen, systemd-Unit-Namen,
Installationspfade, Backup-Pfade und Tenant-Verzeichnisse ausschließlich aus
der validierten Tenant-ID und fest codierten Basiswerten ab.

### Linux-Nutzer und Gruppen

Der Agent läuft unprivilegiert als `finalgrade-agent`.
Nur der Privileged Helper wird via sudo als root für einzelne Aktionen gestartet.

Jeder Tenant hat einen eigenen Linux-Nutzer und eine eigene Gruppe, die für die Schulinstanz verwendet werden. Der Name lautet `tenant-<tenant-id>` mit der validierten `Tenant-ID`. Die Schulinstanz läuft über systemd als dieser Nutzer.

Der Tenant-Benutzer ist ein Systembenutzer ohne Passwort und ohne interaktive
Login-Shell. Als Shell wird `/usr/sbin/nologin` gesetzt. Es wird kein Home-Verzeichnis für diesen Nutzer angelegt.

Beim Anlegen neuer Nutzer/Gruppen wird außerdem überprüft, dass weder der Nutzer oder die Gruppe bereits existieren. Das verhindert, dass ein Angreifer einen eigenen Nutzer oder eine eigene Gruppe mit der gleichen ID anlegt und so Zugriff auf die Schulinstanz erhält.

### Schreibrechte

Der Installationsordner `/opt/finalgrade` einschließlich aller Unterverzeichnisse und Dateien gehört `root:root`.

Kein Verzeichnis und keine Datei innerhalb der Installation ist für Gruppe
oder andere Benutzer beschreibbar.

Vorgesehene Zugriffsmodi:

- Verzeichnisse: `0755`
- ausführbare Dateien: `0755`
- nicht ausführbare Programmdateien: `0644`
- `package.json` und `package-lock.json`: `0644`

Nach jeder Installation und jedem Update werden Eigentümer und Modi erneut
gesetzt und geprüft.

Für die folgenden Dateien und Verzeichnisse erhält der Nutzer `finalgrade-agent` Lese- und Ausführrechte, aber keine Schreibrechte:

- `bin/agent` und `bin/priv-helper` (`root:finalgrade-agent` 0550, für andere Benutzer nicht zugänglich)
- `node_modules`
- `package.json`
- `package-lock.json`

Das stellt sicher, dass der Agent und der Privileged Helper nicht verändert werden können.

Der Symlink `/usr/local/bin/finalgrade` kann nur von Root geändert werden.

Für den Privileged Helper wird eine sudoers-Datei erstellt, die es dem Nutzer `finalgrade-agent` erlaubt, den Privileged Helper mit beliebigen Argumenten und ohne Passwortabfrage auszuführen.

```shell
finalgrade-agent ALL=(root) NOPASSWD: /opt/finalgrade/bin/priv-helper *
```

Die sudoers-Regel erlaubt jedem Prozess, der unter dem Linux-Benutzer
`finalgrade-agent` läuft, den Privileged Helper ohne Passwortabfrage als
Root aufzurufen.

Daher stellt der Privileged Helper eine eigenständige Sicherheitsgrenze dar.
Er vertraut weder dem aufrufenden Agent noch den übergebenen Argumenten.

Der Helper akzeptiert ausschließlich eine fest definierte Menge von Aktionen
und validiert sämtliche Parameter erneut.

Pro Schulinstanz wird ein eigener Nutzer und eine eigene Gruppe erstellt. Die Schulinstanz läuft als dieser Nutzer. Nur dieser Nutzer hat Schreib- und Lesezugriff auf das eigene App-Verzeichnis `/var/lib/finalgrade/tenants/<tenant-id>/app`. Der Agent hat darauf keinen Zugriff.

Die Eigentümer im Verzeichnisbaum werden mit der Tiefe weniger privilegiert, nie umgekehrt. Unter `/var/lib/finalgrade` (`root:root`) liegen drei Zweige:

```shell
/var/lib/finalgrade/                  root:root                             0711
├── agent/                            finalgrade-agent       	   	          0700
│   ├── agent.db                      finalgrade-agent                      0600
│   ├── license.json                  finalgrade-agent                      0600
│   ├── trusted-release-manifest.json finalgrade-agent                      0600
│   └── temp/                         finalgrade-agent                      0700
├── build/                            root:root                             0701
└── tenants/                          root:root                             0711
    └── <tenant-id>/                  root:root                             0701
        ├── app/                      tenant-<tenant-id>                    0700
        ├── backups/                  finalgrade-agent                      0700
        │   └── <backup-id>/          finalgrade-agent                      0700
        │       └── backup.age        finalgrade-agent                      0600
        ├── license.json              finalgrade-agent:tenant-<tenant-id>   0640
        └── proxy-server-secret       root:root                             0600
```

Der Unterordner `agent` enthält alles, was der Agent selbst besitzt und schreibt (Datenbank, Lizenz, Release-Manifest, temporäre Downloads und Agent-Backup-Staging). Die Systemd-Unit des Agents erhält dafür Schreibrechte. `/var/lib/finalgrade`, `tenants` und `<tenant-id>` sind für andere Benutzer nur durchsuchbar (`x`), nicht lesbar. `tenants` und `<tenant-id>` gehören `root`, sodass ein Tenant weder sein Verzeichnis noch `app`, `backups` oder die Dateien darin umbenennen, ersetzen oder anlegen kann.

Das Tenant-Verzeichnis wird vom Helper beim Provisionieren vor allen darin liegenden Einträgen angelegt. Der Agent kann im root-eigenen Tenant-Verzeichnis nichts anlegen und legt daher auch `backups` nicht selbst an.

Die Lizenz eines Tenants (`license.json`) kann vom Tenant gelesen, aber nicht verändert werden.

Für den Agent wird eine systemd-Unit erstellt, die den Agent als `finalgrade-agent` startet. Die Aufgabe dieses System-Dienstes besteht darin, regelmäßig einen Heartbeat und gegebenenfalls weitere Statusmeldungen an das Control-Panel zu senden.

Pro Schulinstanz wird ein eigener systemd-Dienst erstellt, der die Schulinstanz startet. In der Systemd-Unit werden die Nutzer und Gruppen sowie Heimverzeichnis und Environment-Variablen für die Schulinstanz gesetzt.

Die systemd-Unit gehört root:root.

Damit das Ratelimiting in der App funktioniert, leitet Caddy die Original-IP des Requests im Header `X-Forwarded-For` weiter. Für jeden Tenant setzt Caddy außerdem ein eigenes `X-Finalgrade-Proxy-Secret`. Die API vertraut der weitergeleiteten IP nur, wenn dieses Secret stimmt. Das verhindert, dass ein kompromittierter Tenant das Ratelimiting anderer Tenants umgehen kann.

Das Secret liegt unter `/var/lib/finalgrade/tenants/<tenant-id>/proxy-server-secret` (`root:root`, `0600`). Der Tenant liest die Datei nicht selbst: Die Tenant-Unit lädt sie mit `LoadCredential`; die App liest sie aus `$CREDENTIALS_DIRECTORY/proxy-server-secret`. So enthält die Unit-Datei selbst keinen Secret-Wert und systemd stellt jeder App nur ihr eigenes Credential bereit.

Die systemd-Sandbox beschränkt Schreibzugriffe auf das App-Verzeichnis des Tenants
(`tenants/<tenant-id>/app`).

Programmdateien, Node.js-Runtime und erforderliche Systemdateien sind nur
lesbar. Kernel-Schnittstellen, Geräte und privilegierte Funktionen werden
soweit möglich eingeschränkt.

Netzwerkzugriffe werden gesondert begrenzt. Tenant-Dienste öffnen keine
öffentlichen Listener.

Jede systemd-unit wird nach der Generierung mit den folgenden Befehlen syntaktisch überprüft:

```shell
systemd-analyze verify /etc/systemd/system/finalgrade-<tenant-id>.service
```

und mit

```shell
systemd-analyze security finalgrade-<tenant-id>.service
```

bewertet. Die Sicherheitsbewertung einer tenant unit darf nicht größer als 1.2 sein.

### Caddy

Pro Server läuft ein Caddy-Server, der die Schulinstanzen über HTTPS bereitstellt. Seine Aufgabe besteht darin, eingehende Verbindungen entgegenzunehmen und sie an die entsprechenden Schulinstanzen weiterzuleiten. Jede Domain wird genau einem Tenant zugeordnet.

Caddy wird als eigener Nutzer `caddy` ausgeführt und hat keinen Zugriff auf die Tenant-Verzeichnisse. Jedem Tenant wird ein port aus einem festen Port-Bereich zugewiesen, der ausschließlich für die interne Kommunikation zwischen Caddy und der Schulinstanz verwendet wird. Der Port ist nicht öffentlich erreichbar. Der Port wird vom Privileged Helper festgelegt. Dabei achtet dieser darauf, dass der port noch nicht vergeben wurde und im erlaubten Bereich liegt.

Die Schulinstanz lauscht auf 127.0.0.1 und (nicht auf 0.0.0.0).

Die Caddy Admin API darf nicht über das Netzwerk erreichbar sein. Die API wird daher ausschließlich über einen lokalen Unix-Socket bereitgestellt. Der Socket befindet sich unter:

```shell
/run/caddy
owner: caddy
group: caddy
mode: 0700

/run/caddy/admin.sock
owner: caddy
```

Der Socket ist nicht über TCP oder aus dem Internet erreichbar.

Änderungen an Caddy werden über das Caddyfile vorgenommen.

```shell
/etc/caddy/Caddyfile
```

Der Helper generiert das vollständige Caddyfile zunächst in eine temporäre
Datei im Verzeichnis `/etc/caddy`.

Anschließend führt er `caddy validate` gegen die temporäre Datei aus. Nur bei
erfolgreicher Validierung wird die bisherige Konfiguration durch ein atomares
Umbenennen ersetzt und über den lokalen Admin-Socket neu geladen.

Falls der Reload fehlschlägt, wird die vorherige Caddyfile-Version
wiederhergestellt und der Fehler protokolliert.

Eine kompromittierte App kann auf die http-Schnittstelle der anderen Apps zugreifen. Deshalb achten wir darauf, dass die http-api nicht zwischen Anfragen von localhost und externen Anfragen unterscheidet.

Caddy erzwingt mindestens folgende Limits:

- maximaler Request-Body: 10 MB
- begrenzte Zeit zum Lesen eines Request-Bodys
- begrenzte Zeit zum Aufbau der Upstream-Verbindung
- begrenzte Zeit bis zum Empfang der Upstream-Response-Header
- begrenzte Größe eingehender HTTP-Header

### Firewall

Caddy ist der einzige öffentlich erreichbare Anwendungsdienst.

Tenant-Dienste binden ausschließlich an `127.0.0.1` und jeweils einen lokal
zugewiesenen TCP-Port. Sie binden weder an `0.0.0.0` noch an eine öffentliche
IPv4- oder IPv6-Adresse.

Die Host-Firewall blockiert den gesamten internen Tenant-Portbereich auf
externen Netzwerkschnittstellen.

Weitere administrative Dienste des Hosts, insbesondere SSH, werden unabhängig
von Finalgrade abgesichert und durch die Host-Firewall begrenzt.

### Apps

Die Finalgrade-App wird als Node.js-Anwendung in einem eigenen Verzeichnis unter

```shell
/opt/finalgrade/apps/<version>/
```

mittels `npm` installiert. Jede Version wird in einem eigenen Verzeichnis installiert. Die App-Dateien sind nur lesbar und nicht beschreibbar. Nur der Privileged Helper kann neue Versionen installieren.

Das Control-Panel darf für eine Schulinstanz eine exakte, bereits
veröffentlichte Version von `@finalgrade/app` auswählen.

Der Paketname, die npm-Registry und der Installationspfad sind im Privileged
Helper fest vorgegeben und können weder vom Agent noch vom Control-Panel
verändert werden.

Der Helper akzeptiert weder `latest` noch Versionsbereiche, alternative
Paketnamen, alternative Registrys, URLs oder lokale Paketpfade.

Ein kompromittiertes Control-Panel kann damit eine beliebige unter
`@finalgrade/app` veröffentlichte Version aktivieren. Die Sicherheit der
veröffentlichten Releases und des npm-Publisher-Kontos ist daher Teil der
Vertrauensbasis des Systems.

Migrationen werden automatisch von der App durchgeführt.

Migrationen laufen nur von alt nach neu, Downgrades werden nicht unterstützt. Der Agent aktiviert nur Versionen, die neuer sind als die aktuelle, und die App startet nicht mit einer Datenbank, die Migrationen einer neueren Version enthält (Exit-Code 78).

### Tenant Backups

Apps können Backups erstellen. Dabei unterscheiden wir zwischen Snapshots und automatischen Backups. Snapshot und Backup entsprechen prinzipiell der gleichen Datei. Ein Snapshot kann vom Nutzer der App über die UI erstellt und restored werden.

Ein Backup enthält nur Daten (Datenbank und Dateispeicher), keine App-Version oder Templates. Beim Einspielen migriert die installierte App die Daten, die App-Version des Tenants bleibt unverändert. Die Metadaten eines Backups enthalten die App-Version, mit der es erstellt wurde.

Die App darf administrative Backups zunächst unverschlüsselt in einem ausschließlich für den jeweiligen Tenant zugänglichen Staging-Verzeichnis erzeugen und validieren. Da das Backup ausschließlich Daten desselben Tenant-Sicherheitsbereichs enthält, entsteht dadurch keine zusätzliche Offenlegung gegenüber dem Tenant-Prozess. Das Backup wird von der App validiert.

Nach erfolgreicher Validierung übernimmt der Privileged Helper das Backup, verschlüsselt es beim Kopieren in das Backup-Archiv und löscht anschließend die unverschlüsselte Staging-Datei. Lesen und Löschen im Staging-Ordner erfolgen mit den Rechten des Tenants, die Verschlüsselung (age) läuft als Stream direkt in das Archiv.

Ein automatisches Backup wird regelmäßig vom Agenten über den Helper angestoßen (Unit `create-backup`), vom Helper verschlüsselt und unter

```shell
/var/lib/finalgrade/tenants/<tenant-id>/backups/<backup-id>/backup.age
```

abgelegt. Das Archiv gehört dem Agent (für den S3-Upload und -Download), der private age-Schlüssel liegt in `root-secrets.json`, sodass nur der Helper Backups entschlüsseln kann. Der Tenant hat auf `backups` keinen Zugriff; das Staging-Verzeichnis liegt dagegen im `app`-Verzeichnis des Tenants.

Beim Wiederherstellen entschlüsselt der Helper das Backup in den Staging-Ordner des Tenants (Schreiben mit Tenant-Rechten), stoppt den Tenant, startet die Unit `restore-backup` und startet den Tenant danach wieder. Die App migriert die wiederhergestellte Datenbank zuerst in einer Kopie und ersetzt die produktiven Daten erst danach. Backups, die mit einer neueren App-Version erstellt wurden als der Tenant sie verwendet, werden abgelehnt.

Gleichzeitig kann ein solches Backup auch auf s3-kompatible Speicherorte hochgeladen werden. Der Upload wird vom agent gesteuert.

Automatische Backups werden nach einer konfigurierbaren Zeitspanne gelöscht. Snapshots werden nicht automatisch gelöscht.

Der Agent verwaltet die S3-Zugangsdaten und ist Teil der Vertrauensbasis für
den S3-Backupzugang. Eine vollständige Kompromittierung des Agents kann zur
Offenlegung oder missbräuchlichen Verwendung dieser Zugangsdaten führen.

Die verwendeten S3-Credentials müssen deshalb auf einen festgelegten Bucket
und einen serverspezifischen Objekt-Prefix beschränkt werden. Sie dürfen keine
Bucket-, Benutzer-, Policy- oder Administrationsrechte besitzen.

### Agent Backups

Zur Desaster-Recovery des Agent-Servers kann der Agent selbst ein Backup seiner eigenen Datenbank und der Konfigurationsdateien erstellen. Dieses Backup wird verschlüsselt und ausschließlich auf einem s3-kompatiblen Speicherort gespeichert. Das Backup wird so angelegt, dass mit Hilfe der Tenant-Backups der gesamte Zustand des Agent-Servers wiederhergestellt werden kann. Das Agent-Backup selbst enthält keine Tenant-Daten.

Ein Agent-Backup kann ausschließlich auf einem Finalgrade-seitig leeren System wiederhergestellt werden. Der Restore löscht oder synchronisiert keine bestehenden Tenants und bricht bei vorhandenen Tenant-Ressourcen ab.

### Verschlüsselung

Tenant-Backups werden mit age verschlüsselt. Die Schlüsselpaare (Public Key = Recipient, Private Key = Identity) werden ausschließlich in der Root-Secrets-Datei gespeichert, die nur vom Privileged Helper gelesen werden kann. Die Schlüssel können rotiert werden. Pro Backup wird der Backup-Key gespeichert, mit dem man das verwendete Schlüssel-Paar identifizieren kann. Als Schlüssel werden nur post quantum hybrid Keys zugelassen.

Pro Server wird ein Master-Recipient-Key angegeben. Dieser wird außerhalb des Servers erzeugt. Mit dem Master-Recipient-Key wird das Agent-Backup verschlüsselt. Außerdem wird der Master-Recipient-Key als zusätzlicher Schlüssel für die Tenant-Backups verwendet.

Im Desaster-Fall ist es so möglich, mit Hilfe des Master-Idenity-Keys die Agent-Backups und die Tenant-Backups zu entschlüsseln und das gesamte System wiederherzustellen. Das Master-Schlüssel-Paar wird nicht auf dem Server gespeichert und sollte in digitaler und analoger Form redundant außerhalb des Servers gesichert werden.

### Ressourcen-Isolation

Um sicherzustellen, dass ein Tenant nicht die Ressourcen des Hosts oder anderer Tenants verbraucht, werden die systemd-Units der Tenants mit Limits versehen:

- MemoryMax
- CPUQuota
- TasksMax
- LimitNOFILE (maximale Anzahl offener Dateien)

### Löschen von Tenants

Der Lösch-Befehl markiert zunächst die Schulinstanz als gelöscht. Anschließend wird die systemd-Unit gestoppt. Als gelöscht markierte Tenants werden nicht mehr im Control-Panel angezeigt und können auch nicht mehr über die Agent-CLI gestartet werden.

Nach einer konfigurierbaren Zeitspanne wird die Schulinstanz endgültig gelöscht. Dabei werden die systemd-Unit, der Tenant-Benutzer und die Tenant-Gruppe entfernt. Außerdem wird das gesamte Tenant-Verzeichnis einschließlich Backups, Lizenz und Secrets gelöscht. Der Inhalt von `app` wird zuvor mit den Rechten des Tenants geleert, bevor der Rest als Root entfernt wird. Benutzer und Gruppe werden erst danach entfernt, damit keine Datei mit einer verwaisten (wiederverwendbaren) GID zurückbleibt. Die Metadaten der Backups werden anschließend mit den abgelaufenen Backups bereinigt; lokale Backups eines gelöschten Tenants sind damit nicht mehr vorhanden, S3-Backups bleiben bis zum Ablauf ihrer Aufbewahrungsfrist bestehen.

Der Helper übernimmt keinen zu löschenden Dateipfad als Argument. Der Pfad wird
ausschließlich aus der validierten Tenant-ID und einem fest codierten
Basisverzeichnis gebildet.

Vor dem Löschen wird geprüft:

- Der Tenant ist in der Datenbank als gelöscht markiert.
- Der berechnete kanonische Pfad liegt unmittelbar unter dem erwarteten
  Tenant-Basisverzeichnis.
- Das Tenant-Verzeichnis ist kein symbolischer Link.
- Die systemd-Unit gehört zum selben registrierten Tenant.
- Der Linux-Benutzer und die Gruppe entsprechen der Tenant-ID.
- Die Instanz ist gestoppt.
- Die Karenzzeit ist abgelaufen.

## Ausblick: Control-Panel

Später soll es möglich sein, mehrere Server über den Agent über ein einheitliches Control-Panel zu verwalten. Das Control-Panel ist nicht Teil des Agents und wird nicht auf dem Server installiert. Der Agent kommuniziert ausschließlich über HTTPS mit dem Control-Panel.

Die Kommunikation zwischen Control-Panel und Agent erfolgt über eine REST-API des Control-Panels. Der Agent sendet regelmäßig Heartbeats an das Control-Panel. Der Agent sendet seinen aktuellen Status, zum Beispiel:

```json
{
	"requestId": "req_...",
	"agentVersion": "1.0.0",
	"instances": [
		{
			"instanceId": "",
			"status": "running",
			"version": "1.2.0"
		}
	]
}
```

Das Control-Panel antwortet mit einer Liste von Tasks, die der Agent ausführen soll.

```json
{
	"serverTime": "2026-08-19T21:08:00.000Z",
	"jobs": []
}
```

```json
{
	"jobs": [
		{
			"id": "job-123",
			"type": "instance.start",
			"instanceId": "school-4711"
		}
	]
}
```

Der Agent führt die Tasks aus und sendet das Ergebnis zurück an das Control-Panel. Er validiert die Tasks und deren Parameter mittels Zod.

Jeder Job besitzt eine global eindeutige ID, die lokal dauerhaft gespeichert
wird. Vor der Ausführung wird die Job-ID transaktional registriert.

Bereits abgeschlossene oder laufende Jobs werden nicht erneut ausgeführt.
Nach einem Prozess- oder Serverneustart wird der lokale Jobstatus
wiederhergestellt.

Jobs besitzen außerdem eine Ziel-Server-ID und eine Ablaufzeit. Abgelaufene
oder für einen anderen Server ausgestellte Jobs werden abgewiesen.

Das Control-Panel kann folgende Tasks an den Agenten senden:

- `create-school <school-id>`
- `delete-school <school-id>`
- `start-school <school-id>`
- `stop-school <school-id>`
- `restart-school <school-id>`
- `install-app-version <version>`
- `activate-app-version <school-id> <version>`
- `create-backup <school-id>`
- `restore-backup <school-id> <backup-id>`

Agent und Control-Panel teilen sich ein shared secret, das bei der Installation des Agents festgelegt wird und manuell auf dem Control-Panel eingetragen werden muss. Nachrichten werden mit HMAC-SHA256 signiert. Das shared-secret liegt außerhalb der Tenant-Verzeichnisse und ist ausschließlich durch `root` und den Agent-Dienst lesbar.

## Templates

Programmierbare Templates werden als vertrauenswürdiger Anwendungscode behandelt. Sie können sämtliche an sie übermittelten Daten verarbeiten und potenziell offenlegen. Daher erhalten ausschließlich explizit freigegebene, exakt versionierte und kryptografisch verifizierte Template-Releases Zugriff auf personenbezogene Daten.

Die iframe-Sandbox verhindert den direkten Zugriff eines Templates auf den Zustand, die Credentials und das DOM der Hauptanwendung. Sie schützt nicht die Daten, die dem Template bestimmungsgemäß zur Darstellung übermittelt werden.

Externe Fachleute können Vorlagen für ein Bundesland beitragen, aber der Code landet nur nach Review, Tests und Freigabe im offiziellen Finalgrade-Template-Repository. Das Repo wird bei jedem App-Release in das package kopiert.

Custom-Templates können in ein Verzeichnis unterhalb von `/var/lib/finalgrade/tenants/<tenant-id>/app/templates/` gespeichert werden. Die Sicherheit dieser Templates liegt in der Verantwortung des jeweiligen Tenants.
