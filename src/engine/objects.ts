// Git object encoding. Ids are computed exactly like real git (SHA-1 over
// "<type> <size>\0<body>"), so the comparison harness can match hashes 1:1.

import { sha1 } from './sha1'
import type { CommitObject, GitObject, Hash, Identity, ObjectStore } from './types'

const encoder = new TextEncoder()

function concat(parts: Uint8Array[]): Uint8Array {
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0))
  let offset = 0
  for (const p of parts) {
    out.set(p, offset)
    offset += p.length
  }
  return out
}

function hashObject(type: string, body: Uint8Array): Hash {
  return sha1(concat([encoder.encode(`${type} ${body.length}\0`), body]))
}

function hexToBytes(hex: string): Uint8Array {
  const out = new Uint8Array(hex.length / 2)
  for (let i = 0; i < out.length; i++) out[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16)
  return out
}

/** Git sorts tree entries by raw bytes of the name. */
export function compareNames(a: string, b: string): number {
  const ab = encoder.encode(a)
  const bb = encoder.encode(b)
  for (let i = 0; i < Math.min(ab.length, bb.length); i++) {
    if (ab[i] !== bb[i]) return ab[i] - bb[i]
  }
  return ab.length - bb.length
}

export function sortedNames(names: Iterable<string>): string[] {
  return [...names].sort(compareNames)
}

export function writeBlob(repo: ObjectStore, content: string): Hash {
  const hash = hashObject('blob', encoder.encode(content))
  repo.objects[hash] ??= { type: 'blob', content }
  return hash
}

export function writeTree(repo: ObjectStore, entries: Record<string, Hash>): Hash {
  const body = concat(
    sortedNames(Object.keys(entries)).flatMap((name) => [
      encoder.encode(`100644 ${name}\0`),
      hexToBytes(entries[name]),
    ]),
  )
  const hash = hashObject('tree', body)
  repo.objects[hash] ??= { type: 'tree', entries: { ...entries } }
  return hash
}

export function formatTimezone(offsetMinutes: number): string {
  const sign = offsetMinutes < 0 ? '-' : '+'
  const abs = Math.abs(offsetMinutes)
  return `${sign}${String(Math.floor(abs / 60)).padStart(2, '0')}${String(abs % 60).padStart(2, '0')}`
}

export function writeCommit(repo: ObjectStore, commit: Omit<CommitObject, 'type'>): Hash {
  const sign = (who: Identity, time: number) =>
    `${who.name} <${who.email}> ${time} ${formatTimezone(who.tzOffset)}`
  const text =
    `tree ${commit.tree}\n` +
    commit.parents.map((p) => `parent ${p}\n`).join('') +
    `author ${sign(commit.author, commit.authorTime)}\n` +
    `committer ${sign(commit.committer, commit.committerTime)}\n\n${commit.message}`
  const hash = hashObject('commit', encoder.encode(text))
  repo.objects[hash] ??= {
    type: 'commit',
    ...commit,
    parents: [...commit.parents],
    author: { ...commit.author },
    committer: { ...commit.committer },
  }
  return hash
}

/** Copy `tips` and every object they reference that `to` lacks (what fetch and push send). */
export function copyObjects(
  from: Record<Hash, GitObject>,
  to: Record<Hash, GitObject>,
  tips: Hash[],
): void {
  const stack = [...tips]
  while (stack.length) {
    const hash = stack.pop()!
    if (hash in to) continue
    const obj = from[hash]
    if (!obj) throw new Error(`missing object: ${hash}`)
    to[hash] = structuredClone(obj)
    if (obj.type === 'commit') stack.push(obj.tree, ...obj.parents)
    else if (obj.type === 'tree') stack.push(...Object.values(obj.entries))
  }
}

export function getCommit(repo: ObjectStore, hash: Hash): CommitObject {
  const obj = repo.objects[hash]
  if (obj?.type !== 'commit') throw new Error(`not a commit: ${hash}`)
  return obj
}

export function getTreeEntries(repo: ObjectStore, hash: Hash): Record<string, Hash> {
  const obj = repo.objects[hash]
  if (obj?.type !== 'tree') throw new Error(`not a tree: ${hash}`)
  return obj.entries
}

export function getBlob(repo: ObjectStore, hash: Hash): string {
  const obj = repo.objects[hash]
  if (obj?.type !== 'blob') throw new Error(`not a blob: ${hash}`)
  return obj.content
}

const blobHashCache = new Map<string, Hash>()

/** Blob id of `content` without storing it (used to compare worktree files). */
export function blobHash(content: string): Hash {
  let hash = blobHashCache.get(content)
  if (!hash) {
    hash = hashObject('blob', encoder.encode(content))
    if (blobHashCache.size > 5000) blobHashCache.clear()
    blobHashCache.set(content, hash)
  }
  return hash
}

export function shortHash(hash: Hash): string {
  return hash.slice(0, 7)
}
