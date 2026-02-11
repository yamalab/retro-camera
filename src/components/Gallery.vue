<script setup lang="ts">
import type { PhotoEntry } from '@/composables/useGallery'

const props = defineProps<{
  photos: PhotoEntry[]
}>()

const emit = defineEmits<{
  close: []
  download: [photo: PhotoEntry]
  delete: [id: string]
  clearAll: []
}>()
</script>

<template>
  <div class="gallery">
    <header class="gallery-header">
      <button class="back-btn" @click="emit('close')">
        ← カメラ
      </button>
      <h2>写真 ({{ photos.length }})</h2>
      <button
        v-if="photos.length > 0"
        class="clear-btn"
        @click="emit('clearAll')"
      >
        フィルム交換
      </button>
    </header>

    <div v-if="photos.length === 0" class="gallery-empty">
      <p>まだ写真がありません</p>
      <p class="hint">カメラで撮影してみましょう</p>
    </div>

    <div v-else class="gallery-grid">
      <div
        v-for="photo in photos"
        :key="photo.id"
        class="gallery-item"
      >
        <img :src="photo.url" :alt="'Photo ' + photo.id" />
        <div class="gallery-item-actions">
          <button @click="emit('download', photo)" class="action-btn save-btn">
            保存
          </button>
          <button @click="emit('delete', photo.id)" class="action-btn delete-btn">
            削除
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.gallery {
  width: 100%;
  min-height: 100vh;
  min-height: 100dvh;
  background: #111;
  color: white;
  padding-bottom: 24px;
}

.gallery-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px;
  border-bottom: 1px solid #333;
  position: sticky;
  top: 0;
  background: #111;
  z-index: 10;
}

.gallery-header h2 {
  font-family: 'Share Tech Mono', monospace;
  font-size: 16px;
  font-weight: normal;
}

.back-btn,
.clear-btn {
  background: none;
  border: 1px solid #555;
  color: white;
  padding: 6px 12px;
  border-radius: 4px;
  font-size: 12px;
  cursor: pointer;
  font-family: inherit;
}

.clear-btn {
  border-color: #884400;
  color: #ff8c00;
}

.gallery-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding-top: 120px;
  color: #666;
}

.gallery-empty .hint {
  font-size: 13px;
  margin-top: 8px;
  color: #444;
}

.gallery-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 16px;
  padding: 16px;
  max-width: 600px;
  margin: 0 auto;
}

.gallery-item {
  position: relative;
  border-radius: 4px;
  overflow: hidden;
  background: #222;
}

.gallery-item img {
  width: 100%;
  display: block;
}

.gallery-item-actions {
  display: flex;
  gap: 8px;
  padding: 8px;
  justify-content: flex-end;
}

.action-btn {
  padding: 6px 14px;
  border: none;
  border-radius: 4px;
  font-size: 12px;
  cursor: pointer;
  font-family: inherit;
}

.save-btn {
  background: #2d5016;
  color: white;
}

.delete-btn {
  background: #441111;
  color: #cc6666;
}
</style>
