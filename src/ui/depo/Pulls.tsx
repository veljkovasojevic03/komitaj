import { useState } from 'react'
import {
  login,
  pullCommits,
  pullStatus,
  repoName,
  shortHash,
  type DepoError,
  type PullRequest,
  type PullStatus,
  type RepoState,
} from '../../engine'
import { t, type TranslationKey } from '../../i18n'
import { useGame } from '../store'
import { headChoices, pullBase, sortedBranches, type HeadChoice } from './server'

type View = { kind: 'list' } | { kind: 'new' } | { kind: 'pull'; number: number }

/** A reviewer's comment: levels give an i18n key, anything else is shown as written. */
function commentText(comment: string): string {
  return t(comment as TranslationKey)
}

/** `ti:akcija` for a branch in a fork, just `akcija` in the repository itself. */
function headLabel(base: string, from: string, branch: string): string {
  return from === base ? branch : `${repoName(from).owner}:${branch}`
}

function commitLine(state: RepoState, urls: string[], hash: string) {
  for (const url of urls) {
    const obj = state.server[url]?.objects[hash]
    if (obj?.type === 'commit') {
      return { subject: obj.message.split('\n')[0], author: obj.author.name }
    }
  }
  return { subject: '', author: '' }
}

function ErrorNote({ error }: { error: DepoError | null }) {
  if (!error) return null
  return (
    <p className="depo-error" role="alert">
      {t(`depo.errors.${error}`)}
    </p>
  )
}

/** The pull requests of a Depo repository: a list, one request, or the form for a new one. */
export function PullsView({ url }: { url: string }) {
  const state = useGame((s) => s.repo)
  const act = useGame((s) => s.depoAction)
  const [view, setView] = useState<View>({ kind: 'list' })
  const [error, setError] = useState<DepoError | null>(null)
  const base = pullBase(state, url)
  const pulls = state.server[base]?.pulls ?? []
  const shown = view.kind === 'pull' ? pulls.find((p) => p.number === view.number) : undefined
  const go = (next: View) => {
    setError(null)
    setView(next)
  }

  return (
    <section className="depo-pulls" aria-labelledby="depo-pulls-title">
      <div className="depo-pulls-head">
        <h3 id="depo-pulls-title" className="depo-key">
          {t('depo.pullsIn', { repo: `${repoName(base).owner}/${repoName(base).name}` })}
        </h3>
        {view.kind === 'list' ? (
          <button type="button" className="btn btn-small" onClick={() => go({ kind: 'new' })}>
            {t('depo.newPull')}
          </button>
        ) : (
          <button type="button" className="btn btn-small" onClick={() => go({ kind: 'list' })}>
            {t('depo.allPulls')}
          </button>
        )}
      </div>
      {view.kind === 'new' && (
        <NewPull
          state={state}
          base={base}
          error={error}
          onCreate={(action) => {
            const refused = act(action)
            setError(refused)
            if (!refused) go({ kind: 'pull', number: pulls.length + 1 })
          }}
        />
      )}
      {view.kind === 'list' &&
        (pulls.length === 0 ? (
          <p className="depo-empty">{t('depo.noPulls')}</p>
        ) : (
          <ul className="depo-pull-list">
            {[...pulls].reverse().map((p) => (
              <li key={p.number}>
                <button
                  type="button"
                  className="depo-pull-item"
                  onClick={() => go({ kind: 'pull', number: p.number })}
                >
                  <span className="depo-mono">#{p.number}</span> {p.title}
                  <span className={`depo-state depo-state-${p.state}`}>
                    {t(`depo.state.${p.state}`)}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        ))}
      {shown && (
        <PullDetail
          state={state}
          base={base}
          pr={shown}
          error={error}
          onMerge={() => setError(act({ type: 'mergePull', url: base, number: shown.number }))}
        />
      )}
    </section>
  )
}

function NewPull({
  state,
  base,
  error,
  onCreate,
}: {
  state: RepoState
  base: string
  error: DepoError | null
  onCreate: (action: {
    type: 'openPull'
    url: string
    from: string
    head: string
    base: string
    title: string
  }) => void
}) {
  const baseRepo = state.server[base]
  const targets = sortedBranches(baseRepo)
  const [into, setInto] = useState(baseRepo.head)
  // Suggest a branch with something new for main, one in a fork first.
  const choices = headChoices(state, base)
  const tipOf = (c: HeadChoice) => state.server[c.from]?.branches[c.branch]
  const fresh = choices.filter((c) => tipOf(c) !== baseRepo.branches[baseRepo.head])
  const firstChoice = fresh.find((c) => c.from !== base) ?? fresh[0] ?? choices[0]
  const [head, setHead] = useState<HeadChoice | undefined>(firstChoice)
  const [title, setTitle] = useState<string | null>(null)
  const key = (c: HeadChoice) => `${c.from} ${c.branch}`
  const tip = head && state.server[head.from]?.branches[head.branch]
  const suggested = tip ? commitLine(state, [head.from], tip).subject : ''

  return (
    <form
      className="depo-form"
      onSubmit={(e) => {
        e.preventDefault()
        if (!head) return
        onCreate({
          type: 'openPull',
          url: base,
          from: head.from,
          head: head.branch,
          base: into,
          title: (title ?? suggested).trim() || head.branch,
        })
      }}
    >
      <label className="depo-field">
        <span className="depo-key">{t('depo.fromBranch')}</span>
        <select
          value={head ? key(head) : ''}
          onChange={(e) => setHead(choices.find((c) => key(c) === e.target.value))}
        >
          {choices.map((c) => (
            <option key={key(c)} value={key(c)}>
              {headLabel(base, c.from, c.branch)}
            </option>
          ))}
        </select>
      </label>
      <label className="depo-field">
        <span className="depo-key">{t('depo.intoBranch')}</span>
        <select value={into} onChange={(e) => setInto(e.target.value)}>
          {targets.map((b) => (
            <option key={b} value={b}>
              {b}
            </option>
          ))}
        </select>
      </label>
      <label className="depo-field depo-field-wide">
        <span className="depo-key">{t('depo.pullTitle')}</span>
        <input value={title ?? suggested} onChange={(e) => setTitle(e.target.value)} />
      </label>
      <p className="depo-note">{t('depo.newPullHelp')}</p>
      <ErrorNote error={error} />
      <button type="submit" className="btn btn-primary" disabled={!head}>
        {t('depo.createPull')}
      </button>
    </form>
  )
}

const STATUS_KEY: Record<PullStatus, TranslationKey> = {
  mergeable: 'depo.status.mergeable',
  conflict: 'depo.status.conflict',
  needsReview: 'depo.status.needsReview',
  changesRequested: 'depo.status.changesRequested',
  merged: 'depo.status.merged',
}

function PullDetail({
  state,
  base,
  pr,
  error,
  onMerge,
}: {
  state: RepoState
  base: string
  pr: PullRequest
  error: DepoError | null
  onMerge: () => void
}) {
  const status = pullStatus(state, base, pr)
  const commits = pullCommits(state, base, pr)
  const writers = state.server[base].writers
  const canMerge = !writers || writers.includes(login(state.identity))
  const head = headLabel(base, pr.from, pr.head)
  return (
    <article className="depo-pull" aria-labelledby="depo-pull-title">
      <h4 id="depo-pull-title" className="depo-pull-title">
        <span className="depo-mono">#{pr.number}</span> {pr.title}
        <span className={`depo-state depo-state-${pr.state}`}>{t(`depo.state.${pr.state}`)}</span>
      </h4>
      <p className="depo-line">
        {t('depo.wantsToMerge', { author: pr.author, head, base: pr.base })}
      </p>
      <h5 className="depo-key">{t('depo.pullCommits', { count: commits.length })}</h5>
      <ol className="depo-history">
        {commits.map((hash) => {
          const c = commitLine(state, [base, pr.from], hash)
          return (
            <li key={hash}>
              <span className="depo-mono">{shortHash(hash)}</span> {c.subject}{' '}
              <span className="depo-author">({c.author})</span>
            </li>
          )
        })}
      </ol>
      {pr.reviews.length > 0 && (
        <>
          <h5 className="depo-key">{t('depo.reviews')}</h5>
          <ul className="depo-reviews">
            {pr.reviews.map((r, i) => (
              <li key={i} className={`depo-review depo-review-${r.verdict}`}>
                <span className="depo-review-who">
                  {r.author}: {t(`depo.verdict.${r.verdict}`)}
                </span>
                <span>{commentText(r.comment)}</span>
              </li>
            ))}
          </ul>
        </>
      )}
      <div className={`depo-merge depo-merge-${status}`}>
        <p className="depo-line">{t(STATUS_KEY[status], { base: pr.base, head })}</p>
        {status !== 'merged' &&
          (canMerge ? (
            <button
              type="button"
              className="btn btn-primary"
              disabled={status !== 'mergeable'}
              onClick={onMerge}
            >
              {t('depo.merge')}
            </button>
          ) : (
            <p className="depo-note">{t('depo.ownerMerges', { owner: repoName(base).owner })}</p>
          ))}
        <ErrorNote error={error} />
      </div>
    </article>
  )
}
