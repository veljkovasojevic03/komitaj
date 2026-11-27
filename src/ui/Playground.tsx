import { t } from '../i18n'
import { FileEditor } from './files/FileEditor'
import { FilePanel } from './files/FilePanel'
import { CommitGraph } from './graph/CommitGraph'
import { MoonIcon, Mark, RestartIcon, SunIcon } from './icons'
import { useGame, type Layout } from './store'
import { Terminal } from './terminal/Terminal'
import { useTheme } from './theme'

// Temporary dev page (Phase 3): type commands and watch the map. The level
// screen in Phase 4 reuses these components.
export function Playground() {
  const repo = useGame((s) => s.repo)
  const moves = useGame((s) => s.moves)
  const editing = useGame((s) => s.editing)
  const layout = useGame((s) => s.layout)
  const setLayout = useGame((s) => s.setLayout)
  const restart = useGame((s) => s.restart)
  const [theme, toggleTheme] = useTheme()

  const layouts: [Layout, string][] = [
    ['graph-left', t('settings.graphLeft')],
    ['graph-right', t('settings.graphRight')],
  ]

  return (
    <div className="app" data-layout={layout}>
      <header className="topbar">
        <div className="brand">
          <Mark />
          <span className="brand-name">{t('app.name')}</span>
        </div>
        <span className="badge">{t('playground.badge')}</span>
        <span className="topbar-title">{t('playground.title')}</span>
        <div className="topbar-spacer" />
        <div className="segmented" role="radiogroup" aria-label={t('settings.layout')}>
          {layouts.map(([value, label]) => (
            <button
              key={value}
              type="button"
              role="radio"
              aria-checked={layout === value}
              className="segmented-item"
              onClick={() => setLayout(value)}
            >
              {label}
            </button>
          ))}
        </div>
        <span className="moves" aria-live="polite">
          {t('playground.moves', { count: moves })}
        </span>
        <button
          type="button"
          className="icon-btn"
          onClick={restart}
          aria-label={t('playground.reset')}
          title={t('playground.reset')}
        >
          <RestartIcon />
        </button>
        <button
          type="button"
          className="icon-btn"
          onClick={toggleTheme}
          aria-label={theme === 'dark' ? t('settings.themeToLight') : t('settings.themeToDark')}
          title={theme === 'dark' ? t('settings.themeToLight') : t('settings.themeToDark')}
        >
          {theme === 'dark' ? <SunIcon /> : <MoonIcon />}
        </button>
      </header>

      <main className="map-area">
        <div className="map-head">
          <h1 className="map-title">{t('playground.title')}</h1>
          <p className="map-subtitle">{t('playground.subtitle')}</p>
        </div>
        <CommitGraph repo={repo.git} />
        <ul className="legend">
          <li>
            <span className="legend-station" />
            {t('graph.legendStation')}
          </li>
          <li>
            <span className="legend-interchange" />
            {t('graph.legendInterchange')}
          </li>
          <li>
            <span className="legend-ghost" />
            {t('graph.legendGhost')}
          </li>
        </ul>
      </main>

      <aside className="side">
        <section className="task">
          <h2 className="task-title">{t('playground.taskTitle')}</h2>
          <p className="task-body">{t('playground.taskBody')}</p>
        </section>
        {editing ? <FileEditor key={editing} path={editing} /> : <Terminal />}
        <FilePanel />
      </aside>
    </div>
  )
}
