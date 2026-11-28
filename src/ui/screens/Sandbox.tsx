import { useEffect, useState } from 'react'
import { createRepo, type RepoState } from '../../engine'
import { t } from '../../i18n'
import { levelById } from '../../levels'
import { targetState } from '../../levels/goal'
import { FileEditor } from '../files/FileEditor'
import { FilePanel } from '../files/FilePanel'
import { GameScreen } from '../GameScreen'
import { RestartIcon } from '../icons'
import { useGame } from '../store'
import { Terminal } from '../terminal/Terminal'

type Start = 'empty' | 'bakery'

/** The bakery site after the merge level: two lines meeting at an interchange. */
const bakery = (): RepoState => targetState(levelById('merge')!)

const starts: Record<Start, () => RepoState> = { empty: () => createRepo(), bakery }

// Free play (#/peskovnik): the same screen as a level, without a goal or stars.
export function Sandbox() {
  const moves = useGame((s) => s.moves)
  const editing = useGame((s) => s.editing)
  const restart = useGame((s) => s.restart)
  const openSandbox = useGame((s) => s.openSandbox)
  const inLevel = useGame((s) => s.session !== null)
  const [start, setStart] = useState<Start>('empty')

  useEffect(() => {
    openSandbox(starts[start]())
  }, [openSandbox, start])

  // Until the effect above runs, the store may still hold a level.
  if (inLevel) return null
  return (
    <GameScreen
      bar={
        <>
          <span className="badge">{t('sandbox.badge')}</span>
          <span className="topbar-title">{t('sandbox.title')}</span>
        </>
      }
      actions={
        <>
          <span className="moves" aria-live="polite">
            {t('sandbox.moves', { count: moves })}
          </span>
          <button
            type="button"
            className="icon-btn"
            onClick={restart}
            aria-label={t('sandbox.reset')}
            title={t('sandbox.reset')}
          >
            <RestartIcon />
          </button>
        </>
      }
      mapTitle={t('sandbox.title')}
      mapSubtitle={t('sandbox.subtitle')}
      side={
        <>
          <section className="task">
            <h2 className="panel-label">{t('sandbox.taskTitle')}</h2>
            <p className="task-body">{t('sandbox.taskBody')}</p>
            <fieldset className="setting sandbox-start">
              <legend className="setting-label">{t('sandbox.startLabel')}</legend>
              <div className="choice">
                {(['empty', 'bakery'] as const).map((value) => (
                  <label key={value} className="choice-item">
                    <input
                      type="radio"
                      name="sandbox-start"
                      checked={start === value}
                      onChange={() => setStart(value)}
                    />
                    <span>
                      {value === 'empty' ? t('sandbox.startEmpty') : t('sandbox.startBakery')}
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>
          </section>
          {editing ? <FileEditor key={editing} path={editing} /> : <Terminal />}
          <FilePanel />
        </>
      }
    />
  )
}
