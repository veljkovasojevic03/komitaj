import { useState } from 'react'
import { t } from '../i18n'

const KEY = 'komitaj.phoneNotice'

function dismissed(): boolean {
  try {
    return localStorage.getItem(KEY) === 'seen'
  } catch {
    return false
  }
}

/** "Best on a computer": shown only on phone-sized screens (see screens.css). */
export function PhoneNotice() {
  const [hidden, setHidden] = useState(dismissed)
  if (hidden) return null
  return (
    <div className="phone-notice" role="note">
      <p>{t('phone.notice')}</p>
      <button
        type="button"
        className="btn btn-small"
        onClick={() => {
          try {
            localStorage.setItem(KEY, 'seen')
          } catch {
            // Storage may be blocked; the notice stays hidden for this visit.
          }
          setHidden(true)
        }}
      >
        {t('phone.ok')}
      </button>
    </div>
  )
}
