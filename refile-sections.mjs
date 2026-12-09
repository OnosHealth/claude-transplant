// One-off: re-file chats moved by a transplant into destination sections that now exist in Claude.
// Claude drops sections its server doesn't know, so create them in the app first, quit Claude, then run this.
// usage: node refile-sections.mjs <move>.sidebar.json [--apply] [--sidebar <leveldb dir>]
import { cp, readFile } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { automaticSectionPlan, openSidebarStore } from './transplant.js'

const args = process.argv.slice(2), flag = name => { const i = args.indexOf(name); return i < 0 ? null : args[i + 1] }
const artifactFile = args.find(arg => arg.endsWith('.sidebar.json'))
if (!artifactFile) throw new Error('Pass the move\'s .sidebar.json artifact')
const sidebar = flag('--sidebar') ?? path.join(os.homedir(), 'Library/Application Support/Claude/Local Storage/leveldb')
const artifact = JSON.parse(await readFile(artifactFile, 'utf8'))
const destination = `${artifact.toAccount.account}/${artifact.toAccount.org}`
const sources = [...new Set(artifact.entries.map(entry => entry.scope))]

const backup = args.includes('--apply') ? `${sidebar}-before-refile-${Date.now()}` : null
if (backup) await cp(sidebar, backup, { recursive: true }) // copied before the store opens, so compaction can't race it
const store = await openSidebarStore({ sidebar, claudeApp: '/Applications/Claude.app' }, flag('--sidebar') ? { inspect: () => [] } : {})
try {
  const snapshot = await store.snapshot()
  const plan = automaticSectionPlan(snapshot, sources, destination, artifact.entries)
  const state = JSON.parse(snapshot.stores['dframe-store']).state
  if (plan.sectionsAdded) {
    const known = new Set(state.customGroupsByScope[destination]?.groups.map(group => group.id))
    const after = JSON.parse(plan.changes.find(change => change.key === 'dframe-store').after).state
    const missing = after.customGroupsByScope[destination].groups.filter(group => !known.has(group.id)).map(group => group.name)
    console.error(`Create these sections in Claude first (exact names), then quit Claude and rerun:\n  ${missing.join('\n  ')}`)
    process.exit(2)
  }
  const before = state.customGroupsByScope[destination]?.assignments ?? {}
  const after = plan.changes.length ? JSON.parse(plan.changes.find(change => change.key === 'dframe-store').after).state.customGroupsByScope[destination] : null
  const names = Object.fromEntries((after?.groups ?? []).map(group => [group.id, group.name]))
  const filed = Object.entries(after?.assignments ?? {}).filter(([ref, id]) => before[ref] !== id)
  const counts = Map.groupBy(filed, ([, id]) => names[id])
  console.log(filed.length ? [...counts].map(([name, rows]) => `  ${name}: ${rows.length}`).join('\n') : '  nothing to re-file')
  if (!args.includes('--apply') || !filed.length) process.exit(0)
  await store.apply(plan)
  console.log(`re-filed ${filed.length} chats; backup of the previous store: ${backup}`)
} finally { await store.close() }
