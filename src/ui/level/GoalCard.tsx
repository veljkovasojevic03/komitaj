import { useRef } from 'react'
import type { RepoState } from '../../engine'
import { t } from '../../i18n'
import type { GoalSpec } from '../../levels'
import { FileChips } from '../files/FilePanel'
import { CommitGraph } from '../graph/CommitGraph'

function GoalView({ goal, target }: { goal: GoalSpec; target: RepoState }) {
  const showMap = goal.graph || goal.snapshots || goal.branches || goal.head
  return (
    <>
      {showMap && (
        <div className="goal-map">
          <CommitGraph repo={target.git} fit label={t('level.goalDialog')} />
        </div>
      )}
      {(goal.index || goal.worktree) && <FileChips repo={target} />}
    </>
  )
}

/** The target in a corner of the map; click to see it large. */
export function GoalCard({ goal, target }: { goal: GoalSpec; target: RepoState }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const open = () => dialog.current?.showModal()

  return (
    <>
      <section className="goal-card" aria-label={t('level.goalTitle')} onClick={open}>
        <header className="goal-head">
          <h2 className="goal-title">{t('level.goalTitle')}</h2>
          <button
            type="button"
            className="goal-open"
            onClick={(e) => {
              e.stopPropagation()
              open()
            }}
          >
            {t('level.goalOpen')}
          </button>
        </header>
        <GoalView goal={goal} target={target} />
      </section>
      <dialog
        ref={dialog}
        className="goal-dialog"
        aria-labelledby="goal-dialog-title"
        onClick={(e) => {
          // A click on the backdrop (the dialog element itself) closes it.
          if (e.target === e.currentTarget) dialog.current?.close()
        }}
      >
        <header className="goal-dialog-head">
          <h2 id="goal-dialog-title" className="goal-dialog-title">
            {t('level.goalDialog')}
          </h2>
          <button type="button" className="btn" onClick={() => dialog.current?.close()}>
            {t('level.close')}
          </button>
        </header>
        <GoalView goal={goal} target={target} />
      </dialog>
    </>
  )
}
