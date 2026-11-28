import { t } from '../../i18n'
import { Reference } from '../reference/Reference'
import { TopBar } from '../TopBar'

export function ReferencePage() {
  return (
    <div className="page">
      <TopBar />
      <main className="page-body">
        <h1 className="page-title">{t('ref.title')}</h1>
        <p className="page-lead">{t('ref.lead')}</p>
        <Reference />
      </main>
    </div>
  )
}
