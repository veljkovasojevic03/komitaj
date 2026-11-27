import { useMemo } from 'react'
import { t } from '../../i18n'
import { useGame } from '../store'
import { fileStates } from './fileStates'

export function FilePanel() {
  const repo = useGame((s) => s.repo)
  const openEditor = useGame((s) => s.openEditor)
  const files = useMemo(() => fileStates(repo), [repo])

  return (
    <section className="files" aria-label={t('files.label')}>
      <h2 className="files-title">{t('files.label')}</h2>
      {files.length === 0 ? (
        <p className="files-empty">{t('files.empty')}</p>
      ) : (
        <ul className="files-list">
          {files.map(({ path, state }) => (
            <li key={path}>
              <button
                type="button"
                className={`file file-${state}`}
                onClick={() => openEditor(path)}
                disabled={state === 'deleted'}
                aria-label={`${t('files.edit', { file: path })}, ${t(`files.${state}`)}`}
              >
                <span className="file-dot" aria-hidden="true" />
                <span className="file-name">{path}</span>
                <span className="file-state">{t(`files.${state}`)}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
