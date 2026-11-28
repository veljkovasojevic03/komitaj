import { useMemo, useState } from 'react'
import type { RepoState } from '../../engine'
import { t } from '../../i18n'
import { DepoPanel } from '../depo/Depo'
import { depoRepos } from '../depo/server'
import { useGame } from '../store'
import { fileStates } from './fileStates'

/** File chips with their git state; clickable when `onOpen` is given. */
export function FileChips({ repo, onOpen }: { repo: RepoState; onOpen?: (path: string) => void }) {
  const files = useMemo(() => fileStates(repo), [repo])
  if (files.length === 0) return <p className="files-empty">{t('files.empty')}</p>
  return (
    <ul className="files-list">
      {files.map(({ path, state }) => (
        <li key={path}>
          {onOpen ? (
            <button
              type="button"
              className={`file file-${state}`}
              onClick={() => onOpen(path)}
              disabled={state === 'deleted'}
              aria-label={`${t('files.edit', { file: path })}, ${t(`files.${state}`)}`}
            >
              <span className="file-dot" aria-hidden="true" />
              <span className="file-name">{path}</span>
              <span className="file-state">{t(`files.${state}`)}</span>
            </button>
          ) : (
            <span className={`file file-static file-${state}`}>
              <span className="file-dot" aria-hidden="true" />
              <span className="file-name">{path}</span>
              <span className="file-state">{t(`files.${state}`)}</span>
            </span>
          )}
        </li>
      ))}
    </ul>
  )
}

type Tab = 'files' | 'depo'

/**
 * The player's files and, when the level has a server, a "Depo" tab with the
 * hosting site. A push switches to it, so the site update is seen with the map.
 */
export function FilePanel() {
  const repo = useGame((s) => s.repo)
  const openEditor = useGame((s) => s.openEditor)
  const events = useGame((s) => s.events)
  const repos = useMemo(() => depoRepos(repo), [repo])
  const [tab, setTab] = useState<Tab>('files')
  // A push, a pull request or a fork (the player's or the colleague's) shows the Depo.
  const pushed = events.some(
    (e) => e.type === 'serverBranchMoved' || e.type === 'pullChanged' || e.type === 'forked',
  )
  const [seenEvents, setSeenEvents] = useState(events)
  if (seenEvents !== events) {
    // Adjusting state while rendering: React's pattern for reacting to a prop change.
    setSeenEvents(events)
    if (pushed) setTab('depo')
  }

  if (repos.length === 0) {
    return (
      <section className="files" aria-label={t('files.label')}>
        <h2 className="files-title">{t('files.label')}</h2>
        <FileChips repo={repo} onOpen={openEditor} />
      </section>
    )
  }
  const tabs: [Tab, string][] = [
    ['files', t('files.label')],
    ['depo', t('depo.brand')],
  ]
  const current = tab
  return (
    <section className="files" aria-label={t('files.tabsLabel')}>
      <div
        className="tabs"
        role="tablist"
        aria-label={t('files.tabsLabel')}
        onKeyDown={(e) => {
          if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return
          const next = current === 'files' ? 'depo' : 'files'
          setTab(next)
          document.getElementById(`tab-${next}`)?.focus()
        }}
      >
        {tabs.map(([id, label]) => (
          <button
            key={id}
            id={`tab-${id}`}
            type="button"
            role="tab"
            className="tab"
            aria-selected={current === id}
            aria-controls={`panel-${id}`}
            tabIndex={current === id ? 0 : -1}
            onClick={() => setTab(id)}
          >
            {label}
          </button>
        ))}
      </div>
      <div id={`panel-${current}`} role="tabpanel" aria-labelledby={`tab-${current}`}>
        {current === 'files' ? (
          <FileChips repo={repo} onOpen={openEditor} />
        ) : (
          <DepoPanel repos={repos} />
        )}
      </div>
    </section>
  )
}
