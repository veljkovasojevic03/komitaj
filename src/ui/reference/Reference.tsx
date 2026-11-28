import { useId, useMemo, useState } from 'react'
import { run, type OutputLine } from '../../engine'
import { t } from '../../i18n'
import { levelNumber } from '../../levels'
import { levelText } from '../levelText'
import { Rich } from '../rich'
import { href } from '../route'
import { promptFor } from '../store'
import { exampleStart, REF_GROUPS, REFERENCE, type RefEntry } from './commands'

interface ExampleStep {
  prompt: string
  input: string
  output: OutputLine[]
}

const cache = new Map<string, ExampleStep[]>()

/** Run the shown commands through the engine; computed once per entry. */
function exampleSteps(entry: RefEntry): ExampleStep[] {
  const known = cache.get(entry.id)
  if (known) return known
  let state = exampleStart(entry)
  const steps = entry.example.shown.map((input) => {
    const result = run(state, input)
    const step = { prompt: promptFor(state), input, output: result.output }
    state = result.state
    return step
  })
  cache.set(entry.id, steps)
  return steps
}

const text = (entry: RefEntry, field: 'what' | 'forms' | 'warn') =>
  t(`ref.entries.${entry.id}.${field}`)

function Entry({ entry }: { entry: RefEntry }) {
  const warn = text(entry, 'warn')
  return (
    <article className="ref-entry" id={`komanda-${entry.id}`}>
      <h3 className="ref-name">
        <code>{entry.name}</code>
      </h3>
      <p className="ref-what">
        <Rich text={text(entry, 'what')} />
      </p>
      <h4 className="ref-label">{t('ref.forms')}</h4>
      <ul className="ref-forms">
        {text(entry, 'forms')
          .split('\n')
          .map((line, i) => (
            <li key={i}>
              <Rich text={line} />
            </li>
          ))}
      </ul>
      {warn && (
        <p className="ref-warn">
          <strong>{t('ref.warn')}:</strong> <Rich text={warn} />
        </p>
      )}
      <h4 className="ref-label">{t('ref.example')}</h4>
      <pre className="ref-example">
        {exampleSteps(entry).map((step, i) => (
          <span key={i}>
            <span className="ref-prompt">{step.prompt}</span> {step.input}
            {'\n'}
            {step.output.map((line) => `${line.text}\n`).join('')}
          </span>
        ))}
      </pre>
      <p className="ref-links">
        {entry.level && (
          <a href={href({ name: 'level', id: entry.level })}>
            {t('ref.learnIn', {
              n: levelNumber(entry.level),
              title: levelText(entry.level, 'title'),
            })}
          </a>
        )}
        <a href={href({ name: 'sandbox', example: entry.id })}>{t('ref.tryIt')}</a>
      </p>
    </article>
  )
}

function matches(entry: RefEntry, query: string): boolean {
  const haystack = [
    entry.name,
    text(entry, 'what'),
    text(entry, 'forms'),
    t(`ref.groups.${entry.group}`),
  ]
    .join(' ')
    .toLowerCase()
  return query
    .toLowerCase()
    .split(/\s+/)
    .every((word) => haystack.includes(word))
}

/** All commands with explanations and live examples, grouped by topic. */
export function Reference() {
  const [query, setQuery] = useState('')
  const searchId = useId()
  const found = useMemo(() => REFERENCE.filter((e) => matches(e, query.trim())), [query])

  return (
    <div className="reference">
      <label className="ref-search-label" htmlFor={searchId}>
        {t('ref.search')}
      </label>
      <input
        id={searchId}
        className="ref-search"
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder={t('ref.searchPlaceholder')}
        autoComplete="off"
        spellCheck={false}
      />
      {!query && (
        <section className="ref-terms" aria-labelledby={`${searchId}-terms`}>
          <h2 id={`${searchId}-terms`} className="ref-label">
            {t('ref.termsTitle')}
          </h2>
          <ul className="ref-forms">
            {t('ref.terms')
              .split('\n')
              .map((line, i) => (
                <li key={i}>
                  <Rich text={line} />
                </li>
              ))}
          </ul>
        </section>
      )}
      {found.length === 0 && <p className="ref-none">{t('ref.none')}</p>}
      {REF_GROUPS.map((group) => {
        const entries = found.filter((e) => e.group === group)
        if (!entries.length) return null
        return (
          <section key={group} className="ref-group">
            <h2 className="ref-group-title">{t(`ref.groups.${group}`)}</h2>
            {entries.map((entry) => (
              <Entry key={entry.id} entry={entry} />
            ))}
          </section>
        )
      })}
    </div>
  )
}
