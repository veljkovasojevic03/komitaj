import { describe, expect, it } from 'vitest'
import { addServerRepo, createRepo, run, runAs } from '../../engine'
import { branchFiles, branchHistory, depoRepo, sortedBranches } from './server'

const url = 'https://depo.komitaj/kifla/pekara.git'

describe('Depo helpers', () => {
  it('is null without a server', () => {
    expect(depoRepo(createRepo())).toBeNull()
  })

  it('reads owner, name, files and history of the server repository', () => {
    let me = addServerRepo(createRepo({ path: '/home/ti' }), url)
    let other = createRepo({
      path: '/home/kolega',
      identity: { name: 'Kolega', email: 'k@x', tzOffset: 60 },
    })
    for (const c of [
      `git clone ${url}`,
      'echo a > a.txt',
      'git add .',
      'git commit -m A',
      'echo b > b.txt',
      'git add .',
      'git commit -m B',
      'git push',
      'git push origin main:aaa',
    ]) {
      ;({ me, other } = runAs(me, other, c))
    }
    const depo = depoRepo(me)!
    expect([depo.owner, depo.name]).toEqual(['kifla', 'pekara'])
    expect(sortedBranches(depo.server)).toEqual(['main', 'aaa'])
    expect(branchFiles(depo.server, 'main')).toEqual({ 'a.txt': 'a\n', 'b.txt': 'b\n' })
    expect(branchHistory(depo.server, 'main').map((c) => [c.subject, c.author])).toEqual([
      ['B', 'Kolega'],
      ['A', 'Kolega'],
    ])
    // After a clone, the panel follows origin.
    expect(depoRepo(run(me, `git clone ${url}`).state)?.url).toBe(url)
  })
})
