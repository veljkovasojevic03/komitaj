import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { t } from '../../i18n'
import { useGame } from '../store'
import { conflictLines, type LineKind } from './conflict'

/**
 * Coloured line backgrounds drawn behind the transparent textarea. Text in it
 * is invisible; it only has to wrap exactly like the textarea's text.
 */
function Backdrop({ lines, scroll }: { lines: LineKind[]; scroll: number }) {
  const ref = useRef<HTMLPreElement>(null)
  useEffect(() => {
    if (ref.current) ref.current.scrollTop = scroll
  }, [scroll])
  return (
    <pre className="editor-backdrop" ref={ref} aria-hidden="true">
      {lines.map((kind, i) => (
        <span key={i} className={`editor-line editor-${kind.kind}`}>
          {kind.text || ' '}
        </span>
      ))}
    </pre>
  )
}

export function FileEditor({ path }: { path: string }) {
  const original = useGame((s) => s.repo.worktree[path] ?? '')
  const saveFile = useGame((s) => s.saveFile)
  const closeEditor = useGame((s) => s.closeEditor)
  const [text, setText] = useState(original)
  const [scroll, setScroll] = useState(0)
  const area = useRef<HTMLTextAreaElement>(null)
  const lines = conflictLines(text)
  const hadConflict = conflictLines(original).some((l) => l.kind === 'marker')
  const markers = lines.filter((l) => l.kind === 'marker').length
  const theirs = lines.find((l) => l.kind === 'marker' && l.text.startsWith('>>>>>>>'))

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
      {hadConflict && (
        <div className="editor-conflict">
          <p className="editor-conflict-help">{t('editor.conflictHelp')}</p>
          <ul className="editor-legend">
            <li>
              <span className="editor-swatch editor-ours" />
              {t('editor.ours')}
            </li>
            <li>
              <span className="editor-swatch editor-theirs" />
              {t('editor.theirs', { branch: theirs?.text.slice(8).trim() || '?' })}
            </li>
          </ul>
          <p className="editor-markers" aria-live="polite">
            {markers
              ? t('editor.markersLeft', { count: markers })
              : t('editor.markersGone', { file: path })}
          </p>
        </div>
      )}
      <div className="editor-field">
        {hadConflict && <Backdrop lines={lines} scroll={scroll} />}
        <textarea
          ref={area}
          className="editor-text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          onScroll={(e) => setScroll(e.currentTarget.scrollTop)}
          spellCheck={false}
          aria-label={t('editor.label', { file: path })}
        />
      </div>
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
