import {
  ACL_REQUIRED_ENABLED,
  ACL_RULES,
  CONTROL_ITEMS,
  IR_ACTIONS,
  IR_PHASES,
  SIEM_ACTIONS,
  SIEM_EVENTS,
  ZONE_ASSETS,
} from '../data/pbqContent'
import type { GradeCheck, GradeResult } from '../types'

function result(checks: GradeCheck[]): GradeResult {
  const correct = checks.filter((c) => c.ok).length
  const total = checks.length
  return {
    correct,
    total,
    score: total === 0 ? 0 : Math.round((100 * correct) / total),
    checks,
  }
}

function indexOf(order: readonly string[], id: string): number {
  return order.indexOf(id)
}

export function gradeAcl(order: readonly string[], disabled: readonly string[]): GradeResult {
  const off = new Set(disabled)
  const active = order.filter((id) => !off.has(id))
  const before = (allow: string, deny: string) => {
    const a = indexOf(active, allow)
    const d = indexOf(active, deny)
    return a !== -1 && d !== -1 && a < d
  }
  const checks: GradeCheck[] = [
    {
      id: 'anyany',
      ok: off.has('anyany'),
      label: 'Legacy any/any is disabled',
      detail: 'An allow-any rule matches everything that reaches it. First match would permit the rest of the internet. Delete it. Implicit deny already handles unmatched traffic.',
    },
    {
      id: 'https',
      ok: !off.has('https') && before('https', 'deny-dmz-in'),
      label: 'Public HTTPS is allowed and sits above the broad DMZ deny',
      detail: 'The web server must take TCP 443 from the internet. The “deny any to the DMZ” rule would shadow that allow if it is evaluated first.',
    },
    {
      id: 'ssh',
      ok: !off.has('ssh') && before('ssh', 'deny-dmz-in'),
      label: 'Jump-host SSH is allowed and sits above the broad DMZ deny',
      detail: 'Administration is a specific allow from 10.20.20.5 to TCP 22. It does not conflict with the public 443 allow because the port and source differ. It does conflict with a broad deny to the DMZ.',
    },
    {
      id: 'app',
      ok: !off.has('app') && before('app', 'deny-dmz-out'),
      label: 'Web-to-app 8443 is allowed and sits above the DMZ-to-internal deny',
      detail: 'The only east-west flow you want is the web tier to the app tier on 8443. A broad deny from the DMZ to 10.30.0.0/16 must come after that allow.',
    },
    {
      id: 'dns',
      ok: !off.has('dns'),
      label: 'User DNS stays enabled',
      detail: 'Clients still need UDP 53 to the internal resolver. That flow is not covered by the DMZ denies, so position relative to those denies does not shadow it.',
    },
    {
      id: 'denies',
      ok: ACL_REQUIRED_ENABLED.filter((id) => id.startsWith('deny-')).every((id) => !off.has(id)),
      label: 'Both explicit denies stay enabled',
      detail: 'Explicit denies document intent. The locked implicit deny at the bottom is still what blocks anything you forgot, but you should not rely on it alone for the DMZ boundary.',
    },
  ]
  const known = new Set(ACL_RULES.map((r) => r.id))
  if (order.length !== known.size || order.some((id) => !known.has(id))) {
    return result([
      {
        id: 'shape',
        ok: false,
        label: 'Rule list is incomplete',
        detail: 'Every rule has to remain in the list. Disable a rule instead of deleting it from the order.',
      },
    ])
  }
  return result(checks)
}

export function gradeSiem(classes: Record<string, string>, actions: readonly string[]): GradeResult {
  const selected = new Set(actions)
  const checks: GradeCheck[] = [
    ...SIEM_EVENTS.map((event) => ({
      id: event.id,
      ok: classes[event.id] === event.answer,
      label: `${event.time} classified correctly`,
      detail: eventDetail(event.answer),
    })),
    ...SIEM_ACTIONS.map((action) => ({
      id: action.id,
      ok: action.correct ? selected.has(action.id) : !selected.has(action.id),
      label: action.label,
      detail: action.correct
        ? 'This contains the account, the host, the source, or the evidence. Do all of them.'
        : 'This destroys identity services, destroys evidence, or spreads the payload. Leave it off.',
    })),
  ]
  return result(checks)
}

function eventDetail(answer: string): string {
  switch (answer) {
    case 'brute':
      return 'Many failures against one account, then a success, is brute force. Password spray touches many accounts once.'
    case 'spray':
      return 'One attempt across many accounts from one source is a spray, built to stay under a lockout threshold.'
    case 'travel':
      return 'Norfolk and Frankfurt inside half an hour is impossible travel. Treat both sessions as hostile until proven otherwise.'
    case 'priv':
      return 'A user adding a service account to Domain Admins, with no ticket, is privilege escalation.'
    case 'benign':
      return 'A help-desk reset tied to an open ticket and a verified callback is authorized work. Do not disable that tech on this evidence alone.'
    case 'malware':
      return 'Office spawning encoded PowerShell and a new domain on 443 is malicious execution, not a normal admin logon.'
    default:
      return ''
  }
}

export function gradeControls(
  answers: Record<string, { category?: string; type?: string }>,
): GradeResult {
  const checks: GradeCheck[] = CONTROL_ITEMS.flatMap((item) => {
    const given = answers[item.id] ?? {}
    return [
      {
        id: `${item.id}-cat`,
        ok: given.category === item.category,
        label: `${item.prompt} — category ${item.category}`,
        detail: categoryDetail(item.category),
      },
      {
        id: `${item.id}-type`,
        ok: given.type === item.type,
        label: `${item.prompt} — type ${item.type}`,
        detail: typeDetail(item.type),
      },
    ]
  })
  return result(checks)
}

function categoryDetail(category: string): string {
  switch (category) {
    case 'Technical':
      return 'Technology enforces this: firewalls, SIEM rules, jump-host restrictions.'
    case 'Managerial':
      return 'Leadership direction: policies and program decisions, not a device and not a person’s hands-on steps.'
    case 'Operational':
      return 'People carrying out a procedure. The restore runbook is operational even though the backup system is technical.'
    case 'Physical':
      return 'A tangible barrier, sensor, or notice in the physical world.'
    default:
      return ''
  }
}

function typeDetail(type: string): string {
  switch (type) {
    case 'Preventive':
      return 'Stops the action before damage. A firewall drop and a bollard are preventive.'
    case 'Detective':
      return 'Finds the event. It does not, by itself, stop it. Alerts and recordings are detective.'
    case 'Corrective':
      return 'Repairs damage after the event. A documented restore is corrective.'
    case 'Deterrent':
      return 'Discourages an actor. A sign does not physically stop anyone.'
    case 'Compensating':
      return 'A substitute used because the preferred control is missing or broken.'
    case 'Directive':
      return 'Mandates required behavior. A policy is directive.'
    default:
      return ''
  }
}

export function gradeIr(order: readonly string[], actions: readonly string[]): GradeResult {
  const selected = new Set(actions)
  const phaseChecks: GradeCheck[] = IR_PHASES.map((phase, index) => ({
    id: phase.id,
    ok: order[index] === phase.id,
    label: `Position ${index + 1} is ${phase.label}`,
    detail:
      'The lifecycle is preparation, detection and analysis, containment, eradication, recovery, then post-incident activity. Contain before you eradicate, and learn after the service is back.',
  }))
  const actionChecks: GradeCheck[] = IR_ACTIONS.map((action) => ({
    id: action.id,
    ok: action.correct ? selected.has(action.id) : !selected.has(action.id),
    label: action.label,
    detail: action.correct
      ? 'Stop the bleed, keep evidence, find the spread, and use the plan’s communication path.'
      : 'Paying, wiping first, or broadcasting the note makes the incident worse.',
  }))
  if (order.length !== IR_PHASES.length) {
    return result([
      {
        id: 'shape',
        ok: false,
        label: 'All six phases must be ordered',
        detail: 'Keep every phase in the list and move them until the sequence matches the lifecycle.',
      },
    ])
  }
  return result([...phaseChecks, ...actionChecks])
}

export function gradeZones(placement: Record<string, string>): GradeResult {
  const checks: GradeCheck[] = ZONE_ASSETS.map((asset) => ({
    id: asset.id,
    ok: placement[asset.id] === asset.zone,
    label: `${asset.label} belongs in the correct zone`,
    detail: zoneDetail(asset.id),
  }))
  return result(checks)
}

function zoneDetail(id: string): string {
  switch (id) {
    case 'web':
      return 'A public site lives in the DMZ. It is not an excuse to expose payroll or domain controllers.'
    case 'guest':
      return 'Guest wireless is its own isolated network.'
    case 'laptop':
      return 'Employees sit on the corporate user network. That network is not where identity or payroll live.'
    case 'contractor':
      return 'Contractors get per-application ZTNA. Placing them on the user LAN trusts a device you do not manage.'
    case 'jump':
      return 'The jump host is privileged infrastructure. It is the admin path, not a workstation VLAN.'
    case 'dc':
      return 'Domain controllers are identity systems. Zero Trust keeps them off the user LAN.'
    case 'payroll':
      return 'Payroll is sensitive data. It does not go in the DMZ.'
    case 'backup':
      return 'Backups are isolated so a compromised file server cannot encrypt the copies it needs.'
    case 'plc':
      return 'A badge controller is OT. Segment it from IT and do not treat it like a laptop.'
    case 'siem':
      return 'The SIEM is a security-operations system. Separate it from the hosts it monitors.'
    default:
      return ''
  }
}
