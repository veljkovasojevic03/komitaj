import { t } from '../i18n'

// Temporary placeholder page for Phase 0; the real app shell arrives in Phase 3.
export function App() {
  return (
    <main className="placeholder">
      <svg className="placeholder-graph" viewBox="0 0 220 60" aria-hidden="true">
        <path d="M20 40 H200" className="lane lane-main" />
        <path
          d="M70 40 C90 40 90 16 110 16 H150 C170 16 170 40 190 40"
          className="lane lane-feature"
        />
        {[20, 70, 130, 190].map((x) => (
          <circle key={x} cx={x} cy={40} r={7} className="node node-main" />
        ))}
        <circle cx={110} cy={16} r={7} className="node node-feature" />
        <circle cx={150} cy={16} r={7} className="node node-feature" />
      </svg>
      <h1>{t('app.name')}</h1>
      <p className="tagline">{t('app.tagline')}</p>
      <p className="status">{t('placeholder.status')}</p>
      <p className="body">{t('placeholder.body')}</p>
    </main>
  )
}
