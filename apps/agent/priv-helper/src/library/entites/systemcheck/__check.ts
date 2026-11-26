import { z } from 'zod'

/**
 * Schema-Version unabhängig von der Agent- oder Helper-Version.
 * So kann der Agent unterschiedliche Output-Versionen gezielt behandeln.
 */
export const SYSTEM_CHECK_SCHEMA_VERSION = 1 as const

/**
 * Stabile IDs aller unterstützten Prüfungen.
 *
 * Die IDs sind Bestandteil der Schnittstelle zwischen Helper und Agent.
 * Bestehende IDs sollten daher nicht umbenannt oder semantisch verändert
 * werden. Neue Checks können ergänzt werden.
 */
export const SystemCheckIdSchema = z.enum([
  // Installation
  'installation.base-directory',
  'installation.package-json',
  'installation.package-lock',
  'installation.agent-package',
  'installation.agent-entrypoint',
  'installation.helper-entrypoint',
  'installation.bin-agent',
  'installation.bin-helper',
  'installation.cli-symlink',
  'installation.package-version',
  'installation.agent-self-test',

  // Eigentümer und Dateirechte
  'permissions.installation-owner',
  'permissions.installation-modes',
  'permissions.installation-not-group-writable',
  'permissions.installation-not-world-writable',
  'permissions.agent-executable',
  'permissions.helper-executable',
  'permissions.config',
  'permissions.root-secrets',
  'permissions.agent-secrets',
  'permissions.agent-database',
  'permissions.apps-directory',
  'permissions.tenant-base-directory',
  'permissions.backup-base-directory',

  // Benutzer und Gruppen
  'identity.agent-user',
  'identity.agent-group',
  'identity.agent-no-login-shell',
  'identity.tenant-users',
  'identity.tenant-groups',
  'identity.tenant-no-login-shells',
  'identity.tenant-no-home-directories',

  // sudo und Helper
  'sudoers.syntax',
  'sudoers.helper-rule',
  'sudoers.helper-path',
  'sudoers.no-unexpected-agent-rules',
  'helper.owner',
  'helper.permissions',
  'helper.root-execution',
  'helper.self-test',

  // Agent-State
  'agent.config-valid',
  'agent.agent-secrets-valid',
  'agent.root-secrets-valid',
  'agent.database-exists',
  'agent.database-integrity',
  'agent.database-schema',
  'agent.state-consistency',

  // Agent systemd
  'agent-service.unit-exists',
  'agent-service.unit-owner',
  'agent-service.unit-verify',
  'agent-service.enabled',
  'agent-service.active',
  'agent-service.expected-user',
  'agent-service.executable-path',
  'agent-service.environment',

  // Release-Manifest
  'release-manifest.exists',
  'release-manifest.owner',
  'release-manifest.permissions',
  'release-manifest.schema',
  'release-manifest.signature',
  'release-manifest.sequence',
  'release-manifest.app-versions',
  'release-manifest.hashes',

  // Installierte App-Releases
  'app-releases.directory-layout',
  'app-releases.version-names',
  'app-releases.package-json',
  'app-releases.entrypoints',
  'app-releases.owner',
  'app-releases.permissions',
  'app-releases.manifest-membership',
  'app-releases.integrity',

  // Tenant-Registry und Tenant-Ressourcen
  'tenants.registry-readable',
  'tenants.ids-valid',
  'tenants.ids-unique',
  'tenants.users-exist',
  'tenants.groups-exist',
  'tenants.directories-exist',
  'tenants.directory-owners',
  'tenants.directory-permissions',
  'tenants.directory-boundaries',
  'tenants.no-directory-symlinks',
  'tenants.units-exist',
  'tenants.units-owned-by-root',
  'tenants.units-match-registry',
  'tenants.users-match-registry',
  'tenants.groups-match-registry',
  'tenants.ports-match-registry',
  'tenants.active-releases-exist',
  'tenants.deleted-state-consistency',
  'tenants.overall-consistency',

  // Tenant systemd
  'tenant-services.unit-verify',
  'tenant-services.security-score',
  'tenant-services.expected-user',
  'tenant-services.expected-group',
  'tenant-services.no-new-privileges',
  'tenant-services.filesystem-sandbox',
  'tenant-services.device-sandbox',
  'tenant-services.kernel-sandbox',
  'tenant-services.private-tmp',
  'tenant-services.protect-system',
  'tenant-services.protect-home',
  'tenant-services.memory-limit',
  'tenant-services.cpu-limit',
  'tenant-services.tasks-limit',
  'tenant-services.open-files-limit',

  // Netzwerk
  'network.tenant-listeners',
  'network.tenant-loopback-only',
  'network.tenant-port-range',
  'network.tenant-port-uniqueness',
  'network.public-listeners',
  'network.caddy-public-listener',
  'network.caddy-admin-not-tcp',
  'network.control-panel-https',

  // Firewall
  'firewall.available',
  'firewall.active',
  'firewall.tenant-port-range-blocked',
  'firewall.ipv4-rules',
  'firewall.ipv6-rules',

  // Caddy
  'caddy.installed',
  'caddy.service-active',
  'caddy.service-enabled',
  'caddy.config-exists',
  'caddy.config-owner',
  'caddy.config-permissions',
  'caddy.config-valid',
  'caddy.admin-socket-directory',
  'caddy.admin-socket',
  'caddy.admin-socket-permissions',
  'caddy.domain-uniqueness',
  'caddy.domain-tenant-mapping',
  'caddy.upstream-mapping',
  'caddy.request-body-limit',
  'caddy.header-size-limit',
  'caddy.read-timeout',
  'caddy.dial-timeout',
  'caddy.response-header-timeout',

  // Backups
  'backups.base-directory',
  'backups.tenant-directories',
  'backups.directory-owners',
  'backups.directory-permissions',
  'backups.no-symlinks',
  'backups.staging-directories',
  'backups.encryption-key',
  'backups.retention-config',
  'backups.s3-config',
  'backups.s3-credentials',
  'backups.s3-scope',
  'backups.stale-staging-files',

  // Jobs
  'jobs.table-exists',
  'jobs.unique-id-constraint',
  'jobs.running-job-recovery',
  'jobs.expired-job-handling',
  'jobs.server-id-validation',

  // Host
  'host.node-version',
  'host.npm-installed',
  'host.memory-availability',
  'host.systemd-version',
  'host.caddy-version',
  'host.disk-space',
  'host.inode-space',
  'host.clock',
])

export type SystemCheckId = z.infer<typeof SystemCheckIdSchema>

export const SystemCheckCategorySchema = z.enum([
  'installation',
  'permissions',
  'identity',
  'sudoers',
  'helper',
  'agent',
  'agent-service',
  'release-manifest',
  'app-releases',
  'tenants',
  'tenant-services',
  'network',
  'firewall',
  'caddy',
  'backups',
  'jobs',
  'host',
])

export const SystemCheckStatusSchema = z.enum([
  /**
   * Die erwartete Eigenschaft wurde bestätigt.
   */
  'pass',

  /**
   * Der Check hat eine Abweichung festgestellt, die nicht unmittelbar eine
   * Sicherheitsgarantie verletzt.
   */
  'warning',

  /**
   * Eine Sicherheitsgarantie oder zwingende Betriebsanforderung ist verletzt.
   */
  'fail',

  /**
   * Der Check konnte aufgrund eines technischen Fehlers nicht ausgeführt
   * werden. Das ist nicht gleichbedeutend mit einem negativen Prüfergebnis.
   */
  'error',

  /**
   * Der Check ist auf diesem System oder für diese Konfiguration nicht
   * anwendbar.
   */
  'not_applicable',

  /**
   * Der Check wäre anwendbar, wurde aber bewusst nicht ausgeführt, etwa weil
   * eine optionale externe Verbindung nicht hergestellt werden soll.
   */
  'skipped',
])

export const SystemCheckSeveritySchema = z.enum([
  'info',
  'low',
  'medium',
  'high',
  'critical',
])

/**
 * Optionale Referenz auf die konkret geprüfte Ressource.
 *
 * `name` ist eine validierte logische Bezeichnung und kein frei verwendbarer
 * Dateipfad für nachfolgende privilegierte Aktionen.
 */
export const SystemCheckSubjectSchema = z
  .object({
    name: z.string().min(1).max(256),

    tenantId: z
      .string()
      .regex(/^[a-z][a-z0-9_-]{20}$/)
      .optional(),
    type: z.enum([
      'host',
      'file',
      'directory',
      'symlink',
      'user',
      'group',
      'systemd-unit',
      'socket',
      'listener',
      'firewall',
      'database',
      'release',
      'tenant',
      'backup',
      'configuration',
    ]),

    version: z.string().min(1).max(64).optional(),
  })
  .strict()

/**
 * Maschinenlesbare Ist- und Sollwerte.
 *
 * Die Werte bleiben bewusst auf primitive JSON-Typen beschränkt. Es werden
 * keine beliebigen verschachtelten Objekte, Secret-Werte oder vollständigen
 * Konfigurationsinhalte übertragen.
 */
export const SystemCheckValueSchema = z.union([
  z.string().max(2_048),
  z.number().finite(),
  z.boolean(),
  z.null(),
  z.array(z.string().max(512)).max(100),
  z.array(z.number().finite()).max(100),
])

/**
 * Fehlerdetails für Checks mit Status "error".
 *
 * stderr und Stacktraces sollten nicht ungefiltert an den Agent übertragen
 * werden. `code` muss aus einer lokal definierten Menge stammen.
 */
export const SystemCheckErrorSchema = z
  .object({
    code: z.string().regex(/^[A-Z][A-Z0-9_]{2,63}$/),
    message: z.string().min(1).max(2_048),
    retryable: z.boolean(),
  })
  .strict()

export const SystemCheckSchema = z
  .object({
    actual: SystemCheckValueSchema.optional(),
    category: SystemCheckCategorySchema,

    durationMs: z.number().int().min(0).max(3_600_000),

    error: SystemCheckErrorSchema.optional(),

    /**
     * Kurzer, redigierter Hinweis zur Nachvollziehbarkeit.
     *
     * Keine Secrets, Tokens, vollständigen Umgebungsvariablen,
     * Konfigurationsdateien oder unbeschränkte Prozessausgaben.
     */
    evidence: z.array(z.string().min(1).max(1_024)).max(20).default([]),

    expected: SystemCheckValueSchema.optional(),
    id: SystemCheckIdSchema,
    message: z.string().min(1).max(2_048),

    /**
     * Stabile Remediation-ID, über die der Agent eine bekannte
     * Handlungsempfehlung anzeigen kann.
     *
     * Der Helper liefert hier keine Shell-Befehle.
     */
    remediationId: z
      .string()
      .regex(/^[a-z][a-z0-9.-]{2,127}$/)
      .optional(),
    severity: SystemCheckSeveritySchema,
    status: SystemCheckStatusSchema,

    subject: SystemCheckSubjectSchema.optional(),

    title: z.string().min(1).max(160),
  })
  .strict()
  .superRefine((check, ctx) => {
    if (check.status === 'error' && !check.error) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Für status "error" muss error gesetzt sein.',
        path: ['error'],
      })
    }

    if (check.status !== 'error' && check.error) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'error darf nur bei status "error" gesetzt sein.',
        path: ['error'],
      })
    }

    if (check.status === 'pass' && check.severity === 'critical') {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Ein bestandener Check darf nicht "critical" sein.',
        path: ['severity'],
      })
    }

    if (
      (check.status === 'not_applicable' || check.status === 'skipped') &&
      (check.severity === 'high' || check.severity === 'critical')
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message:
          'Nicht anwendbare oder übersprungene Checks dürfen nicht high oder critical sein.',
        path: ['severity'],
      })
    }
  })

export const SystemCheckSummarySchema = z
  .object({
    critical: z.number().int().min(0),
    errors: z.number().int().min(0),
    failed: z.number().int().min(0),
    high: z.number().int().min(0),
    info: z.number().int().min(0),
    low: z.number().int().min(0),
    medium: z.number().int().min(0),
    notApplicable: z.number().int().min(0),
    passed: z.number().int().min(0),
    skipped: z.number().int().min(0),
    total: z.number().int().min(0),
    warnings: z.number().int().min(0),
  })
  .strict()

/**
 * `healthy` ist nur wahr, wenn kein Check fehlgeschlagen ist und kein
 * technischer Prüffehler aufgetreten ist.
 */
export const SystemCheckOverallStatusSchema = z.enum([
  'healthy',
  'degraded',
  'unhealthy',
  'incomplete',
])

export const SystemCheckOutputSchema = z
  .object({
    checkRunId: z.string().uuid(),

    checks: z.array(SystemCheckSchema).min(1).max(10_000),
    durationMs: z.number().int().min(0).max(3_600_000),
    finishedAt: z.string().datetime({ offset: true }),

    helperVersion: z
      .string()
      .regex(
        /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-[0-9A-Za-z.-]+)?(?:\+[0-9A-Za-z.-]+)?$/
      ),

    overallStatus: SystemCheckOverallStatusSchema,
    schemaVersion: z.literal(SYSTEM_CHECK_SCHEMA_VERSION),

    startedAt: z.string().datetime({ offset: true }),
    summary: SystemCheckSummarySchema,
  })
  .strict()
  .superRefine((output, ctx) => {
    const startedAt = Date.parse(output.startedAt)
    const finishedAt = Date.parse(output.finishedAt)

    if (finishedAt < startedAt) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'finishedAt darf nicht vor startedAt liegen.',
        path: ['finishedAt'],
      })
    }

    const counts = {
      critical: 0,
      errors: 0,
      failed: 0,
      high: 0,
      info: 0,
      low: 0,
      medium: 0,
      notApplicable: 0,
      passed: 0,
      skipped: 0,
      total: output.checks.length,
      warnings: 0,
    }

    const uniqueSubjects = new Set<string>()

    for (const check of output.checks) {
      switch (check.status) {
        case 'pass':
          counts.passed++
          break
        case 'warning':
          counts.warnings++
          break
        case 'fail':
          counts.failed++
          break
        case 'error':
          counts.errors++
          break
        case 'skipped':
          counts.skipped++
          break
        case 'not_applicable':
          counts.notApplicable++
          break
      }

      counts[check.severity]++

      const subjectKey = check.subject
        ? JSON.stringify({
            id: check.id,
            name: check.subject.name,
            tenantId: check.subject.tenantId,
            type: check.subject.type,
            version: check.subject.version,
          })
        : JSON.stringify({ id: check.id })

      if (uniqueSubjects.has(subjectKey)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: `Doppeltes Check-Ergebnis für ${check.id}.`,
          path: ['checks'],
        })
      }

      uniqueSubjects.add(subjectKey)
    }

    for (const [key, calculatedValue] of Object.entries(counts)) {
      const reportedValue = output.summary[key as keyof typeof output.summary]

      if (reportedValue !== calculatedValue) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: `Erwartet ${calculatedValue}, erhalten ${reportedValue}.`,
          path: ['summary', key],
        })
      }
    }

    const expectedOverallStatus:
      | 'healthy'
      | 'degraded'
      | 'unhealthy'
      | 'incomplete' =
      counts.errors > 0 || counts.skipped > 0
        ? 'incomplete'
        : counts.failed > 0
          ? 'unhealthy'
          : counts.warnings > 0
            ? 'degraded'
            : 'healthy'

    if (output.overallStatus !== expectedOverallStatus) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: `Erwarteter Gesamtstatus: ${expectedOverallStatus}.`,
        path: ['overallStatus'],
      })
    }
  })

export type SystemCheckStatus = z.infer<typeof SystemCheckStatusSchema>

export type SystemCheck = z.infer<typeof SystemCheckSchema>

export type SystemCheckOutput = z.infer<typeof SystemCheckOutputSchema>

const example: SystemCheckOutput = {
  checkRunId: 'd857af1d-2776-4ad7-bdc4-138714878242',
  checks: [
    {
      actual: 'root:root',
      category: 'permissions',
      durationMs: 4,
      evidence: [],
      expected: 'root:root',
      id: 'permissions.installation-owner',
      message: 'Die Agent-Installation gehört root:root.',
      severity: 'info',
      status: 'pass',
      subject: {
        name: '/opt/finalgrade-agent',
        type: 'directory',
      },
      title: 'Eigentümer der Agent-Installation',
    },
    {
      actual: 2.1,
      category: 'tenant-services',
      durationMs: 173,
      evidence: [
        'systemd-analyze security meldete einen Exposure-Wert von 2.1.',
      ],
      expected: 1.2,
      id: 'tenant-services.security-score',
      message:
        'Die Sicherheitsbewertung überschreitet den erlaubten Maximalwert.',
      remediationId: 'tenant-unit.security-score',
      severity: 'critical',
      status: 'fail',
      subject: {
        name: 'finalgrade-a12345678901234567890.service',
        tenantId: 'a12345678901234567890',
        type: 'systemd-unit',
      },
      title: 'systemd-Sicherheitsbewertung',
    },
    {
      actual: false,
      category: 'backups',
      durationMs: 1,
      evidence: [],
      expected: true,
      id: 'backups.s3-config',
      message: 'Es ist kein S3-kompatibler Backup-Speicher konfiguriert.',
      remediationId: 'backups.configure-s3',
      severity: 'medium',
      status: 'warning',
      subject: {
        name: 's3-backup',
        type: 'configuration',
      },
      title: 'S3-Backup-Konfiguration',
    },
  ],
  durationMs: 284,
  finishedAt: '2026-10-04T07:45:12.284Z',
  helperVersion: '1.4.2',
  overallStatus: 'unhealthy',
  schemaVersion: 1,
  startedAt: '2026-10-04T07:45:12.000Z',
  summary: {
    critical: 1,
    errors: 0,
    failed: 1,
    high: 0,
    info: 1,
    low: 0,
    medium: 1,
    notApplicable: 0,
    passed: 1,
    skipped: 0,
    total: 3,
    warnings: 1,
  },
}
