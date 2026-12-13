import { describe, expect, it } from 'vitest'
import { CONTROL_ITEMS, IR_PHASES, SIEM_ACTIONS, SIEM_EVENTS, ZONE_ASSETS } from '../data/pbqContent'
import { gradeAcl, gradeControls, gradeIr, gradeSiem, gradeZones } from './gradePbq'

describe('PBQ grading', () => {
  it('scores a correct ACL at 100 and rejects a shadowed allow', () => {
    const good = gradeAcl(
      ['ssh', 'https', 'app', 'dns', 'deny-dmz-in', 'deny-dmz-out', 'anyany'],
      ['anyany'],
    )
    expect(good.score).toBe(100)
    const shadowed = gradeAcl(
      ['deny-dmz-in', 'https', 'ssh', 'app', 'dns', 'deny-dmz-out', 'anyany'],
      ['anyany'],
    )
    expect(shadowed.score).toBeLessThan(100)
    expect(shadowed.checks.find((check) => check.id === 'https')?.ok).toBe(false)
  })

  it('scores a correct SIEM triage only when harmful actions stay off', () => {
    const classes = Object.fromEntries(SIEM_EVENTS.map((event) => [event.id, event.answer]))
    const correctActions = SIEM_ACTIONS.filter((action) => action.correct).map((action) => action.id)
    expect(gradeSiem(classes, correctActions).score).toBe(100)
    expect(gradeSiem(classes, [...correctActions, 'power-dc']).score).toBeLessThan(100)
  })

  it('scores the control matrix, the response order, and the zone map', () => {
    const controls = Object.fromEntries(CONTROL_ITEMS.map((item) => [item.id, { category: item.category, type: item.type }]))
    expect(gradeControls(controls).score).toBe(100)
    const order = IR_PHASES.map((phase) => phase.id)
    const actions = ['isolate', 'evidence', 'scope', 'notify']
    expect(gradeIr(order, actions).score).toBe(100)
    expect(gradeIr([...order].reverse(), actions).score).toBeLessThan(80)
    const zones = Object.fromEntries(ZONE_ASSETS.map((asset) => [asset.id, asset.zone]))
    expect(gradeZones(zones).score).toBe(100)
    expect(gradeZones({ ...zones, payroll: 'dmz' }).score).toBeLessThan(100)
  })
})
