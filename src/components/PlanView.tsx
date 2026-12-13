import { useEffect, useMemo, useState } from 'react'
import { PLANS } from '../data/schedule'
import { cn } from '../lib/cn'
import { useProgress } from '../state/progress'
import { Button, Card } from './ui'

export function PlanView() {
  const { progress, setPlan, toggleMilestone, markActive } = useProgress()
  const plan = progress.activePlan
  const days = PLANS[plan]
  const doneCount = days.filter((day) => day.tasks.every((task) => progress.milestones[task.id])).length
  const current = days.find((day) => day.tasks.some((task) => !progress.milestones[task.id])) ?? days[days.length - 1]
  const [open, setOpen] = useState<number>(current?.day ?? 1)
  useEffect(() => {
    setOpen(current?.day ?? 1)
  }, [plan, current?.day])
  const taskTotal = useMemo(() => days.reduce((sum, day) => sum + day.tasks.length, 0), [days])
  const taskDone = days.reduce((sum, day) => sum + day.tasks.filter((task) => progress.milestones[task.id]).length, 0)

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Rapid pass plan</h1>
        <p className="mt-1 max-w-2xl text-sm leading-relaxed text-muted">
          Two schedules for someone who already runs systems. The 14-day plan assumes 60–90 minutes on work nights and a quiet 90-minute block on the last day. The 30-day plan spreads the same material for a busier week. Familiar networking and OS topics are marked as a skim.
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <PlanButton active={plan === '14'} onClick={() => setPlan('14')} label="14-day sprint" />
        <PlanButton active={plan === '30'} onClick={() => setPlan('30')} label="30-day sprint" />
        <p className="text-sm text-muted">
          {doneCount}/{days.length} days complete · {taskDone}/{taskTotal} tasks
        </p>
      </div>
      <ol className="space-y-3">
        {days.map((day) => {
          const complete = day.tasks.every((task) => progress.milestones[task.id])
          const isCurrent = day.day === current?.day && !complete
          const expanded = open === day.day
          return (
            <li key={`${plan}-${day.day}`}>
              <Card className={cn(isCurrent && 'border-accent')}>
                <button className="flex w-full items-start justify-between gap-3 px-4 py-3 text-left" onClick={() => setOpen(expanded ? -1 : day.day)} aria-expanded={expanded}>
                  <span>
                    <span className="font-mono text-xs text-faint">Day {day.day}</span>
                    <span className="mt-0.5 block font-medium">{day.title}</span>
                    <span className="mt-0.5 block text-sm text-muted">{day.focus}</span>
                  </span>
                  <span className="shrink-0 text-xs text-faint">{complete ? 'Done' : isCurrent ? 'Up now' : expanded ? 'Hide' : 'Open'}</span>
                </button>
                {expanded && (
                  <div className="space-y-3 border-t border-line px-4 py-3">
                    {day.opsNote && <p className="text-sm leading-relaxed text-muted">{day.opsNote}</p>}
                    <ul className="space-y-2">
                      {day.tasks.map((task) => (
                        <li key={task.id} className="flex items-start gap-3">
                          <input
                            id={task.id}
                            type="checkbox"
                            className="mt-1 h-4 w-4 accent-[var(--accent)]"
                            checked={Boolean(progress.milestones[task.id])}
                            onChange={() => {
                              markActive()
                              toggleMilestone(task.id)
                            }}
                          />
                          <label htmlFor={task.id} className="flex-1 text-sm leading-relaxed">
                            {task.label}
                          </label>
                          {task.href && (
                            <a className="shrink-0 text-sm text-muted underline" href={task.href}>
                              Open
                            </a>
                          )}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </Card>
            </li>
          )
        })}
      </ol>
    </div>
  )
}

function PlanButton({ active, onClick, label }: { active: boolean; onClick: () => void; label: string }) {
  return (
    <Button variant={active ? 'primary' : 'ghost'} onClick={onClick} aria-pressed={active}>
      {label}
    </Button>
  )
}
