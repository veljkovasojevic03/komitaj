import type { ReactNode } from 'react'
import { shortHash } from '../engine'
import { t } from '../i18n'
import { CommitGraph } from './graph/CommitGraph'
import { useGame, type Layout } from './store'
import { TopBar } from './TopBar'

function LayoutSwitch() {
  const layout = useGame((s) => s.layout)
  const setLayout = useGame((s) => s.setLayout)
  const layouts: [Layout, string][] = [
    ['graph-left', t('settings.graphLeft')],
    ['graph-right', t('settings.graphRight')],
  ]
  return (
    <div className="segmented" role="group" aria-label={t('settings.layout')}>
      {layouts.map(([value, label]) => (
        <button
          key={value}
          type="button"
          aria-pressed={layout === value}
          className="segmented-item"
          onClick={() => setLayout(value)}
        >
          {label}
        </button>
      ))}
    </div>
  )
}

/** While a conflicted merge waits, say what is being merged and how to finish. */
function MergeBanner() {
  const git = useGame((s) => s.repo.git)
  if (!git?.merge) return null
  const mergeHead = git.merge.head
  const theirs =
    Object.keys(git.branches).find((b) => git.branches[b] === mergeHead) ?? shortHash(mergeHead)
  const ours = git.head.kind === 'branch' ? git.head.name : 'HEAD'
  return (
    <p className="merge-banner" role="status">
      <strong>{t('graph.merging')}</strong> {t('graph.mergingHelp', { ours, theirs })}
    </p>
  )
}

interface GameScreenProps {
  /** Items in the top bar after the wordmark (badge, title, ...). */
  bar: ReactNode
  /** Items in the top bar before the theme toggle (moves, restart, ...). */
  actions?: ReactNode
  mapTitle: string
  mapSubtitle: string
  /** Drawn over the map field, e.g. the target map card. */
  mapExtra?: ReactNode
  side: ReactNode
}

/** The play screen: the live commit map and a side column (task, terminal, files). */
export function GameScreen({
  bar,
  actions,
  mapTitle,
  mapSubtitle,
  mapExtra,
  side,
}: GameScreenProps) {
  const repo = useGame((s) => s.repo)
  const layout = useGame((s) => s.layout)
  return (
    <div className="app" data-layout={layout}>
      <TopBar>
        {bar}
        <div className="topbar-spacer" />
        <LayoutSwitch />
        {actions}
      </TopBar>

      <main className="map-area">
        <div className="map-head">
          <h1 className="map-title">{mapTitle}</h1>
          <p className="map-subtitle">{mapSubtitle}</p>
        </div>
        <MergeBanner />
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
        {mapExtra}
      </main>

      <aside className="side">{side}</aside>
    </div>
  )
}
