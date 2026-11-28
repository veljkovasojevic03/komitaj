import { useState } from 'react'
import { t } from '../i18n'
import { useProgress } from './progress'
import { useProjectProgress } from './projectProgress'

/** "Obriši napredak" with an inline confirmation. */
export function ResetProgress() {
  const resetLevels = useProgress((s) => s.reset)
  const resetProject = useProjectProgress((s) => s.reset)
  // Levels and the final project go together.
  const reset = () => {
    resetLevels()
    resetProject()
  }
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
