// Shell-like tokenizer: quotes, backslash escapes and `>` / `>>` redirection.

export interface ParsedCommand {
  argv: string[]
  redirect?: { append: boolean; target: string }
}

export type ParseResult =
  | { ok: true; command: ParsedCommand }
  | {
      ok: false
      error: 'unterminatedQuote' | 'missingRedirectTarget' | 'unsupportedOperator'
      detail?: string
    }

const OPERATORS = new Set(['|', '&', ';', '<'])

export function parseCommand(input: string): ParseResult {
  const words: (string | { op: '>' | '>>' })[] = []
  let current = ''
  let inWord = false
  let i = 0

  const endWord = () => {
    if (inWord) words.push(current)
    current = ''
    inWord = false
  }

  while (i < input.length) {
    const ch = input[i]
    if (ch === ' ' || ch === '\t') {
      endWord()
      i++
    } else if (ch === "'") {
      const end = input.indexOf("'", i + 1)
      if (end === -1) return { ok: false, error: 'unterminatedQuote' }
      current += input.slice(i + 1, end)
      inWord = true
      i = end + 1
    } else if (ch === '"') {
      i++
      inWord = true
      let closed = false
      while (i < input.length) {
        const c = input[i]
        if (c === '"') {
          closed = true
          i++
          break
        }
        if (c === '\\' && i + 1 < input.length && '"\\$`'.includes(input[i + 1])) {
          current += input[i + 1]
          i += 2
        } else {
          current += c
          i++
        }
      }
      if (!closed) return { ok: false, error: 'unterminatedQuote' }
    } else if (ch === '\\') {
      if (i + 1 < input.length) current += input[i + 1]
      inWord = true
      i += 2
    } else if (ch === '>') {
      endWord()
      const append = input[i + 1] === '>'
      words.push({ op: append ? '>>' : '>' })
      i += append ? 2 : 1
    } else if (OPERATORS.has(ch)) {
      return { ok: false, error: 'unsupportedOperator', detail: ch }
    } else {
      current += ch
      inWord = true
      i++
    }
  }
  endWord()

  const argv: string[] = []
  let redirect: ParsedCommand['redirect']
  for (let w = 0; w < words.length; w++) {
    const word = words[w]
    if (typeof word === 'string') {
      argv.push(word)
      continue
    }
    const target = words[w + 1]
    if (typeof target !== 'string') return { ok: false, error: 'missingRedirectTarget' }
    redirect = { append: word.op === '>>', target }
    w++
  }
  return { ok: true, command: { argv, redirect } }
}
