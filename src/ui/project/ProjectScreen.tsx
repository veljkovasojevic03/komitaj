import { useEffect, useRef, useState } from 'react'
import { t } from '../../i18n'
import { optimalMoves } from '../../levels/goal'
import { projectOptimal, projectStars, STAGES, stageLevel, type Stage } from '../../levels/project'
import { GameScreen } from '../GameScreen'
import { BackIcon, RestartIcon } from '../icons'
import { GoalCard } from '../level/GoalCard'
import { Play } from '../level/LevelScreen'
import { allResults, nextStage, useProjectProgress } from '../projectProgress'
import { Rich } from '../rich'
import { href } from '../route'
import { Stars } from '../Stars'
import { StageStrip } from './Terminus'
import { useGame, type LevelSession } from '../store'

const COUNT = STAGES.length

const stageText = (stage: Stage, field: 'title' | 'task' | 'hint1' | 'hint2' | 'why') =>
  t(`project.stages.${stage.id}.${field}`)

/** Before a stage: the project's story, how it works, and the stages to choose from. */
function Intro({ index, onChoose }: { index: number; onChoose: (i: number) => void }) {
  const beginLevel = useGame((s) => s.beginLevel)
  const progress = useProjectProgress((s) => s.progress)
  const reached = nextStage(progress)
  return (
    <section className="panel intro" aria-labelledby="intro-title">
      <p className="eyebrow">
        <span>{t('project.badge')}</span>
        <span className="eyebrow-code">{t('project.summary')}</span>
      </p>
      <h2 id="intro-title" className="panel-title">
        {t('project.title')}
      </h2>
      <h3 className="panel-label">{t('level.storyTitle')}</h3>
      <p className="panel-text">{t('project.story')}</p>
      <p className="panel-text">{t('project.how', { count: COUNT })}</p>
      <div className="panel-actions">
        <button type="button" className="btn btn-primary btn-lg" onClick={beginLevel} autoFocus>
          {t('project.start', { n: index + 1 })}
        </button>
      </div>
      <h3 className="panel-label">{t('project.stagesTitle')}</h3>
      <ol className="stages">
        {STAGES.map((stage, i) => {
          const status = progress[stage.id] ? 'done' : i === reached ? 'next' : 'locked'
          const open = status !== 'locked'
          return (
            <li key={stage.id} className={`stage stage-${status}`}>
              <button
                type="button"
                className="stage-btn"
                disabled={!open}
                aria-current={i === index ? 'step' : undefined}
                aria-label={t('project.open', { n: i + 1, title: stageText(stage, 'title') })}
                onClick={() => onChoose(i)}
              >
                <span className="stage-dot" aria-hidden="true" />
                <span className="stage-n">{i + 1}.</span>
                <span className="stage-title">{stageText(stage, 'title')}</span>
                <span className="stage-status">{t(`project.status.${status}`)}</span>
              </button>
            </li>
          )
        })}
      </ol>
    </section>
  )
}

function StageDone({
  session,
  index,
  onNext,
  onStages,
}: {
  session: LevelSession
  index: number
  onNext: () => void
  onStages: () => void
}) {
  const restart = useGame((s) => s.restart)
  const primary = useRef<HTMLButtonElement>(null)
  useEffect(() => primary.current?.focus({ preventScroll: true }), [])
  return (
    <section className="panel done" aria-labelledby="done-title">
      <p className="eyebrow">{t('project.stage', { n: index + 1, count: COUNT })}</p>
      <h2 id="done-title" className="panel-title">
        {t('project.stageDoneTitle')}
      </h2>
      <p className="panel-text">
        {t('project.stageMoves', {
          count: session.result?.moves ?? 0,
          optimal: optimalMoves(session.level),
        })}
      </p>
      <p className="panel-text">
        <span className="why-label">{t('project.why')}:</span> {stageText(STAGES[index], 'why')}
      </p>
      <div className="panel-actions">
        <button ref={primary} type="button" className="btn btn-primary btn-lg" onClick={onNext}>
          {t('project.nextStage')}
        </button>
        <button type="button" className="btn btn-lg" onClick={restart}>
          {t('project.retryStage')}
        </button>
        <button type="button" className="btn btn-lg" onClick={onStages}>
          {t('project.allStages')}
        </button>
      </div>
    </section>
  )
}

function ProjectDone({ onStages }: { onStages: () => void }) {
  const restart = useGame((s) => s.restart)
  const results = allResults(useProjectProgress((s) => s.progress)) ?? []
  const moves = results.reduce((sum, r) => sum + r.moves, 0)
  const primary = useRef<HTMLAnchorElement>(null)
  useEffect(() => primary.current?.focus({ preventScroll: true }), [])
  return (
    <section className="panel done" aria-labelledby="done-title">
      <p className="eyebrow">{t('project.badge')}</p>
      <h2 id="done-title" className="panel-title">
        {t('project.doneTitle')}
      </h2>
      <Stars count={projectStars(results)} size={36} />
      <p className="panel-text">
        {t('project.doneMoves', { count: moves, optimal: projectOptimal() })}
      </p>
      <h3 className="panel-label">{t('level.learnedTitle')}</h3>
      <ul className="learned">
        {t('project.learned')
          .split('\n')
          .map((line, i) => (
            <li key={i}>
              <Rich text={line} />
            </li>
          ))}
      </ul>
      <h3 className="panel-label">{t('level.realTitle')}</h3>
      <p className="panel-text">{t('project.real')}</p>
      <div className="panel-actions">
        <a ref={primary} className="btn btn-primary btn-lg" href={href({ name: 'levels' })}>
          {t('level.back')}
        </a>
        <button type="button" className="btn btn-lg" onClick={restart}>
          {t('project.retryStage')}
        </button>
        <button type="button" className="btn btn-lg" onClick={onStages}>
          {t('project.allStages')}
        </button>
      </div>
    </section>
  )
}

/** The final project (#/projekat): its stages played one after another, like levels. */
export function ProjectScreen() {
  const session = useGame((s) => s.session)
  const openLevel = useGame((s) => s.openLevel)
  const beginLevel = useGame((s) => s.beginLevel)
  const restart = useGame((s) => s.restart)
  const moves = useGame((s) => s.moves)
  const progress = useProjectProgress((s) => s.progress)
  const done = allResults(progress) !== null
  const [index, setIndex] = useState(() => nextStage(useProjectProgress.getState().progress))
  // Going on from a finished stage starts the next one at once, without the intro.
  const [play, setPlay] = useState(false)

  useEffect(() => {
    openLevel(stageLevel(index), index)
    if (play) beginLevel()
  }, [index, play, openLevel, beginLevel])

  // Until the effect above loads the stage, the store may hold another screen.
  if (session?.stage !== index) return null
  const stage = STAGES[index]
  const { phase, target, level } = session
  const optimal = optimalMoves(level)
  const choose = (i: number, start = false) => {
    setPlay(start)
    if (i === index) {
      if (start) beginLevel()
      else openLevel(stageLevel(i), i)
    } else setIndex(i)
  }
  const last = index === COUNT - 1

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
          <span className="badge badge-project">{t('project.badge')}</span>
          <span className="topbar-title">
            {t('project.stageShort', { n: index + 1 })}: {stageText(stage, 'title')}
          </span>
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
              aria-label={t('project.restart')}
              title={t('project.restart')}
            >
              <RestartIcon />
            </button>
          </>
        )
      }
      mapTitle={t('project.title')}
      mapSubtitle={t('project.stage', { n: index + 1, count: COUNT })}
      mapHead={<StageStrip progress={progress} current={index} />}
      mapExtra={phase !== 'done' && <GoalCard goal={level.goal} target={target} />}
      side={
        phase === 'intro' ? (
          <Intro index={index} onChoose={(i) => choose(i)} />
        ) : phase === 'play' ? (
          <Play
            session={session}
            texts={{
              task: stageText(stage, 'task'),
              hint1: stageText(stage, 'hint1'),
              hint2: stageText(stage, 'hint2'),
            }}
            eyebrow={
              <p className="eyebrow">
                {t('project.stage', { n: index + 1, count: COUNT })}: {stageText(stage, 'title')}
              </p>
            }
          >
            <p className="why">
              <span className="why-label">{t('project.why')}:</span> {stageText(stage, 'why')}
            </p>
          </Play>
        ) : last && done ? (
          <ProjectDone onStages={() => choose(index)} />
        ) : (
          <StageDone
            session={session}
            index={index}
            onNext={() =>
              choose(last ? nextStage(useProjectProgress.getState().progress) : index + 1, true)
            }
            onStages={() => choose(index)}
          />
        )
      }
    />
  )
}
