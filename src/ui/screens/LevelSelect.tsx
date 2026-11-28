import { t } from '../../i18n'
import { levels } from '../../levels'
import { levelText } from '../levelText'
import { useProgress } from '../progress'
import { STAGES, projectStars } from '../../levels/project'
import { allResults, useProjectProgress } from '../projectProgress'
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
          <li className={`stop stop-project ${projectDone ? 'stop-solved' : ''}`}>
            <a className="stop-link" href={href({ name: 'project' })}>
              <span className="stop-disc" aria-hidden="true" />
              <span className="stop-text">
                <span className="stop-number">{t('project.badge')}</span>
                <span className="stop-title">{t('project.title')}</span>
                <span className="stop-summary">{t('project.card', { count: STAGES.length })}</span>
              </span>
              {projectDone ? (
                <Stars count={projectStars(projectDone)} />
              ) : (
                <span className="stop-unsolved">
                  {t('select.stagesDone', { done: stagesDone, count: STAGES.length })}
                </span>
              )}
            </a>
          </li>
        </ol>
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
