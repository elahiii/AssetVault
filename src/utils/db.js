import { openDB } from 'idb'

const DB_NAME = 'AssetVaultDB'
const STORE = 'assets'
const VERSION = 2

async function getDB() {
  return openDB(DB_NAME, VERSION, {
    upgrade(database, oldVersion, newVersion, tx) {
      if (!database.objectStoreNames.contains(STORE)) {
        const store = database.createObjectStore(STORE, { keyPath: 'id' })
        store.createIndex('category', 'category')
        store.createIndex('uploadDate', 'uploadDate')
        store.createIndex('favorite', 'favorite')
        store.createIndex('kind', 'kind')
      } else {
        const store = tx.objectStore(STORE)
        // v2: introduce the `kind` field to distinguish files, links, and notes.
        if (!store.indexNames.contains('kind')) {
          store.createIndex('kind', 'kind')
        }
        // Backfill kind on pre-v2 records (all legacy items are files).
        store.openCursor().then(function backfill(cursor) {
          if (!cursor) return
          if (cursor.value.kind === undefined) {
            cursor.update({ ...cursor.value, kind: 'file' })
          }
          return cursor.continue().then(backfill)
        })
      }
    },
  })
}

export const db = {
  async add(asset) {
    const d = await getDB()
    return d.add(STORE, asset)
  },

  async getAll() {
    const d = await getDB()
    const all = await d.getAll(STORE)
    // Defensive: ensure every record has a kind so the UI can branch safely.
    return all.map(a => (a.kind ? a : { ...a, kind: 'file' }))
  },

  async get(id) {
    const d = await getDB()
    return d.get(STORE, id)
  },

  async update(id, updates) {
    const d = await getDB()
    const asset = await d.get(STORE, id)
    if (!asset) throw new Error('Asset not found')
    const next = { ...asset, ...updates }
    await d.put(STORE, next)
    return next
  },

  async delete(id) {
    const d = await getDB()
    return d.delete(STORE, id)
  },
}
