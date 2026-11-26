export const faqItems = [
  // {
  //   answer:
  //     'Mit einer PRO-Lizenz unterstützt du die Weiterentwicklung von FinalGrade. Die Einnahmen helfen dabei, neue Funktionen zu entwickeln, Fehler zu beheben und das Projekt langfristig bereitzustellen. Die PRO-Lizenz kostet 10 € pro Monat.',
  //   id: 'pro',
  //   question: 'Warum sollte ich eine PRO-Lizenz erwerben?',
  // },
  {
    answer:
      'Nein. FinalGrade orientiert sich am hinterlegten Curriculum und leitet daraus automatisch ab, welche Klassen, Kurse und Fächer existieren. Dadurch entfällt ein großer Teil der wiederkehrenden Verwaltungsarbeit zu Beginn jedes Schuljahres.',
    id: 'klassen',
    question: 'Muss ich jedes Jahr Klassen und Fächer neu anlegen?',
  },
  {
    answer:
      'Ja. Zeugnisse, Notenlisten und weitere Dokumente werden mit HTML, CSS und JavaScript erstellt (JSX). Vorlagen können individuell angepasst und über verschiedene Optionen konfiguriert werden. Änderungen lassen sich direkt in einer Live-Vorschau überprüfen und als PDF exportieren.',
    id: 'vorlagen',
    question: 'Kann man eigene Dokument-Vorlagen erstellen?',
  },
  {
    answer:
      'Ja. FinalGrade enthält bereits Vorlagen für Zeugnisse und und Empfangsbestätigungen für Schulen in Mecklenburg-Vorpommern.',
    id: 'existing-templates',
    question: 'Gibt es bereits fertige Vorlagen für Zeugnisse und Notenlisten?',
  },
  {
    answer:
      'Self-hosted bedeutet, dass FinalGrade auf einem eigenen Server der Schule oder des Schulträgers betrieben wird. Alle Daten verbleiben damit unter deiner Kontrolle.',
    id: 'selfhosted',
    question: 'Was heißt "self-hosted"?',
  },
  {
    answer:
      'Der vollständige Quellcode ist öffentlich einsehbar. Schulen und Administratoren können nachvollziehen, wie die Software arbeitet, Sicherheitsaspekte prüfen und bei Bedarf eigene Anpassungen vornehmen. Gleichzeitig profitiert das Projekt von Beiträgen der Community wie etwa Zeugnis-Vorlagen.',
    id: 'opensource',
    question: 'Was ist der Vorteil von Open Source?',
  },
  {
    answer:
      'FinalGrade wird als Open-Source-Projekt transparent entwickelt, sodass der Quellcode jederzeit überprüfbar ist. Da die Software selbst gehostet wird, behalten Schulen die Kontrolle über ihre Daten und entscheiden selbst über Serverstandort, Backups und Sicherheitsmaßnahmen.',
    id: 'sicherheit',
    question: 'Ist die Software sicher?',
  },

  {
    answer:
      'Aktuell noch nicht. FinalGrade befindet sich in einer frühen Phase und sucht Schulen, die das System ausprobieren und durch Feedback mitgestalten möchten. Gerade deshalb können Wünsche und Verbesserungsvorschläge noch direkt in die Entwicklung einfließen.',
    id: 'einsatz',
    question: 'Wird FinalGrade bereits irgendwo aktiv eingesetzt?',
  },

  {
    answer:
      'Eine Alpha-Version ist eine frühe Version der Software, die noch nicht alle Funktionen enthält und mit Sicherheit noch den einen oder anderen Fehler aufweist. Sie dient dazu, Feedback von Nutzern zu sammeln und die Software weiterzuentwickeln.',
    id: 'alpha-version',
    question: 'Was ist eine Alpha-Version?',
  },

  {
    answer:
      'Ja. Der Server-Agent ist für den Betrieb mehrerer voneinander getrennter Schulinstanzen ausgelegt. Jede Schule erhält eine eigene FinalGrade-Instanz, einen eigenen Linux-Benutzer, ein eigenes Datenverzeichnis, eine eigene Datenbank, einen eigenen systemd-Dienst und eigene Zugangsdaten.',
    id: 'mehrere-schulen',
    question:
      'Können mehrere Schulen auf einem gemeinsamen Server betrieben werden?',
  },
  {
    answer:
      'Jede Schulinstanz läuft unter einem eigenen Linux-Benutzer und kann nur auf ihr eigenes App-Datenverzeichnis zugreifen. Die übergeordneten Tenant-Verzeichnisse, Backups, Secrets, Programmdateien und systemd-Units können von der Schulinstanz weder verändert noch ersetzt werden. Zusätzlich werden Authentifizierung, Autorisierung, Rate-Limits und Ressourcenbegrenzungen unabhängig von der Herkunft einer Anfrage durchgesetzt.',
    id: 'mandantentrennung',
    question:
      'Wie werden die Daten verschiedener Schulen voneinander getrennt?',
  },

  {
    answer:
      'Die produktiven Daten jeder Schule liegen im eigenen App-Datenverzeichnis ihrer FinalGrade-Instanz. Der Betreiber entscheidet über Serverstandort, Hostinganbieter, Backupziele und Aufbewahrungsfristen. Dadurch kann FinalGrade in die Datenschutz-, Berechtigungs- und Löschkonzepte des jeweiligen Schulträgers eingebunden werden.',
    id: 'personenbezogene-daten',
    question: 'Wo werden die personenbezogenen Daten gespeichert?',
  },
] as const
