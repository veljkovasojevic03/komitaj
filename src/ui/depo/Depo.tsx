import { useMemo, useRef, useState } from 'react'
import { shortHash } from '../../engine'
import { t } from '../../i18n'
import { CommitGraph } from '../graph/CommitGraph'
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

/** Compact view in the side column: the server's map and its newest commit. */
export function DepoPanel({ depo }: { depo: DepoRepo }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const repo = useMemo(() => serverAsRepo(depo.server), [depo.server])
  const branches = sortedBranches(depo.server)
  const latest = branches.length ? branchHistory(depo.server, depo.server.head)[0] : undefined
  return (
    <div className="depo">
      <div className="depo-top">
        <DepoHead depo={depo} />
        <button type="button" className="btn btn-small" onClick={() => dialog.current?.showModal()}>
          {t('depo.expand')}
        </button>
      </div>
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
        </>
      )}
      <DepoDialog depo={depo} dialog={dialog} />
    </div>
  )
}

/** "Proširi": the whole site in a dialog (Esc or the backdrop closes it). */
function DepoDialog({
  depo,
  dialog,
}: {
  depo: DepoRepo
  dialog: React.RefObject<HTMLDialogElement | null>
}) {
  const branches = sortedBranches(depo.server)
  const [chosen, setChosen] = useState<string | null>(null)
  const branch = chosen && chosen in depo.server.branches ? chosen : depo.server.head
  const files = branchFiles(depo.server, branch)
  const names = Object.keys(files).sort()
  const [open, setOpen] = useState<string | null>(null)
  const shown = open && open in files ? open : null
  const history = branches.length ? branchHistory(depo.server, branch) : []
  const repo = useMemo(() => serverAsRepo(depo.server), [depo.server])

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
        </div>
        <button type="button" className="btn" onClick={() => dialog.current?.close()}>
          {t('level.close')}
        </button>
      </header>
      <p className="depo-line">
        <span className="depo-key">{t('depo.cloneUrl')}</span>{' '}
        <code className="depo-url">{depo.url}</code>
      </p>
      {branches.length === 0 ? (
        <Empty />
      ) : (
        <>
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
                {b === depo.server.head && (
                  <span className="depo-default">{t('depo.default')}</span>
                )}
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
        </>
      )}
    </dialog>
  )
}
