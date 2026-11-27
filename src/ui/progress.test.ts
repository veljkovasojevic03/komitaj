import { afterEach, describe, expect, it, vi } from 'vitest'

function memoryStorage() {
  const data = new Map<string, string>()
  return {
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => void data.set(k, v),
    removeItem: (k: string) => void data.delete(k),
  }
}

const blockedStorage = {
  getItem: () => {
    throw new Error('blocked')
  },
  setItem: () => {
    throw new Error('blocked')
  },
  removeItem: () => {
    throw new Error('blocked')
  },
}

/** Load the module fresh, so its store reads the stubbed storage. */
async function freshProgress(storage: unknown) {
  vi.stubGlobal('localStorage', storage)
  vi.resetModules()
  return import('./progress')
}

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('progress', () => {
  it('keeps the best result and survives a reload', async () => {
    const storage = memoryStorage()
    const { useProgress } = await freshProgress(storage)
    const { record } = useProgress.getState()
    record('init', { stars: 2, moves: 3 })
    record('init', { stars: 3, moves: 5 })
    record('init', { stars: 1, moves: 1 })
    expect(useProgress.getState().progress.init).toEqual({ stars: 3, moves: 5 })

    const reloaded = await freshProgress(storage)
    expect(reloaded.useProgress.getState().progress.init).toEqual({ stars: 3, moves: 5 })
    reloaded.useProgress.getState().reset()
    expect(storage.getItem('komitaj.progress')).toBeNull()
  })

  it('ignores damaged data', async () => {
    const storage = memoryStorage()
    storage.setItem('komitaj.progress', '{"init":{"stars":7},"add":{"stars":1,"moves":2}}')
    const { useProgress } = await freshProgress(storage)
    expect(useProgress.getState().progress).toEqual({ add: { stars: 1, moves: 2 } })
    storage.setItem('komitaj.progress', 'not json')
    expect((await freshProgress(storage)).useProgress.getState().progress).toEqual({})
  })

  it('works for one visit when storage is blocked', async () => {
    const { useProgress } = await freshProgress(blockedStorage)
    expect(useProgress.getState().persistent).toBe(false)
    useProgress.getState().record('init', { stars: 3, moves: 1 })
    expect(useProgress.getState().progress.init).toEqual({ stars: 3, moves: 1 })
  })
})
