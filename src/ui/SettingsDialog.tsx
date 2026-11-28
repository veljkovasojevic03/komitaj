import { useRef } from 'react'
import { t, type Language } from '../i18n'
import { GearIcon } from './icons'
import { useProgress } from './progress'
import { ResetProgress } from './ResetProgress'
import { useSettings, type Layout, type ThemeChoice } from './settings'

function Choice<T extends string>({
  name,
  legend,
  value,
  options,
  onChange,
}: {
  name: string
  legend: string
  value: T
  options: [T, string][]
  onChange: (value: T) => void
}) {
  return (
    <fieldset className="setting">
      <legend className="setting-label">{legend}</legend>
      <div className="choice">
        {options.map(([option, label]) => (
          <label key={option} className="choice-item">
            <input
              type="radio"
              name={name}
              value={option}
              checked={value === option}
              onChange={() => onChange(option)}
            />
            <span>{label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}

/** The gear button in the top bar and the settings dialog it opens. */
export function Settings() {
  const dialog = useRef<HTMLDialogElement>(null)
  const { language, theme, layout, sound, setLanguage, setTheme, setLayout, setSound } =
    useSettings()
  const solved = useProgress((s) => Object.keys(s.progress).length)

  return (
    <>
      <button
        type="button"
        className="icon-btn"
        onClick={() => dialog.current?.showModal()}
        aria-label={t('settings.open')}
        title={t('settings.open')}
      >
        <GearIcon />
      </button>
      <dialog
        ref={dialog}
        className="settings-dialog"
        aria-labelledby="settings-title"
        onClick={(e) => {
          if (e.target === e.currentTarget) dialog.current?.close()
        }}
      >
        <header className="goal-dialog-head">
          <h2 id="settings-title" className="goal-dialog-title">
            {t('settings.title')}
          </h2>
          <button type="button" className="btn" onClick={() => dialog.current?.close()}>
            {t('settings.close')}
          </button>
        </header>
        <Choice<Language>
          name="language"
          legend={t('settings.language')}
          value={language}
          onChange={setLanguage}
          options={[
            ['sr', t('settings.languageSr')],
            ['en', t('settings.languageEn')],
          ]}
        />
        <p className="setting-help">{t('settings.languageHelp')}</p>
        <Choice<ThemeChoice>
          name="theme"
          legend={t('settings.theme')}
          value={theme}
          onChange={setTheme}
          options={[
            ['system', t('settings.themeSystem')],
            ['light', t('settings.themeLight')],
            ['dark', t('settings.themeDark')],
          ]}
        />
        <Choice<Layout>
          name="layout"
          legend={t('settings.layout')}
          value={layout}
          onChange={setLayout}
          options={[
            ['graph-left', t('settings.graphLeft')],
            ['graph-right', t('settings.graphRight')],
          ]}
        />
        <p className="setting-help">{t('settings.layoutHelp')}</p>
        <div className="setting">
          <label className="toggle">
            <input type="checkbox" checked={sound} onChange={(e) => setSound(e.target.checked)} />
            <span className="setting-label">{t('settings.sound')}</span>
          </label>
          <p className="setting-help">{t('settings.soundHelp')}</p>
        </div>
        <div className="setting">
          <h3 className="setting-label">{t('settings.progress')}</h3>
          {solved ? (
            <ResetProgress />
          ) : (
            <p className="setting-help">{t('settings.progressNone')}</p>
          )}
        </div>
      </dialog>
    </>
  )
}
