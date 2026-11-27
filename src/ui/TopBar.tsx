import type { ReactNode } from 'react'
import { t } from '../i18n'
import { Mark, MoonIcon, SunIcon } from './icons'
import { href } from './route'
import { useTheme } from './theme'

function ThemeToggle() {
  const [theme, toggleTheme] = useTheme()
  const label = theme === 'dark' ? t('settings.themeToLight') : t('settings.themeToDark')
  return (
    <button
      type="button"
      className="icon-btn"
      onClick={toggleTheme}
      aria-label={label}
      title={label}
    >
      {theme === 'dark' ? <SunIcon /> : <MoonIcon />}
    </button>
  )
}

/** Dark top bar: the wordmark (links home), page-specific items, theme toggle. */
export function TopBar({ children }: { children?: ReactNode }) {
  return (
    <header className="topbar">
      <a className="brand" href={href({ name: 'home' })}>
        <Mark />
        <span className="brand-name">{t('app.name')}</span>
      </a>
      {children}
      <ThemeToggle />
    </header>
  )
}
