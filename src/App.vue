<script setup lang="ts">
import { ref, onMounted } from 'vue'
import CameraBody from './components/CameraBody.vue'
import Gallery from './components/Gallery.vue'
import { useGallery } from './composables/useGallery'

type Mode = 'camera' | 'gallery'

const mode = ref<Mode>('camera')
const { photos, filmCount, loadPhotos, addPhoto, deletePhoto, clearAll, downloadPhoto } = useGallery()

onMounted(() => {
  loadPhotos()
})

async function handlePhotoCaptured(blob: Blob) {
  await addPhoto(blob)
}

function openGallery() {
  mode.value = 'gallery'
}

function closeGallery() {
  mode.value = 'camera'
}

async function handleClearAll() {
  if (confirm('フィルムを交換しますか？\n（撮影済みの写真はすべて削除されます）')) {
    await clearAll()
    mode.value = 'camera'
  }
}
</script>

<template>
  <div class="app">
    <template v-if="mode === 'camera'">
      <div class="camera-mode">
        <CameraBody
          :film-count="filmCount"
          @photo-captured="handlePhotoCaptured"
          @open-gallery="openGallery"
        />
      </div>
    </template>

    <template v-else>
      <Gallery
        :photos="photos"
        @close="closeGallery"
        @download="downloadPhoto"
        @delete="deletePhoto"
        @clear-all="handleClearAll"
      />
    </template>
  </div>
</template>

<style scoped>
.app {
  min-height: 100vh;
  min-height: 100dvh;
}

.camera-mode {
  min-height: 100vh;
  min-height: 100dvh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
  background: #1a1a1a;
}
</style>
