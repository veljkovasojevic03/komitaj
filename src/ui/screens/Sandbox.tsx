import { useEffect, useState } from 'react'
import { addServerRepo, createRepo, runAs, type RepoState } from '../../engine'
import { t } from '../../i18n'
import { levelById } from '../../levels'
import { KOLEGA, targetState } from '../../levels/goal'
import { FileEditor } from '../files/FileEditor'
import { FilePanel } from '../files/FilePanel'
import { GameScreen } from '../GameScreen'
import { RestartIcon } from '../icons'
import { exampleStart, REFERENCE } from '../reference/commands'
import { Rich } from '../rich'
import { useGame } from '../store'
import { Terminal } from '../terminal/Terminal'

type Start = 'empty' | 'bakery' | 'depo' | 'example'

/** The bakery site after the merge level: two lines meeting at an interchange. */
const bakery = (): RepoState => targetState(levelById('merge')!)

export const SANDBOX_URL = 'https://depo.komitaj/kifla/pekara.git'

/** The colleague has published the bakery site on the Depo; the player has not cloned it yet. */
function depoStart(): RepoState {
  let me = addServerRepo(createRepo({ path: '/home/ti' }), SANDBOX_URL)
  let kolega = createRepo({ path: '/home/kolega', identity: KOLEGA })
  for (const command of [
    `git clone ${SANDBOX_URL}`,
    'echo "<h1>Pekara Kifla</h1>" > index.html',
    'git add .',
    'git commit -m "Prva verzija sajta"',
    'echo "kifla 60, burek 250" > cene.txt',
    'git add .',
    'git commit -m "Cene"',
    'git push',
    'git switch -c meni',
    'echo "Dnevni meni: burek" > meni.txt',
    'git add .',
    'git commit -m "Dnevni meni"',
    'git push -u origin meni',
  ]) {
    ;({ me, other: kolega } = runAs(me, kolega, command))
  }
  return me
}

// Free play (#/peskovnik, or #/peskovnik/<command> from the reference): the same
// screen as a level, without a goal or stars.
export function Sandbox({ example }: { example?: string }) {
  const moves = useGame((s) => s.moves)
  const editing = useGame((s) => s.editing)
  const restart = useGame((s) => s.restart)
  const openSandbox = useGame((s) => s.openSandbox)
  const inLevel = useGame((s) => s.session !== null)
  const entry = REFERENCE.find((e) => e.id === example)
  const [start, setStart] = useState<Start>(entry ? 'example' : 'empty')

  useEffect(() => {
    if (start === 'example' && entry) openSandbox(exampleStart(entry))
    else openSandbox(start === 'bakery' ? bakery() : start === 'depo' ? depoStart() : createRepo())
  }, [openSandbox, start, entry])

  const options: [Start, string][] = [
    ['empty', t('sandbox.startEmpty')],
    ['bakery', t('sandbox.startBakery')],
    ['depo', t('sandbox.startDepo')],
    ...(entry
      ? [['example', t('sandbox.startExample', { name: entry.name })] as [Start, string]]
      : []),
  ]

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
            <p className="task-body">
              {start === 'example' && entry ? (
                <Rich
                  text={t('sandbox.exampleTask', {
                    name: entry.name,
                    command: entry.example.shown[0],
                  })}
                />
              ) : start === 'depo' ? (
                <Rich text={t('sandbox.depoTask', { url: SANDBOX_URL })} />
              ) : (
                t('sandbox.taskBody')
              )}
            </p>
            <fieldset className="setting sandbox-start">
              <legend className="setting-label">{t('sandbox.startLabel')}</legend>
              <div className="choice">
                {options.map(([value, label]) => (
                  <label key={value} className="choice-item">
                    <input
                      type="radio"
                      name="sandbox-start"
                      checked={start === value}
                      onChange={() => setStart(value)}
                    />
                    <span>{label}</span>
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
