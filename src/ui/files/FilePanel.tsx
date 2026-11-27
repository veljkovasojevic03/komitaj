import { useMemo } from 'react'
import type { RepoState } from '../../engine'
import { t } from '../../i18n'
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

export function FilePanel() {
  const repo = useGame((s) => s.repo)
  const openEditor = useGame((s) => s.openEditor)
  return (
    <section className="files" aria-label={t('files.label')}>
      <h2 className="files-title">{t('files.label')}</h2>
      <FileChips repo={repo} onOpen={openEditor} />
    </section>
  )
}
