import { t } from '../../i18n'
import { levelById, levels } from '../../levels'
import { targetState } from '../../levels/goal'
import { CommitGraph } from '../graph/CommitGraph'
import { levelText } from '../levelText'
import { useProgress } from '../progress'
import { href } from '../route'
import { TopBar } from '../TopBar'

// The finished merge level makes the hero map: two lines meeting at an interchange.
const heroRepo = targetState(levelById('merge')!).git

export function Home() {
  const progress = useProgress((s) => s.progress)
  const done = levels.filter((l) => progress[l.id]).length
  const next = levels.find((l) => !progress[l.id])

  return (
    <div className="page">
      <TopBar>
        <div className="topbar-spacer" />
        <a className="topbar-link" href={href({ name: 'levels' })}>
          {t('home.allLevels')}
        </a>
      </TopBar>
      <main className="home">
        <section className="home-copy">
          <h1 className="home-title">{t('app.tagline')}</h1>
          <p className="home-lead">{t('home.lead')}</p>
          <p className="home-story">{t('home.story')}</p>
          <div className="home-actions">
            <a
              className="btn btn-primary btn-lg"
              href={href({ name: 'level', id: (next ?? levels[0]).id })}
            >
              {done === 0
                ? t('home.start')
                : next
                  ? t('home.continue', { title: levelText(next.id, 'title') })
                  : t('home.replay')}
            </a>
            <a className="btn btn-lg" href={href({ name: 'levels' })}>
              {t('home.allLevels')}
            </a>
          </div>
          <p className="home-more">
            <a href={href({ name: 'sandbox' })}>{t('home.sandbox')}</a>
            <a href={href({ name: 'reference' })}>{t('home.reference')}</a>
          </p>
          {done > 0 && (
            <p className="home-progress">{t('home.progress', { done, total: levels.length })}</p>
          )}
        </section>
        <div className="home-map" aria-hidden="true">
          <CommitGraph repo={heroRepo} fit />
        </div>
      </main>
    </div>
  )
}
