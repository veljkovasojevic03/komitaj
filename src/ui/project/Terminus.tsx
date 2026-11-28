import { t } from '../../i18n'
import { STAGES } from '../../levels/project'
import { nextStage, type ProjectProgress } from '../projectProgress'

/** The terminus: the six line colours run into one big interchange. */
export function TerminusMark() {
  const lines = [0, 1, 2, 3, 4, 5]
  return (
    <svg className="terminus-mark" viewBox="0 0 120 80" aria-hidden="true">
      {lines.map((i) => (
        <line
          key={i}
          x1="0"
          x2="88"
          y1={18 + i * 9}
          y2={18 + i * 9}
          stroke={`var(--line-${i})`}
          strokeWidth="5"
          strokeLinecap="round"
        />
      ))}
      <rect
        x="76"
        y="6"
        width="38"
        height="68"
        rx="19"
        fill="var(--station-fill)"
        stroke="var(--station-ring)"
        strokeWidth="6"
      />
    </svg>
  )
}

/**
 * The project's stages as a short line of stations: solved ones filled, the
 * current one (or else the next to play) with the red "you are here" ring.
 */
export function StageStrip({ progress, current }: { progress: ProjectProgress; current?: number }) {
  const done = STAGES.filter((s) => progress[s.id]).length
  const here = current ?? nextStage(progress)
  return (
    <ol className="strip" aria-label={t('project.stripLabel', { done, count: STAGES.length })}>
      {STAGES.map((stage, i) => {
        const solved = !!progress[stage.id]
        return (
          <li
            key={stage.id}
            className={`strip-stop${solved ? ' strip-done' : ''}${i === here ? ' strip-here' : ''}`}
            title={`${i + 1}. ${t(`project.stages.${stage.id}.title`)}`}
          />
        )
      })}
    </ol>
  )
}
