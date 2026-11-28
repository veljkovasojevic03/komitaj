import { AnimatePresence, m } from 'motion/react'
import { useEffect, useMemo, useRef, useState } from 'react'
import type { GitRepo } from '../../engine'
import { t } from '../../i18n'
import { COL_WIDTH, layoutGraph, type GraphLayout } from './layout'

const LINE_COUNT = 6
const STATION_R = 13
const INTERCHANGE_W = 44
const LABEL_H = 26
const LABEL_GAP = 6
const MAX_SCALE = 1.35

const spring = { type: 'spring', stiffness: 520, damping: 30, mass: 0.7 } as const
const slide = { duration: 0.35, ease: [0.16, 1, 0.3, 1] } as const

const lineVar = (lane: number) => `var(--line-${lane % LINE_COUNT})`
const lineOnVar = (lane: number) => `var(--line-${lane % LINE_COUNT}-on)`

/** Approximate label width; Overpass Bold at 14px averages ~8.4px per character. */
const labelWidth = (text: string) => Math.round(text.length * 8.4 + 22)

function Stations({ layout }: { layout: GraphLayout }) {
  return (
    <AnimatePresence initial={false}>
      {layout.nodes.map((n) => (
        <m.g
          key={n.hash}
          initial={{ scale: 0, opacity: 0, x: n.x, y: n.y }}
          animate={{ scale: 1, opacity: 1, x: n.x, y: n.y }}
          exit={{ scale: 0, opacity: 0 }}
          transition={{ scale: spring, opacity: { duration: 0.15 }, x: slide, y: slide }}
        >
          <title>{`${n.hash.slice(0, 7)} ${n.subject}`}</title>
          {n.merge ? (
            <rect
              x={-INTERCHANGE_W / 2}
              y={-STATION_R}
              width={INTERCHANGE_W}
              height={STATION_R * 2}
              rx={STATION_R}
              className={n.ghost ? 'station station-ghost' : 'station'}
            />
          ) : (
            <circle r={STATION_R} className={n.ghost ? 'station station-ghost' : 'station'} />
          )}
          <text className="station-hash" y={STATION_R + 20} textAnchor="middle">
            {n.hash.slice(0, 7)}
          </text>
          <text className="station-subject" y={STATION_R + 38} textAnchor="middle">
            {n.subject.length > 15 ? `${n.subject.slice(0, 14)}…` : n.subject}
          </text>
        </m.g>
      ))}
    </AnimatePresence>
  )
}

function Lines({ layout }: { layout: GraphLayout }) {
  return (
    <AnimatePresence initial={false}>
      {layout.edges.map((e) =>
        e.ghost ? (
          // Ghost lines fade in; pathLength would override their dash pattern.
          <m.path
            key={`${e.id}-ghost`}
            d={e.d}
            className="line line-ghost"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, d: e.d }}
            exit={{ opacity: 0 }}
            transition={{ opacity: { duration: 0.3 }, d: slide }}
          />
        ) : (
          <m.path
            key={e.id}
            d={e.d}
            className="line"
            style={{ stroke: lineVar(e.lane) }}
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1, d: e.d }}
            exit={{ opacity: 0 }}
            transition={{ pathLength: { duration: 0.4, ease: [0.16, 1, 0.3, 1] }, d: slide }}
          />
        ),
      )}
    </AnimatePresence>
  )
}

function Labels({ layout }: { layout: GraphLayout }) {
  const nodeByHash = useMemo(() => new Map(layout.nodes.map((n) => [n.hash, n])), [layout])
  return (
    <AnimatePresence initial={false}>
      {layout.labels.map((l) => {
        const node = nodeByHash.get(l.hash)
        if (!node) return null
        const w = labelWidth(l.branch)
        const y = node.y - STATION_R - 14 - LABEL_H - l.stack * (LABEL_H + LABEL_GAP)
        return (
          <m.g
            key={`${l.remote ? 'remote' : 'local'}:${l.branch}`}
            initial={{ opacity: 0, x: node.x - w / 2, y: y + 8 }}
            animate={{ opacity: 1, x: node.x - w / 2, y }}
            exit={{ opacity: 0 }}
            transition={{ x: slide, y: slide, opacity: { duration: 0.2 } }}
          >
            {l.remote ? (
              // What the server had at the last fetch/push: an outlined, dashed label.
              <rect
                x={1}
                y={1}
                width={w - 2}
                height={LABEL_H - 2}
                rx={4}
                className="remote-label"
                style={{ stroke: lineVar(l.lane) }}
              />
            ) : (
              <rect width={w} height={LABEL_H} rx={4} style={{ fill: lineVar(l.lane) }} />
            )}
            <text
              className={l.remote ? 'branch-label branch-label-remote' : 'branch-label'}
              x={w / 2}
              y={LABEL_H / 2 + 5}
              textAnchor="middle"
              style={l.remote ? undefined : { fill: lineOnVar(l.lane) }}
            >
              {l.branch}
            </text>
          </m.g>
        )
      })}
    </AnimatePresence>
  )
}

/** A conflicted merge: dashed lines into the interchange that `git commit` will create. */
function PendingMerge({ layout }: { layout: GraphLayout }) {
  const pending = layout.pending
  return (
    <AnimatePresence initial={false}>
      {pending && (
        <m.g
          key="pending"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
        >
          {pending.edges.map((e) => (
            <path
              key={e.id}
              d={e.d}
              className="line line-pending"
              style={{ stroke: lineVar(e.lane) }}
            />
          ))}
          <rect
            x={pending.x - INTERCHANGE_W / 2}
            y={pending.y - STATION_R}
            width={INTERCHANGE_W}
            height={STATION_R * 2}
            rx={STATION_R}
            className="station station-pending"
          />
          <text
            className="station-subject"
            x={pending.x}
            y={pending.y + STATION_R + 24}
            textAnchor="middle"
          >
            {t('graph.merging')}
          </text>
        </m.g>
      )}
    </AnimatePresence>
  )
}

function YouAreHere({ layout }: { layout: GraphLayout }) {
  const node = layout.nodes.find((n) => n.hash === layout.head.hash)
  if (!node) return null
  const text = `${t('graph.youAreHere')} – ${layout.head.detached ? t('graph.detached') : 'HEAD'}`
  const w = Math.round(text.length * 7.6 + 24)
  // The tag sits on top of the branch labels stacked over the current station.
  const stacked = layout.labels.filter((l) => l.hash === node.hash).length
  const top = -STATION_R - 14 - stacked * (LABEL_H + LABEL_GAP) - 36
  // Near the left edge the tag slides right so it stays inside the map; its pointer does not.
  const shift = Math.max(0, w / 2 + 8 - node.x)
  return (
    <m.g initial={false} animate={{ x: node.x, y: node.y }} transition={slide} aria-hidden="true">
      {node.merge ? (
        <rect
          x={-INTERCHANGE_W / 2 - 7}
          y={-STATION_R - 7}
          width={INTERCHANGE_W + 14}
          height={(STATION_R + 7) * 2}
          rx={STATION_R + 7}
          className="here-ring"
        />
      ) : (
        <circle r={STATION_R + 7} className="here-ring" />
      )}
      <rect x={shift - w / 2} y={top} width={w} height={28} rx={4} className="here-tag" />
      <path d={`M-7 ${top + 28} L0 ${top + 36} L7 ${top + 28} Z`} className="here-pointer" />
      <text x={shift} y={top + 19} textAnchor="middle" className="here-text">
        {text}
      </text>
    </m.g>
  )
}

interface CommitGraphProps {
  repo: GitRepo | null
  label?: string
  /** Shrink the whole map into its box (for the small target map); never scrolls. */
  fit?: boolean
  /** Draw the "Vi ste ovde" marker (not on the server's map: nobody stands there). */
  showHere?: boolean
  /** Text while there is no repository. */
  emptyText?: string
}

export function CommitGraph({
  repo,
  label = t('graph.label'),
  fit = false,
  showHere = true,
  emptyText = t('graph.empty'),
}: CommitGraphProps) {
  const layout = useMemo(() => layoutGraph(repo), [repo])
  const scroller = useRef<HTMLDivElement>(null)
  const [box, setBox] = useState({ width: 0, height: 0 })
  // The scroller only exists once there is a repository; re-observe when it appears.
  const hasRepo = repo !== null

  useEffect(() => {
    const el = scroller.current
    if (!el) return
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect
      setBox({ width, height })
    })
    observer.observe(el)
    return () => observer.disconnect()
  }, [hasRepo])

  const labelSpace =
    Math.max(1, ...layout.labels.map((l) => l.stack + 1)) * (LABEL_H + LABEL_GAP) + 20
  const width = Math.max(layout.width + COL_WIDTH, 320)
  const height = layout.height + labelSpace + 90
  // A small map is enlarged to own its field; a large one keeps 1:1 and scrolls
  // (or, with `fit`, shrinks to fit).
  const room = Math.min(box.width / width, box.height / height)
  const scale = !box.width || !box.height ? 1 : Math.min(MAX_SCALE, fit ? room : Math.max(1, room))
  const headNode = layout.nodes.find((n) => n.hash === layout.head.hash)
  const headX = headNode === undefined ? undefined : headNode.x * scale

  // Keep the current station in view as the map grows to the right.
  useEffect(() => {
    const el = scroller.current
    if (!el || headX === undefined || fit) return
    // Scroll only as far as needed to show the current station with some room
    // to its right; older history stays visible as long as it fits.
    const margin = 160
    const left = el.scrollLeft
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    const behavior = reduce ? 'auto' : 'smooth'
    if (headX + margin > left + el.clientWidth) {
      el.scrollTo({ left: headX + margin - el.clientWidth, behavior })
    } else if (headX - margin < left) {
      el.scrollTo({ left: Math.max(0, headX - margin), behavior })
    }
  }, [headX, fit])

  if (!repo) {
    return <p className="graph-empty">{emptyText}</p>
  }

  return (
    <div className={fit ? 'graph-scroll graph-fit' : 'graph-scroll'} ref={scroller}>
      {layout.unborn && (
        <p className="graph-empty">{t('graph.unborn', { branch: layout.head.branch ?? 'main' })}</p>
      )}
      <svg
        className="graph-svg"
        width={width * scale}
        height={height * scale}
        viewBox={`0 ${-labelSpace} ${width} ${height}`}
        role="img"
        aria-label={label}
      >
        <PendingMerge layout={layout} />
        <Lines layout={layout} />
        <Stations layout={layout} />
        <Labels layout={layout} />
        {showHere && <YouAreHere layout={layout} />}
      </svg>
    </div>
  )
}
