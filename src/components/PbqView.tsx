import { useMemo, useState } from 'react'
import {
  ACL_RULES,
  CONTROL_CATEGORIES,
  CONTROL_ITEMS,
  CONTROL_TYPES,
  IR_ACTIONS,
  IR_PHASES,
  PBQ_LABS,
  SIEM_ACTIONS,
  SIEM_CLASSES,
  SIEM_EVENTS,
  ZONE_ASSETS,
  ZONES,
} from '../data/pbqContent'
import { domainById } from '../data/domains'
import { gradeAcl, gradeControls, gradeIr, gradeSiem, gradeZones } from '../lib/gradePbq'
import { cn } from '../lib/cn'
import { shuffle } from '../lib/random'
import type { GradeResult } from '../types'
import { useProgress } from '../state/progress'
import { Button, Card } from './ui'

export function PbqView({ labParam }: { labParam: string | null }) {
  const { progress } = useProgress()
  const [lab, setLab] = useState(PBQ_LABS.some((item) => item.id === labParam) ? labParam! : PBQ_LABS[0]!.id)
  const current = PBQ_LABS.find((item) => item.id === lab) ?? PBQ_LABS[0]!

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">PBQ labs</h1>
        <p className="mt-1 max-w-2xl text-sm leading-relaxed text-muted">
          Five performance-based drills. Grade when you are ready. The walkthrough appears after you grade, and an 80% is marked cleared. These are original scenarios, not copies of exam items.
        </p>
      </div>
      <div className="grid gap-2 sm:grid-cols-2">
        {PBQ_LABS.map((item) => {
          const record = progress.pbq[item.id]
          return (
            <button key={item.id} onClick={() => setLab(item.id)} className={cn('rounded-lg border p-3 text-left', lab === item.id ? 'border-accent bg-soft' : 'border-line bg-card')}>
              <span className="text-xs text-faint">{domainById(item.domain).code} · {item.minutes} min</span>
              <span className="mt-1 block text-sm font-medium">{item.title}</span>
              <span className="mt-1 block text-xs text-muted">{record ? `Best ${record.best}% · ${record.attempts} attempt${record.attempts === 1 ? '' : 's'}` : 'Not attempted'}</span>
            </button>
          )
        })}
      </div>
      <Card className="p-5">
        <h2 className="text-lg font-semibold">{current.title}</h2>
        <p className="mt-1 text-sm text-muted">{current.summary}</p>
        <div className="mt-4">
          {current.id === 'acl' && <AclLab />}
          {current.id === 'siem' && <SiemLab />}
          {current.id === 'controls' && <ControlLab />}
          {current.id === 'ir' && <IrLab />}
          {current.id === 'zones' && <ZoneLab />}
        </div>
      </Card>
    </div>
  )
}

function useGrade(labId: string) {
  const { recordLab } = useProgress()
  const [result, setResult] = useState<GradeResult | null>(null)
  function commit(next: GradeResult) {
    setResult(next)
    recordLab(labId, next.score)
  }
  return { result, commit, clear: () => setResult(null) }
}

function GradePanel({ result }: { result: GradeResult | null }) {
  if (!result) return null
  return (
    <div className="mt-4 space-y-2 rounded-md border border-line bg-bg p-3">
      <p className="text-sm font-medium">Score {result.score}% · {result.correct}/{result.total} checks</p>
      <ul className="space-y-2">
        {result.checks.map((check) => (
          <li key={check.id} className="text-sm leading-relaxed">
            <span className={check.ok ? 'text-pass' : 'text-fail'}>{check.ok ? 'Met. ' : 'Missed. '}</span>
            <span className="font-medium text-ink">{check.label}. </span>
            <span className="text-muted">{check.detail}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

function move(ids: string[], index: number, dir: -1 | 1): string[] {
  const next = ids.slice()
  const j = index + dir
  if (j < 0 || j >= next.length) return next
  const tmp = next[index]!
  next[index] = next[j]!
  next[j] = tmp
  return next
}

function AclLab() {
  const [order, setOrder] = useState(() => shuffle(ACL_RULES.map((rule) => rule.id)))
  const [disabled, setDisabled] = useState<string[]>([])
  const { result, commit, clear } = useGrade('acl')
  const byId = Object.fromEntries(ACL_RULES.map((rule) => [rule.id, rule]))
  return (
    <div>
      <p className="text-sm leading-relaxed text-muted">
        A screened subnet holds web server 10.10.10.20. The public must reach it on TCP 443. Administrators reach it on TCP 22 only from jump host 10.20.20.5. The web server must reach app server 10.30.30.15 on TCP 8443, and nothing else in 10.30.0.0/16. User LAN 10.40.40.0/24 must reach DNS at 10.40.40.53 on UDP 53. The firewall is first-match. Implicit deny is locked at the bottom. Disable anything that should not exist.
      </p>
      <ol className="mt-3 space-y-2">
        {order.map((id, index) => {
          const rule = byId[id]!
          const off = disabled.includes(id)
          return (
            <li key={id} className={cn('rounded-md border border-line p-3', off && 'opacity-60')}>
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <p className="text-sm font-medium">{index + 1}. {rule.label}</p>
                  <p className="font-mono text-xs text-muted">{rule.detail}</p>
                </div>
                <div className="flex gap-1">
                  <Button variant="ghost" aria-label={`Move ${rule.label} up`} onClick={() => { setOrder(move(order, index, -1)); clear() }}>Up</Button>
                  <Button variant="ghost" aria-label={`Move ${rule.label} down`} onClick={() => { setOrder(move(order, index, 1)); clear() }}>Down</Button>
                </div>
              </div>
              <label className="mt-2 flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={!off}
                  onChange={() => {
                    setDisabled(off ? disabled.filter((item) => item !== id) : [...disabled, id])
                    clear()
                  }}
                />
                Enabled
              </label>
            </li>
          )
        })}
        <li className="rounded-md border border-dashed border-line px-3 py-2 text-sm text-muted">Implicit deny — locked, always last</li>
      </ol>
      <div className="mt-3">
        <Button onClick={() => commit(gradeAcl(order, disabled))}>Grade ACL</Button>
      </div>
      <GradePanel result={result} />
    </div>
  )
}

function SiemLab() {
  const [classes, setClasses] = useState<Record<string, string>>({})
  const [actions, setActions] = useState<string[]>([])
  const { result, commit, clear } = useGrade('siem')
  return (
    <div className="space-y-3">
      <p className="text-sm leading-relaxed text-muted">
        Classify each authentication event, then select every containment action that belongs. Leave the harmful ones off. The help-desk reset is real work. Do not treat it as hostile.
      </p>
      {SIEM_EVENTS.map((event) => (
        <div key={event.id} className="rounded-md border border-line p-3">
          <p className="font-mono text-xs text-faint">{event.time}</p>
          <p className="mt-1 text-sm leading-relaxed">{event.text}</p>
          <label className="mt-2 block text-xs text-faint" htmlFor={event.id}>Classification</label>
          <select
            id={event.id}
            className="mt-1 w-full rounded-md border border-line bg-card px-2 py-2 text-sm"
            value={classes[event.id] ?? ''}
            onChange={(eventChange) => { setClasses({ ...classes, [event.id]: eventChange.target.value }); clear() }}
          >
            <option value="">Select</option>
            {SIEM_CLASSES.map((item) => (
              <option key={item.id} value={item.id}>{item.label}</option>
            ))}
          </select>
        </div>
      ))}
      <fieldset>
        <legend className="text-sm font-medium">Containment</legend>
        <div className="mt-2 space-y-2">
          {SIEM_ACTIONS.map((action) => (
            <label key={action.id} className="flex items-start gap-2 text-sm">
              <input
                type="checkbox"
                className="mt-1"
                checked={actions.includes(action.id)}
                onChange={() => {
                  setActions(actions.includes(action.id) ? actions.filter((id) => id !== action.id) : [...actions, action.id])
                  clear()
                }}
              />
              {action.label}
            </label>
          ))}
        </div>
      </fieldset>
      <Button onClick={() => commit(gradeSiem(classes, actions))}>Grade triage</Button>
      <GradePanel result={result} />
    </div>
  )
}

function ControlLab() {
  const [answers, setAnswers] = useState<Record<string, { category?: string; type?: string }>>({})
  const { result, commit, clear } = useGrade('controls')
  return (
    <div className="space-y-3">
      <p className="text-sm leading-relaxed text-muted">
        Give each control its category and its type. Use the primary label. A camera that only records is detective. A sign is deterrent. A restore performed by an on-call admin is an operational procedure.
      </p>
      {CONTROL_ITEMS.map((item) => (
        <div key={item.id} className="rounded-md border border-line p-3">
          <p className="text-sm">{item.prompt}</p>
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            <select className="rounded-md border border-line bg-card px-2 py-2 text-sm" value={answers[item.id]?.category ?? ''} aria-label={`${item.prompt} category`} onChange={(event) => { setAnswers({ ...answers, [item.id]: { ...answers[item.id], category: event.target.value } }); clear() }}>
              <option value="">Category</option>
              {CONTROL_CATEGORIES.map((value) => <option key={value}>{value}</option>)}
            </select>
            <select className="rounded-md border border-line bg-card px-2 py-2 text-sm" value={answers[item.id]?.type ?? ''} aria-label={`${item.prompt} type`} onChange={(event) => { setAnswers({ ...answers, [item.id]: { ...answers[item.id], type: event.target.value } }); clear() }}>
              <option value="">Type</option>
              {CONTROL_TYPES.map((value) => <option key={value}>{value}</option>)}
            </select>
          </div>
        </div>
      ))}
      <Button onClick={() => commit(gradeControls(answers))}>Grade matrix</Button>
      <GradePanel result={result} />
    </div>
  )
}

function IrLab() {
  const [order, setOrder] = useState<string[]>(() => shuffle(IR_PHASES.map((phase) => phase.id)))
  const [actions, setActions] = useState<string[]>([])
  const { result, commit, clear } = useGrade('ir')
  const labels = Object.fromEntries(IR_PHASES.map((phase) => [phase.id, phase.label]))
  return (
    <div className="space-y-3">
      <p className="text-sm leading-relaxed text-muted">
        Order the incident-response lifecycle from first to last. Then choose the containment actions for a file server that is still encrypting shares. Do not pay, do not wipe first, and do not broadcast the note.
      </p>
      <ol className="space-y-2">
        {order.map((id, index) => (
          <li key={id} className="flex items-center justify-between gap-2 rounded-md border border-line px-3 py-2">
            <span className="text-sm">{index + 1}. {labels[id]}</span>
            <span className="flex gap-1">
              <Button variant="ghost" aria-label={`Move ${labels[id]} up`} onClick={() => { setOrder(move(order, index, -1)); clear() }}>Up</Button>
              <Button variant="ghost" aria-label={`Move ${labels[id]} down`} onClick={() => { setOrder(move(order, index, 1)); clear() }}>Down</Button>
            </span>
          </li>
        ))}
      </ol>
      <div className="space-y-2">
        {IR_ACTIONS.map((action) => (
          <label key={action.id} className="flex items-start gap-2 text-sm">
            <input type="checkbox" className="mt-1" checked={actions.includes(action.id)} onChange={() => { setActions(actions.includes(action.id) ? actions.filter((id) => id !== action.id) : [...actions, action.id]); clear() }} />
            {action.label}
          </label>
        ))}
      </div>
      <Button onClick={() => commit(gradeIr(order, actions))}>Grade response</Button>
      <GradePanel result={result} />
    </div>
  )
}

function ZoneLab() {
  const [placement, setPlacement] = useState<Record<string, string>>({})
  const { result, commit, clear } = useGrade('zones')
  const zoneHelp = useMemo(() => ZONES, [])
  return (
    <div className="space-y-3">
      <p className="text-sm leading-relaxed text-muted">
        Place each asset. Contractors do not join the corporate LAN. Domain controllers and the jump host stay off the user network. Payroll is not in the DMZ. The badge controller is OT. Guest wireless is isolated. Backups must survive ransomware on the servers they protect. The SIEM is a security-operations system.
      </p>
      <ul className="grid gap-2 text-xs text-muted sm:grid-cols-2">
        {zoneHelp.map((zone) => (
          <li key={zone.id}><span className="font-medium text-ink">{zone.label}. </span>{zone.detail}</li>
        ))}
      </ul>
      {ZONE_ASSETS.map((asset) => (
        <div key={asset.id} className="rounded-md border border-line p-3">
          <p className="text-sm font-medium">{asset.label}</p>
          <p className="text-xs text-muted">{asset.detail}</p>
          <select className="mt-2 w-full rounded-md border border-line bg-card px-2 py-2 text-sm" value={placement[asset.id] ?? ''} aria-label={`Zone for ${asset.label}`} onChange={(event) => { setPlacement({ ...placement, [asset.id]: event.target.value }); clear() }}>
            <option value="">Select a zone</option>
            {ZONES.map((zone) => <option key={zone.id} value={zone.id}>{zone.label}</option>)}
          </select>
        </div>
      ))}
      <Button onClick={() => commit(gradeZones(placement))}>Grade placement</Button>
      <GradePanel result={result} />
    </div>
  )
}
