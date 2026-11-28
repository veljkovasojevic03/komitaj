// Classify the lines of a file with conflict markers, for the editor highlight.

export interface LineKind {
  text: string
  kind: 'plain' | 'marker' | 'ours' | 'theirs'
}

const START = /^<{7}( |$)/
const MIDDLE = /^={7}$/
const END = /^>{7}( |$)/

export function conflictLines(text: string): LineKind[] {
  let side: 'plain' | 'ours' | 'theirs' = 'plain'
  return text.split('\n').map((line): LineKind => {
    if (START.test(line)) {
      side = 'ours'
      return { text: line, kind: 'marker' }
    }
    if (side === 'ours' && MIDDLE.test(line)) {
      side = 'theirs'
      return { text: line, kind: 'marker' }
    }
    if (side === 'theirs' && END.test(line)) {
      side = 'plain'
      return { text: line, kind: 'marker' }
    }
    return { text: line, kind: side }
  })
}
