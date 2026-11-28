import { t } from '../../i18n'
import { levels } from '../../levels'
import { levelText } from '../levelText'
import { useProgress } from '../progress'
import { STAGES, projectStars } from '../../levels/project'
import { StageStrip, TerminusMark } from '../project/Terminus'
import { allResults, nextStage, useProjectProgress } from '../projectProgress'
import { ResetProgress } from '../ResetProgress'
import { href } from '../route'
import { Stars } from '../Stars'
import { TopBar } from '../TopBar'

/** All levels as stops on one line, in the recommended order; every stop is open. */
export function LevelSelect() {
  const progress = useProgress((s) => s.progress)
  const persistent = useProgress((s) => s.persistent)
  const next = levels.find((l) => !progress[l.id])
  const project = useProjectProgress((s) => s.progress)
  const projectDone = allResults(project)
  const stagesDone = STAGES.filter((s) => project[s.id]).length

  return (
    <div className="page">
      <TopBar />
      <main className="page-body select">
        <h1 className="page-title">{t('select.title')}</h1>
        <p className="page-lead">{t('select.lead')}</p>
        {!persistent && <p className="notice">{t('select.storageOff')}</p>}
        <ol className="route">
          {levels.map((level, i) => {
            const result = progress[level.id]
            const state = result ? 'solved' : level === next ? 'next' : 'open'
            return (
              <li key={level.id} className={`stop stop-${state}`}>
                <a className="stop-link" href={href({ name: 'level', id: level.id })}>
                  <span className="stop-disc" aria-hidden="true" />
                  <span className="stop-text">
                    <span className="stop-number">{t('select.number', { n: i + 1 })}</span>
                    <span className="stop-title">{levelText(level.id, 'title')}</span>
                    <span className="stop-summary">{levelText(level.id, 'summary')}</span>
                  </span>
                  {result ? (
                    <Stars count={result.stars} />
                  ) : (
                    <span className="stop-unsolved">{t('select.unsolved')}</span>
                  )}
                </a>
              </li>
            )
          })}
        </ol>
        <section className="terminus" aria-labelledby="terminus-title">
          <h2 id="terminus-title" className="terminus-eyebrow">
            {t('project.terminus')}
          </h2>
          <div className="terminus-card">
            <TerminusMark />
            <div className="terminus-text">
              <p className="terminus-title">{t('project.title')}</p>
              <p className="terminus-lead">{t('project.card', { count: STAGES.length })}</p>
              <StageStrip progress={project} />
              <p className="terminus-status">
                {t('select.stagesDone', { done: stagesDone, count: STAGES.length })}
              </p>
            </div>
            <div className="terminus-action">
              {projectDone && <Stars count={projectStars(projectDone)} />}
              <a className="btn btn-primary btn-lg" href={href({ name: 'project' })}>
                {projectDone
                  ? t('project.cta.again')
                  : stagesDone
                    ? t('project.cta.continue', { n: nextStage(project) + 1 })
                    : t('project.cta.start')}
              </a>
            </div>
          </div>
        </section>
        <div className="select-actions">
          <a className="btn" href={href({ name: 'sandbox' })}>
            {t('sandbox.open')}
          </a>
          {(Object.keys(progress).length > 0 || stagesDone > 0) && <ResetProgress />}
        </div>
      </main>
    </div>
  )
}
