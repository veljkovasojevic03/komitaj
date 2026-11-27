import { useState } from 'react'
import { t } from '../../i18n'
import { levels } from '../../levels'
import { levelText } from '../levelText'
import { useProgress } from '../progress'
import { href } from '../route'
import { Stars } from '../Stars'
import { TopBar } from '../TopBar'

function ResetProgress() {
  const reset = useProgress((s) => s.reset)
  const [asking, setAsking] = useState(false)
  if (!asking) {
    return (
      <button type="button" className="btn" onClick={() => setAsking(true)}>
        {t('select.resetProgress')}
      </button>
    )
  }
  return (
    <div className="confirm" role="group" aria-label={t('select.resetProgress')}>
      <span>{t('select.resetConfirm')}</span>
      <button
        type="button"
        className="btn btn-danger"
        onClick={() => {
          reset()
          setAsking(false)
        }}
      >
        {t('select.resetYes')}
      </button>
      <button type="button" className="btn" onClick={() => setAsking(false)} autoFocus>
        {t('select.resetNo')}
      </button>
    </div>
  )
}

/** All levels as stops on one line, in the recommended order; every stop is open. */
export function LevelSelect() {
  const progress = useProgress((s) => s.progress)
  const persistent = useProgress((s) => s.persistent)
  const next = levels.find((l) => !progress[l.id])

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
        {Object.keys(progress).length > 0 && <ResetProgress />}
      </main>
    </div>
  )
}
