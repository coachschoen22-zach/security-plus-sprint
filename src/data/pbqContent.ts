import type { DomainId } from '../types'

export interface PbqLabMeta {
  id: 'acl' | 'siem' | 'controls' | 'ir' | 'zones'
  domain: DomainId
  title: string
  minutes: number
  summary: string
}

export const PBQ_LABS: PbqLabMeta[] = [
  {
    id: 'acl',
    domain: 4,
    title: 'Firewall ACL order',
    minutes: 12,
    summary: 'Order first-match rules, keep required allows, and remove a dangerous any/any.',
  },
  {
    id: 'siem',
    domain: 4,
    title: 'SIEM and auth-log triage',
    minutes: 15,
    summary: 'Classify six authentication events and choose containment that preserves evidence.',
  },
  {
    id: 'controls',
    domain: 1,
    title: 'Security control matrix',
    minutes: 10,
    summary: 'Classify controls by category and by type the way the exam expects.',
  },
  {
    id: 'ir',
    domain: 4,
    title: 'Incident response order',
    minutes: 12,
    summary: 'Sequence the response lifecycle and contain active ransomware without destroying evidence.',
  },
  {
    id: 'zones',
    domain: 3,
    title: 'Zero Trust zone placement',
    minutes: 12,
    summary: 'Place enterprise assets into zones. Identity, data, OT, and guests do not share a flat LAN.',
  },
]

export interface AclRule {
  id: string
  label: string
  detail: string
  dangerous?: boolean
}

export const ACL_RULES: AclRule[] = [
  {
    id: 'ssh',
    label: 'Allow admin SSH',
    detail: 'ALLOW TCP 22 from jump host 10.20.20.5 to web server 10.10.10.20',
  },
  {
    id: 'https',
    label: 'Allow public HTTPS',
    detail: 'ALLOW TCP 443 from any to web server 10.10.10.20',
  },
  {
    id: 'app',
    label: 'Allow web to app tier',
    detail: 'ALLOW TCP 8443 from 10.10.10.20 to internal app 10.30.30.15',
  },
  {
    id: 'dns',
    label: 'Allow user DNS',
    detail: 'ALLOW UDP 53 from user LAN 10.40.40.0/24 to resolver 10.40.40.53',
  },
  {
    id: 'deny-dmz-in',
    label: 'Deny other inbound to DMZ',
    detail: 'DENY IP any to DMZ 10.10.10.0/24',
  },
  {
    id: 'deny-dmz-out',
    label: 'Deny DMZ to internal app net',
    detail: 'DENY IP 10.10.10.0/24 to 10.30.0.0/16',
  },
  {
    id: 'anyany',
    label: 'Allow all (legacy)',
    detail: 'ALLOW IP any to any',
    dangerous: true,
  },
]

export const ACL_REQUIRED_ENABLED = ['ssh', 'https', 'app', 'dns', 'deny-dmz-in', 'deny-dmz-out']

export interface SiemEvent {
  id: string
  time: string
  text: string
  answer: string
}

export const SIEM_CLASSES = [
  { id: 'brute', label: 'Brute force' },
  { id: 'spray', label: 'Password spray' },
  { id: 'travel', label: 'Impossible travel' },
  { id: 'priv', label: 'Privilege escalation' },
  { id: 'benign', label: 'Authorized IT activity' },
  { id: 'malware', label: 'Malicious execution' },
] as const

export const SIEM_EVENTS: SiemEvent[] = [
  {
    id: 'e1',
    time: '09:02',
    answer: 'brute',
    text: 'Account j.okonkwo: 26 failed RDP attempts from 203.0.113.44 in three minutes, then one success. No other accounts were tried.',
  },
  {
    id: 'e2',
    time: '09:07',
    answer: 'spray',
    text: 'One failed VPN authentication each for 40 unrelated accounts, all from 203.0.113.44, within five minutes. No successes.',
  },
  {
    id: 'e3',
    time: '09:14–09:41',
    answer: 'travel',
    text: 'j.okonkwo VPN success from Norfolk, VA at 09:14, then a VPN success from Frankfurt at 09:41 the same morning.',
  },
  {
    id: 'e4',
    time: '09:48',
    answer: 'priv',
    text: 'j.okonkwo added service account svc-backup to Domain Admins. No change ticket is open.',
  },
  {
    id: 'e5',
    time: '10:05',
    answer: 'benign',
    text: 'Help-desk account svc-hd reset a.patel’s password. Ticket INC-44192 is open, assigned to that tech, and the user was verified on the callback number on file.',
  },
  {
    id: 'e6',
    time: '10:11',
    answer: 'malware',
    text: 'On WKS-1842 after the j.okonkwo logon, winword.exe launched powershell.exe -enc … and the host opened TCP 443 to a domain registered yesterday.',
  },
]

export interface SiemAction {
  id: string
  label: string
  correct: boolean
}

export const SIEM_ACTIONS: SiemAction[] = [
  { id: 'disable-user', label: 'Disable j.okonkwo and require a password reset from a known-good channel', correct: true },
  { id: 'isolate', label: 'Isolate WKS-1842 from the network', correct: true },
  { id: 'revert-sa', label: 'Remove svc-backup from Domain Admins and rotate its credential', correct: true },
  { id: 'block-ip', label: 'Block 203.0.113.44 at the VPN concentrator and the edge', correct: true },
  { id: 'preserve', label: 'Preserve the SIEM logs and open an incident ticket', correct: true },
  { id: 'power-dc', label: 'Power off the domain controllers immediately', correct: false },
  { id: 'wipe-siem', label: 'Delete the SIEM indexes so new alerts have room', correct: false },
  { id: 'broadcast', label: 'Email the encoded PowerShell to the whole department', correct: false },
]

export const CONTROL_CATEGORIES = ['Technical', 'Managerial', 'Operational', 'Physical'] as const
export const CONTROL_TYPES = ['Preventive', 'Detective', 'Corrective', 'Deterrent', 'Compensating', 'Directive'] as const

export interface ControlItem {
  id: string
  prompt: string
  category: (typeof CONTROL_CATEGORIES)[number]
  type: (typeof CONTROL_TYPES)[number]
}

export const CONTROL_ITEMS: ControlItem[] = [
  {
    id: 'fw',
    prompt: 'Perimeter firewall rule that drops unsolicited inbound Telnet.',
    category: 'Technical',
    type: 'Preventive',
  },
  {
    id: 'policy',
    prompt: 'The written information security policy, approved by leadership, that states mandatory program intent.',
    category: 'Managerial',
    type: 'Directive',
  },
  {
    id: 'siem',
    prompt: 'SIEM correlation rule that raises an alert on impossible travel.',
    category: 'Technical',
    type: 'Detective',
  },
  {
    id: 'restore',
    prompt: 'The on-call admin follows the documented procedure and restores the file share from last night’s backup.',
    category: 'Operational',
    type: 'Corrective',
  },
  {
    id: 'bollard',
    prompt: 'Bollards installed in the drive lane in front of the data-center doors.',
    category: 'Physical',
    type: 'Preventive',
  },
  {
    id: 'camera',
    prompt: 'A camera that records the data-center door for later review. It does not lock the door.',
    category: 'Physical',
    type: 'Detective',
  },
  {
    id: 'jump',
    prompt: 'VPN MFA is broken. Until it is repaired, administrators may reach production only from the jump host.',
    category: 'Technical',
    type: 'Compensating',
  },
  {
    id: 'sign',
    prompt: 'A yard sign that says the premises are under video surveillance.',
    category: 'Physical',
    type: 'Deterrent',
  },
]

export const IR_PHASES = [
  { id: 'prep', label: 'Preparation' },
  { id: 'detect', label: 'Detection and analysis' },
  { id: 'contain', label: 'Containment' },
  { id: 'erad', label: 'Eradication' },
  { id: 'recover', label: 'Recovery' },
  { id: 'lessons', label: 'Post-incident activity' },
] as const

export interface IrAction {
  id: string
  label: string
  correct: boolean
}

export const IR_ACTIONS: IrAction[] = [
  { id: 'isolate', label: 'Isolate the file server from the network while encryption is still running', correct: true },
  { id: 'evidence', label: 'Preserve logs and follow the evidence-handling procedure before any wipe', correct: true },
  { id: 'scope', label: 'Identify other hosts talking to the same payload domain', correct: true },
  { id: 'notify', label: 'Notify the incident lead on the out-of-band contact in the plan', correct: true },
  { id: 'pay', label: 'Pay the ransom from the team card so shares come back faster', correct: false },
  { id: 'format', label: 'Format the volume immediately, before anyone collects evidence', correct: false },
  { id: 'post', label: 'Post the ransom note in the company-wide chat', correct: false },
]

export interface ZoneAsset {
  id: string
  label: string
  detail: string
  zone: string
}

export const ZONES = [
  { id: 'guest', label: 'Guest', detail: 'Internet-facing visitors. No path to internal systems.' },
  { id: 'dmz', label: 'DMZ', detail: 'Public services. Reachable from the internet, not a home for identity or payroll.' },
  { id: 'user', label: 'Corporate user', detail: 'Employee workstations. No domain controllers or crown-jewel databases.' },
  { id: 'ztna', label: 'External access (ZTNA)', detail: 'Contractors and other outsiders. Per-app access, not a LAN address.' },
  { id: 'priv', label: 'Privileged', detail: 'Identity systems and admin jump hosts. Off the user LAN.' },
  { id: 'data', label: 'Sensitive data', detail: 'Systems that store restricted business data such as payroll.' },
  { id: 'backup', label: 'Isolated backup', detail: 'Backup copies that production hosts cannot rewrite.' },
  { id: 'ot', label: 'OT', detail: 'Industrial and building-control devices. Segmented from IT.' },
  { id: 'soc', label: 'Security operations', detail: 'SIEM and detection systems, separated from the assets they watch.' },
] as const

export const ZONE_ASSETS: ZoneAsset[] = [
  { id: 'web', label: 'Public marketing website', detail: 'Must be reachable from the internet.', zone: 'dmz' },
  { id: 'guest', label: 'Guest wireless clients', detail: 'Visitors. No internal access.', zone: 'guest' },
  { id: 'laptop', label: 'Employee laptops', detail: 'Standard workforce devices.', zone: 'user' },
  { id: 'contractor', label: 'Contractor laptops', detail: 'Reach one approved app only. They do not join the corporate LAN.', zone: 'ztna' },
  { id: 'jump', label: 'Admin jump host', detail: 'The only interactive admin path into production.', zone: 'priv' },
  { id: 'dc', label: 'Domain controllers', detail: 'Identity. Keep them off the user LAN.', zone: 'priv' },
  { id: 'payroll', label: 'Payroll database', detail: 'Restricted business data. Not a public service.', zone: 'data' },
  { id: 'backup', label: 'Backup repository', detail: 'Must survive ransomware on the file servers it protects.', zone: 'backup' },
  { id: 'plc', label: 'Badge-reader controller', detail: 'Building OT. Safety and availability matter, and it is fragile.', zone: 'ot' },
  { id: 'siem', label: 'SIEM cluster', detail: 'Collects logs. It is not a general user server.', zone: 'soc' },
]
