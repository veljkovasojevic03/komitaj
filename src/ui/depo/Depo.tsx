import { useMemo, useRef, useState } from 'react'
import { forkUrl, login, shortHash, type DepoError } from '../../engine'
import { t } from '../../i18n'
import { CommitGraph } from '../graph/CommitGraph'
import { useGame } from '../store'
import { PullsView } from './Pulls'
import { branchFiles, branchHistory, serverAsRepo, sortedBranches, type DepoRepo } from './server'

function DepoHead({ depo }: { depo: DepoRepo }) {
  return (
    <div className="depo-head">
      <p className="depo-brand">
        <span className="depo-mark" aria-hidden="true" />
        {t('depo.brand')}
      </p>
      <p className="depo-note">{t('depo.noteShort')}</p>
      <p className="depo-name">
        <span className="depo-owner">{depo.owner} /</span> {depo.name}
      </p>
    </div>
  )
}

function Empty() {
  return <p className="depo-empty">{t('depo.empty')}</p>
}

/** Choose which repository on the Depo is shown, when there is more than one (e.g. a fork). */
function RepoPicker({
  repos,
  url,
  onChange,
}: {
  repos: DepoRepo[]
  url: string
  onChange: (url: string) => void
}) {
  if (repos.length < 2) return null
  return (
    <label className="depo-picker">
      <span className="depo-key">{t('depo.repo')}</span>
      <select value={url} onChange={(e) => onChange(e.target.value)}>
        {repos.map((r) => (
          <option key={r.url} value={r.url}>
            {r.owner}/{r.name}
          </option>
        ))}
      </select>
    </label>
  )
}

/** Compact view in the side column: the server's map and its newest commit. */
export function DepoPanel({ repos }: { repos: DepoRepo[] }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [chosen, setChosen] = useState<string | null>(null)
  const depo = repos.find((r) => r.url === chosen) ?? repos[0]
  const repo = useMemo(() => serverAsRepo(depo.server), [depo.server])
  const branches = sortedBranches(depo.server)
  const latest = branches.length ? branchHistory(depo.server, depo.server.head)[0] : undefined
  const open = (depo.server.pulls ?? []).filter((p) => p.state === 'open').length
  return (
    <div className="depo">
      <div className="depo-top">
        <DepoHead depo={depo} />
        <button type="button" className="btn btn-small" onClick={() => dialog.current?.showModal()}>
          {t('depo.expand')}
        </button>
      </div>
      <RepoPicker repos={repos} url={depo.url} onChange={setChosen} />
      {branches.length === 0 ? (
        <Empty />
      ) : (
        <>
          <div className="depo-map">
            <CommitGraph repo={repo} fit showHere={false} label={t('depo.mapLabel')} />
          </div>
          {latest && (
            <p className="depo-line">
              <span className="depo-key">{t('depo.latest')}</span>{' '}
              <span className="depo-mono">{shortHash(latest.hash)}</span> {latest.subject}{' '}
              <span className="depo-author">({latest.author})</span>
            </p>
          )}
          {open > 0 && (
            <p className="depo-line">
              <span className="depo-key">{t('depo.openPulls')}</span> {open}
            </p>
          )}
        </>
      )}
      <DepoDialog repos={repos} depo={depo} onChoose={setChosen} dialog={dialog} />
    </div>
  )
}

type Section = 'code' | 'pulls'

/** "Proširi": the whole site in a dialog (Esc or the backdrop closes it). */
function DepoDialog({
  repos,
  depo,
  onChoose,
  dialog,
}: {
  repos: DepoRepo[]
  depo: DepoRepo
  onChoose: (url: string) => void
  dialog: React.RefObject<HTMLDialogElement | null>
}) {
  const state = useGame((s) => s.repo)
  const act = useGame((s) => s.depoAction)
  const [section, setSection] = useState<Section>('code')
  const [forkError, setForkError] = useState<DepoError | null>(null)
  const me = login(state.identity)
  // Fork is offered where the player may not push (the team's own repo needs none).
  const writers = depo.server.writers
  const canFork = !!writers && !writers.includes(me) && !state.server[forkUrl(depo.url, me)]
  const pulls = depo.server.pulls ?? []
  const sections: [Section, string][] = [
    ['code', t('depo.code')],
    ['pulls', t('depo.pulls', { count: pulls.filter((p) => p.state === 'open').length })],
  ]

  return (
    <dialog
      ref={dialog}
      className="depo-dialog"
      aria-labelledby="depo-dialog-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) dialog.current?.close()
      }}
    >
      <header className="depo-dialog-head">
        <div>
          <p className="depo-brand">
            <span className="depo-mark" aria-hidden="true" />
            {t('depo.brand')}
            <span className="depo-note-inline">{t('depo.note')}</span>
          </p>
          <h2 id="depo-dialog-title" className="depo-dialog-title">
            <span className="depo-owner">{depo.owner} /</span> {depo.name}
          </h2>
          {depo.server.forkOf && (
            <p className="depo-note">{t('depo.forkOf', { url: depo.server.forkOf })}</p>
          )}
        </div>
        <div className="depo-dialog-actions">
          {canFork && (
            <button
              type="button"
              className="btn"
              onClick={() => {
                const refused = act({ type: 'fork', url: depo.url })
                setForkError(refused)
                if (!refused) onChoose(forkUrl(depo.url, me))
              }}
            >
              {t('depo.fork')}
            </button>
          )}
          <button type="button" className="btn" onClick={() => dialog.current?.close()}>
            {t('level.close')}
          </button>
        </div>
      </header>
      {forkError && (
        <p className="depo-error" role="alert">
          {t(`depo.errors.${forkError}`)}
        </p>
      )}
      <RepoPicker repos={repos} url={depo.url} onChange={onChoose} />
      <p className="depo-line">
        <span className="depo-key">{t('depo.cloneUrl')}</span>{' '}
        <code className="depo-url">{depo.url}</code>
      </p>
      <div className="tabs" role="tablist" aria-label={t('depo.sections')}>
        {sections.map(([id, label]) => (
          <button
            key={id}
            id={`depo-tab-${id}`}
            type="button"
            role="tab"
            className="tab"
            aria-selected={section === id}
            aria-controls={`depo-section-${id}`}
            onClick={() => setSection(id)}
          >
            {label}
          </button>
        ))}
      </div>
      <div id={`depo-section-${section}`} role="tabpanel" aria-labelledby={`depo-tab-${section}`}>
        {section === 'code' ? (
          <CodeView key={depo.url} depo={depo} />
        ) : (
          <PullsView key={depo.url} url={depo.url} />
        )}
      </div>
    </dialog>
  )
}

/** Branches, the map, the files of a branch and its history. */
function CodeView({ depo }: { depo: DepoRepo }) {
  const branches = sortedBranches(depo.server)
  const [chosen, setChosen] = useState<string | null>(null)
  const branch = chosen && chosen in depo.server.branches ? chosen : depo.server.head
  const files = branchFiles(depo.server, branch)
  const names = Object.keys(files).sort()
  const [open, setOpen] = useState<string | null>(null)
  const shown = open && open in files ? open : null
  const history = branches.length ? branchHistory(depo.server, branch) : []
  const repo = useMemo(() => serverAsRepo(depo.server), [depo.server])

  if (branches.length === 0) return <Empty />
  return (
    <div className="depo-code">
      <fieldset className="depo-branches">
        <legend className="depo-key">{t('depo.branches')}</legend>
        {branches.map((b) => (
          <label key={b} className="depo-branch">
            <input
              type="radio"
              name="depo-branch"
              checked={b === branch}
              onChange={() => setChosen(b)}
            />
            <span className="depo-mono">{b}</span>
            {b === depo.server.head && <span className="depo-default">{t('depo.default')}</span>}
          </label>
        ))}
      </fieldset>
      <div className="depo-dialog-map">
        <CommitGraph repo={repo} fit showHere={false} label={t('depo.mapLabel')} />
      </div>
      <div className="depo-columns">
        <section aria-labelledby="depo-files-title">
          <h3 id="depo-files-title" className="depo-key">
            {t('depo.files', { branch })}
          </h3>
          <ul className="files-list">
            {names.map((name) => (
              <li key={name}>
                <button
                  type="button"
                  className="file file-clean"
                  aria-pressed={shown === name}
                  onClick={() => setOpen(shown === name ? null : name)}
                >
                  <span className="file-dot" aria-hidden="true" />
                  <span className="file-name">{name}</span>
                </button>
              </li>
            ))}
          </ul>
          {shown && (
            <pre className="depo-file" aria-label={shown}>
              {files[shown]}
            </pre>
          )}
        </section>
        <section aria-labelledby="depo-history-title">
          <h3 id="depo-history-title" className="depo-key">
            {t('depo.history', { count: history.length })}
          </h3>
          <ol className="depo-history">
            {history.map((c) => (
              <li key={c.hash}>
                <span className="depo-mono">{shortHash(c.hash)}</span> {c.subject}{' '}
                <span className="depo-author">({c.author})</span>
              </li>
            ))}
          </ol>
        </section>
      </div>
    </div>
  )
}
