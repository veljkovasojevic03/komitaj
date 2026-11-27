import { useEffect } from 'react'
import { t } from '../i18n'
import { FileEditor } from './files/FileEditor'
import { FilePanel } from './files/FilePanel'
import { GameScreen } from './GameScreen'
import { RestartIcon } from './icons'
import { useGame } from './store'
import { Terminal } from './terminal/Terminal'

// Dev page (#/dev): type commands and watch the map, no goal. It becomes the
// sandbox in Phase 6.
export function Playground() {
  const moves = useGame((s) => s.moves)
  const editing = useGame((s) => s.editing)
  const restart = useGame((s) => s.restart)
  const openPlayground = useGame((s) => s.openPlayground)
  const inLevel = useGame((s) => s.session !== null)

  useEffect(() => {
    openPlayground()
  }, [openPlayground])

  // Until the effect above runs, the store may still hold a level.
  if (inLevel) return null
  return (
    <GameScreen
      bar={
        <>
          <span className="badge">{t('playground.badge')}</span>
          <span className="topbar-title">{t('playground.title')}</span>
        </>
      }
      actions={
        <>
          <span className="moves" aria-live="polite">
            {t('playground.moves', { count: moves })}
          </span>
          <button
            type="button"
            className="icon-btn"
            onClick={restart}
            aria-label={t('playground.reset')}
            title={t('playground.reset')}
          >
            <RestartIcon />
          </button>
        </>
      }
      mapTitle={t('playground.title')}
      mapSubtitle={t('playground.subtitle')}
      side={
        <>
          <section className="task">
            <h2 className="task-title">{t('playground.taskTitle')}</h2>
            <p className="task-body">{t('playground.taskBody')}</p>
          </section>
          {editing ? <FileEditor key={editing} path={editing} /> : <Terminal />}
          <FilePanel />
        </>
      }
    />
  )
}
