import { Fragment } from 'react'

/** Render text where `backticks` mark code, e.g. "Otkucaj `git init`." */
export function Rich({ text }: { text: string }) {
  return text
    .split('`')
    .map((part, i) => (i % 2 ? <code key={i}>{part}</code> : <Fragment key={i}>{part}</Fragment>))
}
