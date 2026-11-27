import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { t } from '../../i18n'
import { useGame } from '../store'

export function FileEditor({ path }: { path: string }) {
  const original = useGame((s) => s.repo.worktree[path] ?? '')
  const saveFile = useGame((s) => s.saveFile)
  const closeEditor = useGame((s) => s.closeEditor)
  const [text, setText] = useState(original)
  const area = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    area.current?.focus()
  }, [])

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.preventDefault()
      closeEditor()
    } else if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
      e.preventDefault()
      saveFile(path, text)
    }
  }

  return (
    <section
      className="editor"
      aria-label={t('editor.label', { file: path })}
      onKeyDown={onKeyDown}
    >
      <header className="editor-bar">
        <h2 className="editor-title">{path}</h2>
        <span className="editor-hint">{t('editor.hint')}</span>
      </header>
      <textarea
        ref={area}
        className="editor-text"
        value={text}
        onChange={(e) => setText(e.target.value)}
        spellCheck={false}
        aria-label={t('editor.label', { file: path })}
      />
      <footer className="editor-actions">
        <button type="button" className="btn" onClick={closeEditor}>
          {t('editor.cancel')}
        </button>
        <button type="button" className="btn btn-primary" onClick={() => saveFile(path, text)}>
          {t('editor.save')}
        </button>
      </footer>
    </section>
  )
}
