import { openDB } from 'idb'

const DB_NAME = 'AssetVaultDB'
const STORE = 'assets'
const VERSION = 1

async function getDB() {
  return openDB(DB_NAME, VERSION, {
    upgrade(database) {
      if (!database.objectStoreNames.contains(STORE)) {
        const store = database.createObjectStore(STORE, { keyPath: 'id' })
        store.createIndex('category', 'category')
        store.createIndex('uploadDate', 'uploadDate')
        store.createIndex('favorite', 'favorite')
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
    return d.getAll(STORE)
  },

  async get(id) {
    const d = await getDB()
    return d.get(STORE, id)
  },

  async update(id, updates) {
    const d = await getDB()
    const asset = await d.get(STORE, id)
    if (!asset) throw new Error('Asset not found')
    return d.put(STORE, { ...asset, ...updates })
  },

  async delete(id) {
    const d = await getDB()
    return d.delete(STORE, id)
  },
}
