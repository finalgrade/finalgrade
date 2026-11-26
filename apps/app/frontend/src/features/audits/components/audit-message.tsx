import type { AuditAction } from '@repo/api/library/entites/audit/actions.js'
import type { AuditOutput } from '@repo/api/library/services/audit/dto/output.js'
import type { UserOutput } from '@repo/api/library/services/user/outputs/user.js'
import type { JSX } from 'react/jsx-runtime'
import { B, User } from './ui.js'

export type AuditInput<T extends AuditAction['type'] = AuditAction['type']> =
  Omit<AuditOutput, 'action'> & {
    action: Extract<AuditAction, { type: T }>
  }

type AuditMessageRecord = {
  [T in AuditAction['type']]: (props: {
    audit: AuditInput<T>
    actionUser: UserOutput | null
  }) => JSX.Element
}

export const AUDIT_MESSAGES = {
  'backup.create': ({ audit, actionUser }) => {
    if (audit.action.result.type === 'success') {
      return <>Backup wurde erfolgreich erstellt.</>
    }

    return <>Backup konnte nicht erstellt werden.</>
  },
  'backup.remote-upload': ({ audit, actionUser }) => {
    if (audit.action.result.type === 'success') {
      return (
        <>
          Ein <B>Backup</B> wurde erfolgreich hochgeladen.
        </>
      )
    }

    return (
      <>
        Ein <B>Backup</B> konnte nicht hochgeladen werden.
      </>
    )
  },
  'invalid-audit-action': ({ audit, actionUser }) => (
    <>
      Dieser Eintrag nutzt ein veraltetes Schema und kann daher nicht mehr
      angezeigt werden.
    </>
  ),
  'server.start': ({ audit, actionUser }) => {
    if (audit.action.result.type === 'success') {
      return <>Der Server wurde erfolgreich gestartet.</>
    }

    return <>Der Server konnte nicht gestartet werden.</>
  },
  'session.create': ({ audit, actionUser }) => {
    if (audit.action.result.type === 'success') {
      return <>{<User user={actionUser} />} hat sich angemeldet.</>
    }

    if (audit.action.result.reason.type === 'user-not-found') {
      return (
        <>
          Der Nutzer {audit.action.result.reason.userName} konnte nicht gefunden
          werden.
        </>
      )
    }

    let reason = ''

    switch (audit.action.result.reason.type) {
      case 'invalid-password':
        reason = 'Die Anmeldedaten waren ungültig.'
        break
      case 'password-reset-token-expired':
        reason = 'Der Passwort-Reset-Token ist abgelaufen.'
        break
      case 'password-reset-token-not-found':
        reason = 'Der Passwort-Reset-Token ist ungültig.'
        break
      case 'user-disabled':
        reason = 'Der Nutzer ist deaktiviert.'
        break
      default:
        audit.action.result.reason satisfies never
        reason = 'Unbekannter Grund.'
    }

    const userName = actionUser?.name || 'Ein unbekannter Nutzer'

    return (
      <>
        <B>{userName}</B> konnte sich nicht anmelden.
        <br />
        {reason}
      </>
    )
  },
  'snapshot.restore': ({ audit, actionUser }) => (
    <>
      <User user={actionUser} /> hat einen Snapshot wiederhergestellt.
    </>
  ),
  'user.change-password': ({ audit, actionUser }) => (
    <>
      <User user={actionUser} /> hat das Passwort eines Benutzers geändert.
    </>
  ),
  'user.change-role': ({ audit, actionUser }) => (
    <>
      <User user={actionUser} /> hat die Rolle eines Benutzers geändert.
    </>
  ),
  'user.create': ({ audit, actionUser }) => (
    <>
      <User user={actionUser} /> hat einen neuen Benutzer erstellt.
    </>
  ),
  'user.delete': ({ audit, actionUser }) => (
    <>
      <User user={actionUser} /> hat einen Benutzer gelöscht.
    </>
  ),
  'user.reset-password': ({ audit, actionUser }) => (
    <>
      <User user={actionUser} /> hat das Passwort eines Benutzers zurückgesetzt.
    </>
  ),
} satisfies AuditMessageRecord as AuditMessageRecord
