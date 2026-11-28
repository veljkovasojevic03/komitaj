import type { ReactNode } from 'react'
import { t } from '../i18n'
import { Mark } from './icons'
import { href } from './route'
import { Settings } from './SettingsDialog'

/** Dark top bar: the wordmark (links home), page-specific items, settings. */
export function TopBar({ children }: { children?: ReactNode }) {
  return (
    <header className="topbar">
      <a className="brand" href={href({ name: 'home' })}>
        <Mark />
        <span className="brand-name">{t('app.name')}</span>
      </a>
      {children}
      <Settings />
    </header>
  )
}
