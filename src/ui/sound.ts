// Small synthesized sound effects (Web Audio, no files). Silent unless the
// player turned sound on in the settings.

import type { EngineEvent } from '../engine'
import { useSettings } from './settings'

export type SoundName = 'commit' | 'merge' | 'conflict' | 'done'

/** Notes as [frequency Hz, start s, length s]. */
const NOTES: Record<SoundName, [number, number, number][]> = {
  commit: [[880, 0, 0.09]],
  merge: [
    [660, 0, 0.1],
    [990, 0.08, 0.14],
  ],
  conflict: [
    [330, 0, 0.12],
    [311, 0.12, 0.18],
  ],
  done: [
    [523, 0, 0.12],
    [659, 0.1, 0.12],
    [784, 0.2, 0.12],
    [1047, 0.3, 0.25],
  ],
}

let audio: AudioContext | null = null

export function playSound(name: SoundName): void {
  if (!useSettings.getState().sound || typeof AudioContext === 'undefined') return
  try {
    audio ??= new AudioContext()
    const now = audio.currentTime
    for (const [freq, start, length] of NOTES[name]) {
      const osc = audio.createOscillator()
      const gain = audio.createGain()
      osc.type = 'triangle'
      osc.frequency.value = freq
      // A short attack and an exponential fade keep the tones soft.
      gain.gain.setValueAtTime(0.0001, now + start)
      gain.gain.exponentialRampToValueAtTime(0.12, now + start + 0.01)
      gain.gain.exponentialRampToValueAtTime(0.0001, now + start + length)
      osc.connect(gain).connect(audio.destination)
      osc.start(now + start)
      osc.stop(now + start + length + 0.02)
    }
  } catch {
    // Audio can be unavailable (blocked, no device); the game stays silent.
  }
}

/** The sound for one command's events, if any. */
export function soundFor(events: readonly EngineEvent[]): SoundName | null {
  if (events.some((e) => e.type === 'mergeConflict')) return 'conflict'
  const commit = events.find(
    (e): e is Extract<EngineEvent, { type: 'commitCreated' }> => e.type === 'commitCreated',
  )
  if (commit) return commit.parents.length > 1 ? 'merge' : 'commit'
  if (events.some((e) => e.type === 'branchMoved')) return 'commit'
  return null
}
