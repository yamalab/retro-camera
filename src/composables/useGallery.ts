import { ref } from 'vue'

export interface PhotoEntry {
  id: string
  blob: Blob
  url: string
  timestamp: number
}

const DB_NAME = 'retro_camera_db'
const STORE_NAME = 'photos'
const DB_VERSION = 1

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION)
    request.onupgradeneeded = () => {
      const db = request.result
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' })
      }
    }
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
}

export function useGallery() {
  const photos = ref<PhotoEntry[]>([])
  const filmCount = ref(27)

  async function loadPhotos() {
    const db = await openDB()
    const tx = db.transaction(STORE_NAME, 'readonly')
    const store = tx.objectStore(STORE_NAME)

    return new Promise<void>((resolve, reject) => {
      const request = store.getAll()
      request.onsuccess = () => {
        const entries = (request.result as Array<{ id: string; data: ArrayBuffer; timestamp: number }>)
          .sort((a, b) => b.timestamp - a.timestamp)

        // 既存のobject URLsをクリーンアップ
        photos.value.forEach((p) => URL.revokeObjectURL(p.url))

        photos.value = entries.map((entry) => {
          const blob = new Blob([entry.data], { type: 'image/jpeg' })
          return {
            id: entry.id,
            blob,
            url: URL.createObjectURL(blob),
            timestamp: entry.timestamp,
          }
        })

        filmCount.value = Math.max(0, 27 - photos.value.length)
        resolve()
      }
      request.onerror = () => reject(request.error)
    })
  }

  async function addPhoto(blob: Blob): Promise<PhotoEntry> {
    const id = `photo_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`
    const timestamp = Date.now()
    const arrayBuffer = await blob.arrayBuffer()

    const db = await openDB()
    const tx = db.transaction(STORE_NAME, 'readwrite')
    const store = tx.objectStore(STORE_NAME)

    await new Promise<void>((resolve, reject) => {
      const request = store.put({ id, data: arrayBuffer, timestamp })
      request.onsuccess = () => resolve()
      request.onerror = () => reject(request.error)
    })

    const entry: PhotoEntry = {
      id,
      blob,
      url: URL.createObjectURL(blob),
      timestamp,
    }

    photos.value.unshift(entry)
    filmCount.value = Math.max(0, 27 - photos.value.length)

    return entry
  }

  async function deletePhoto(id: string) {
    const db = await openDB()
    const tx = db.transaction(STORE_NAME, 'readwrite')
    const store = tx.objectStore(STORE_NAME)

    await new Promise<void>((resolve, reject) => {
      const request = store.delete(id)
      request.onsuccess = () => resolve()
      request.onerror = () => reject(request.error)
    })

    const idx = photos.value.findIndex((p) => p.id === id)
    if (idx !== -1) {
      URL.revokeObjectURL(photos.value[idx].url)
      photos.value.splice(idx, 1)
    }
    filmCount.value = Math.max(0, 27 - photos.value.length)
  }

  async function clearAll() {
    const db = await openDB()
    const tx = db.transaction(STORE_NAME, 'readwrite')
    const store = tx.objectStore(STORE_NAME)

    await new Promise<void>((resolve, reject) => {
      const request = store.clear()
      request.onsuccess = () => resolve()
      request.onerror = () => reject(request.error)
    })

    photos.value.forEach((p) => URL.revokeObjectURL(p.url))
    photos.value = []
    filmCount.value = 27
  }

  function downloadPhoto(photo: PhotoEntry) {
    const a = document.createElement('a')
    a.href = photo.url
    a.download = `film_${new Date(photo.timestamp).toISOString().slice(0, 10)}_${photo.id.slice(-6)}.jpg`
    a.click()
  }

  return {
    photos,
    filmCount,
    loadPhotos,
    addPhoto,
    deletePhoto,
    clearAll,
    downloadPhoto,
  }
}
