import { useRef, useState } from 'react'
import { t } from '../../i18n'
import { BookIcon } from '../icons'
import { Reference } from './Reference'

/** Top bar button: the command reference in a dialog, so a level keeps its state. */
export function ReferenceButton() {
  const dialog = useRef<HTMLDialogElement>(null)
  // The reference is only rendered while the dialog is open.
  const [open, setOpen] = useState(false)
  return (
    <>
      <button
        type="button"
        className="icon-btn"
        onClick={() => {
          setOpen(true)
          dialog.current?.showModal()
        }}
        aria-label={t('ref.openLabel')}
        title={t('ref.openLabel')}
      >
        <BookIcon />
      </button>
      <dialog
        ref={dialog}
        className="ref-dialog"
        aria-labelledby="ref-dialog-title"
        onClose={() => setOpen(false)}
        onClick={(e) => {
          if (e.target === e.currentTarget) dialog.current?.close()
        }}
      >
        <header className="goal-dialog-head">
          <h2 id="ref-dialog-title" className="goal-dialog-title">
            {t('ref.title')}
          </h2>
          <button type="button" className="btn" onClick={() => dialog.current?.close()}>
            {t('ref.close')}
          </button>
        </header>
        {open && <Reference />}
      </dialog>
    </>
  )
}
