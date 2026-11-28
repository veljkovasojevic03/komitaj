import { useEffect, useRef } from 'react'
import { t } from '../../i18n'
import { repoName } from '../../engine'
import { levelById, levelNumber, levels, type Level } from '../../levels'
import type { Step } from '../../levels/types'
import { isResolved, optimalMoves } from '../../levels/goal'
import { FileEditor } from '../files/FileEditor'
import { FilePanel } from '../files/FilePanel'
import { GameScreen } from '../GameScreen'
import { BackIcon, RestartIcon } from '../icons'
import { levelText } from '../levelText'
import { Rich } from '../rich'
import { href } from '../route'
import { Stars } from '../Stars'
import { useGame, type LevelSession } from '../store'
import { Terminal } from '../terminal/Terminal'
import { TopBar } from '../TopBar'
import { GoalCard } from './GoalCard'

function Intro({ level }: { level: Level }) {
  const beginLevel = useGame((s) => s.beginLevel)
  return (
    <section className="panel intro" aria-labelledby="intro-title">
      <p className="eyebrow">
        <span>{t('level.number', { n: levelNumber(level.id) })}</span>
        <span className="eyebrow-code">{levelText(level.id, 'summary')}</span>
      </p>
      <h2 id="intro-title" className="panel-title">
        {levelText(level.id, 'title')}
      </h2>
      <h3 className="panel-label">{t('level.storyTitle')}</h3>
      <p className="panel-text">{levelText(level.id, 'story')}</p>
      <h3 className="panel-label">{t('level.conceptTitle')}</h3>
      <p className="panel-text">
        <Rich text={levelText(level.id, 'concept')} />
      </p>
      <div className="analogy">
        <h3 className="panel-label">{t('level.analogyTitle')}</h3>
        <p className="panel-text">{levelText(level.id, 'analogy')}</p>
      </div>
      <div className="panel-actions">
        <button type="button" className="btn btn-primary btn-lg" onClick={beginLevel} autoFocus>
          {t('level.start')}
        </button>
      </div>
    </section>
  )
}

/** A solution step as hint 3 shows it: the command, or where to click on the Depo. */
function stepText(step: Step): string {
  if (typeof step === 'string') return step
  const repo = (url: string) => `${repoName(url).owner}/${repoName(url).name}`
  switch (step.type) {
    case 'openPull': {
      const head =
        step.from && step.from !== step.url
          ? `${repoName(step.from).owner}:${step.head}`
          : step.head
      return t('level.depoStep.openPull', { head, base: step.base })
    }
    case 'mergePull':
      return t('level.depoStep.mergePull', { number: step.number })
    case 'fork':
      return t('level.depoStep.fork', { repo: repo(step.url) })
    case 'review':
      return t('level.depoStep.review', { number: step.number })
  }
}

/** The texts of what is being played: a level's, or a project stage's. */
export interface PlayTexts {
  task: string
  hint1: string
  hint2: string
}

function Hints({ session, texts: own }: { session: LevelSession; texts: PlayTexts }) {
  const takeHint = useGame((s) => s.takeHint)
  const { level, hints } = session
  const texts = [own.hint1, own.hint2]
  const caution = hints === 1 ? t('level.hintCap2') : hints === 2 ? t('level.hintCap1') : null
  return (
    <div className="hints">
      {hints > 0 && (
        <ol className="hint-list">
          {texts.slice(0, hints).map((text, i) => (
            <li key={i} className="hint">
              <span className="hint-step">{t('level.hintStep', { n: i + 1 })}</span>
              <Rich text={text} />
            </li>
          ))}
          {hints === 3 && (
            <li className="hint">
              <span className="hint-step">{t('level.hintStep', { n: 3 })}</span>
              {t('level.hintSolution')}
              <pre className="hint-solution">{level.solution.map(stepText).join('\n')}</pre>
            </li>
          )}
        </ol>
      )}
      {hints < 3 && (
        <div className="hint-row">
          <button type="button" className="btn btn-small" onClick={takeHint}>
            {hints === 0 ? t('level.hint') : t('level.hintNext')}
          </button>
          {caution && <span className="hint-caution">{caution}</span>}
        </div>
      )}
    </div>
  )
}

/** The task with its hints, the terminal (or the editor) and the files: the play phase. */
export function Play({
  session,
  texts,
  eyebrow,
  children,
}: {
  session: LevelSession
  texts: PlayTexts
  /** Shown above the task, e.g. "Etapa 3 od 10". */
  eyebrow?: React.ReactNode
  /** More under the task, e.g. the stage's "Zašto sada". */
  children?: React.ReactNode
}) {
  const editing = useGame((s) => s.editing)
  // Markers committed by mistake: the merge is over but the level cannot be met.
  const markersCommitted = useGame(
    (s) =>
      !!session.level.goal.resolved && !!s.repo.git && !s.repo.git.merge && !isResolved(s.repo),
  )
  return (
    <>
      <section className="task" aria-labelledby="task-title">
        {eyebrow}
        <h2 id="task-title" className="panel-label">
          {t('level.taskTitle')}
        </h2>
        <p className="task-body">
          <Rich text={texts.task} />
        </p>
        {children}
        {markersCommitted && <p className="notice notice-problem">{t('level.markersCommitted')}</p>}
        <Hints session={session} texts={texts} />
      </section>
      {editing ? <FileEditor key={editing} path={editing} /> : <Terminal />}
      <FilePanel />
    </>
  )
}

function Done({ session, level }: { session: LevelSession; level: Level }) {
  const restart = useGame((s) => s.restart)
  const { result } = session
  const index = levels.indexOf(level)
  const next = levels[index + 1]
  const primary = useRef<HTMLAnchorElement>(null)

  // Keyboard players land on the next step. (React's autoFocus skips links.)
  // preventScroll keeps the stars and summary at the top in view.
  useEffect(() => {
    primary.current?.focus({ preventScroll: true })
  }, [])

  return (
    <section className="panel done" aria-labelledby="done-title">
      <p className="eyebrow">{t('level.number', { n: index + 1 })}</p>
      <h2 id="done-title" className="panel-title">
        {t('level.doneTitle')}
      </h2>
      <Stars count={result?.stars ?? 0} size={36} />
      <p className="panel-text">
        {t('level.doneMoves', { count: result?.moves ?? 0, optimal: optimalMoves(level) })}
      </p>
      <h3 className="panel-label">{t('level.learnedTitle')}</h3>
      <ul className="learned">
        {levelText(level.id, 'learned')
          .split('\n')
          .map((line, i) => (
            <li key={i}>
              <Rich text={line} />
            </li>
          ))}
      </ul>
      <h3 className="panel-label">{t('level.realTitle')}</h3>
      <p className="panel-text">
        <Rich text={levelText(level.id, 'real')} />
      </p>
      <pre className="real-code">{levelText(level.id, 'realCode')}</pre>
      {!next && <p className="panel-text">{t('level.lastLevel')}</p>}
      <div className="panel-actions">
        <a
          ref={primary}
          className="btn btn-primary btn-lg"
          href={next ? href({ name: 'level', id: next.id }) : href({ name: 'project' })}
        >
          {next ? t('level.next') : t('level.toProject')}
        </a>
        <button type="button" className="btn btn-lg" onClick={restart}>
          {t('level.retry')}
        </button>
      </div>
    </section>
  )
}

function Session({ session, level }: { session: LevelSession; level: Level }) {
  const moves = useGame((s) => s.moves)
  const restart = useGame((s) => s.restart)
  const { phase, target } = session
  const optimal = optimalMoves(level)

  return (
    <GameScreen
      bar={
        <>
          <a
            className="topbar-link"
            href={href({ name: 'levels' })}
            aria-label={t('level.back')}
            title={t('level.back')}
          >
            <BackIcon />
            <span className="topbar-link-text">{t('level.back')}</span>
          </a>
          <span className="badge">{t('level.number', { n: levelNumber(level.id) })}</span>
          <span className="topbar-title">{levelText(level.id, 'title')}</span>
        </>
      }
      actions={
        phase !== 'intro' && (
          <>
            <span className="moves" aria-live="polite" title={t('level.movesHelp', { optimal })}>
              {t('level.movesGoal', { count: moves, optimal })}
            </span>
            <button
              type="button"
              className="icon-btn"
              onClick={restart}
              aria-label={t('level.restart')}
              title={t('level.restart')}
            >
              <RestartIcon />
            </button>
          </>
        )
      }
      mapTitle={levelText(level.id, 'title')}
      mapSubtitle={phase === 'intro' ? t('level.startMap') : t('level.playMap')}
      mapExtra={phase !== 'done' && <GoalCard goal={level.goal} target={target} />}
      side={
        phase === 'intro' ? (
          <Intro level={level} />
        ) : phase === 'play' ? (
          <Play
            session={session}
            texts={{
              task: levelText(level.id, 'task'),
              hint1: levelText(level.id, 'hint1'),
              hint2: levelText(level.id, 'hint2'),
            }}
          />
        ) : (
          <Done session={session} level={level} />
        )
      }
    />
  )
}

export function LevelScreen({ id }: { id: string }) {
  const level = levelById(id)
  const session = useGame((s) => s.session)
  const openLevel = useGame((s) => s.openLevel)

  useEffect(() => {
    if (level) openLevel(level)
  }, [level, openLevel])

  if (!level) {
    return (
      <div className="page">
        <TopBar />
        <main className="page-body">
          <h1 className="page-title">{t('level.notFound')}</h1>
          <a className="btn btn-primary" href={href({ name: 'levels' })}>
            {t('level.back')}
          </a>
        </main>
      </div>
    )
  }
  // Until the effect above loads this level, the store still holds the previous screen.
  if (session?.level !== level) return null
  return <Session session={session} level={level} />
}
