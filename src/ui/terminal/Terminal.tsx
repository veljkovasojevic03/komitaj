import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { t } from '../../i18n'
import { promptFor, useGame, type TerminalEntry } from '../store'
import { complete } from './complete'

/** git colours its own prefixes; everything else stays plain, as in a real terminal. */
function lineClass(text: string, stream: 'stdout' | 'stderr'): string {
  if (/^(fatal|error):/.test(text)) return 'out out-error'
  if (/^(hint|warning):/.test(text)) return 'out out-hint'
  if (/^CONFLICT /.test(text)) return 'out out-error'
  return stream === 'stderr' ? 'out out-err' : 'out'
}

function Entry({ entry }: { entry: TerminalEntry }) {
  if (entry.kolega) {
    return (
      <li className="entry">
        <p className="note note-kolega">
          <span className="note-dot" aria-hidden="true" />
          {entry.note}
        </p>
      </li>
    )
  }
  return (
    <li className="entry">
      <div className="cmd">
        <span className="prompt">{entry.prompt}</span> {entry.input}
      </div>
      {entry.output.map((line, i) => (
        <div key={i} className={lineClass(line.text, line.stream)}>
          {line.text || ' '}
        </div>
      ))}
      {entry.note && (
        <p className={entry.exitCode === 0 ? 'note' : 'note note-problem'}>
          <span className="note-dot" aria-hidden="true" />
          {entry.note}
        </p>
      )}
    </li>
  )
}

export function Terminal() {
  const entries = useGame((s) => s.entries)
  const history = useGame((s) => s.history)
  const repo = useGame((s) => s.repo)
  const execute = useGame((s) => s.execute)
  const [value, setValue] = useState('')
  const [cursor, setCursor] = useState<number | null>(null)
  const [options, setOptions] = useState<string[]>([])
  const input = useRef<HTMLInputElement>(null)
  const log = useRef<HTMLOListElement>(null)

  useEffect(() => {
    log.current?.lastElementChild?.scrollIntoView({ block: 'end' })
  }, [entries])

  useEffect(() => {
    input.current?.focus()
  }, [])

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    // Tab completes only when something is typed, so an empty prompt never traps focus.
    if (e.key === 'Tab' && !e.shiftKey && value.trim()) {
      e.preventDefault()
      const completion = complete(value, repo)
      setValue(completion.value)
      setOptions(completion.options)
    } else if (e.key === 'Enter') {
      e.preventDefault()
      execute(value)
      setValue('')
      setCursor(null)
      setOptions([])
    } else if (e.key === 'ArrowUp' && history.length) {
      e.preventDefault()
      const next = cursor === null ? history.length - 1 : Math.max(0, cursor - 1)
      setCursor(next)
      setValue(history[next])
    } else if (e.key === 'ArrowDown' && cursor !== null) {
      e.preventDefault()
      const next = cursor + 1
      if (next >= history.length) {
        setCursor(null)
        setValue('')
      } else {
        setCursor(next)
        setValue(history[next])
      }
    }
  }

  return (
    <section
      className="terminal"
      aria-label={t('terminal.label')}
      onClick={() => input.current?.focus()}
    >
      <ol className="terminal-log" ref={log} aria-live="polite">
        {entries.length === 0 && <li className="note welcome">{t('terminal.welcome')}</li>}
        {entries.map((entry) => (
          <Entry key={entry.id} entry={entry} />
        ))}
      </ol>
      {options.length > 0 && (
        <p className="completions" aria-live="polite">
          {options.join('  ')}
        </p>
      )}
      <div className="terminal-input">
        <label htmlFor="terminal-input" className="prompt">
          {promptFor(repo)}
        </label>
        <input
          id="terminal-input"
          ref={input}
          value={value}
          onChange={(e) => {
            setValue(e.target.value)
            setOptions([])
          }}
          onKeyDown={onKeyDown}
          placeholder={t('terminal.placeholder')}
          aria-label={t('terminal.inputLabel')}
          autoComplete="off"
          autoCapitalize="off"
          spellCheck={false}
        />
      </div>
    </section>
  )
}
