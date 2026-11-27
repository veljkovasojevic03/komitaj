import { t } from '../i18n'
import { StarIcon } from './icons'

export function Stars({ count, size }: { count: number; size?: number }) {
  return (
    <span className="stars" role="img" aria-label={t('level.stars', { count })}>
      {[1, 2, 3].map((n) => (
        <StarIcon key={n} filled={n <= count} size={size} />
      ))}
    </span>
  )
}
