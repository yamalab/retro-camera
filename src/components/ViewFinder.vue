<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useCamera } from '@/composables/useCamera'

const { videoRef, isReady, error, startCamera } = useCamera()
const viewfinderEl = ref<HTMLElement | null>(null)

const emit = defineEmits<{
  shoot: [video: HTMLVideoElement]
}>()

onMounted(() => {
  startCamera()
})

function handleTap() {
  if (isReady.value && videoRef.value) {
    emit('shoot', videoRef.value)
  }
}

defineExpose({ videoRef, isReady })
</script>

<template>
  <div
    ref="viewfinderEl"
    class="viewfinder"
    @click="handleTap"
  >
    <video
      ref="videoRef"
      class="viewfinder-video"
      autoplay
      playsinline
      muted
    />
    <div v-if="error" class="viewfinder-error">
      <p>{{ error }}</p>
      <button @click.stop="startCamera">リトライ</button>
    </div>
    <div v-if="!isReady && !error" class="viewfinder-loading">
      <span>カメラ起動中...</span>
    </div>
    <!-- ファインダー枠線 -->
    <div class="viewfinder-frame">
      <div class="frame-corner tl" />
      <div class="frame-corner tr" />
      <div class="frame-corner bl" />
      <div class="frame-corner br" />
    </div>
  </div>
</template>

<style scoped>
.viewfinder {
  width: 100%;
  aspect-ratio: 4 / 3;
  background: #000;
  border-radius: 4px;
  overflow: hidden;
  position: relative;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
  border: 3px solid #1a1a1a;
  box-shadow: inset 0 0 10px rgba(0, 0, 0, 0.8);
}

.viewfinder-video {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.viewfinder-error,
.viewfinder-loading {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: rgba(255, 255, 255, 0.7);
  font-size: 14px;
  gap: 12px;
}

.viewfinder-error button {
  padding: 6px 16px;
  background: #2d5016;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
}

.viewfinder-frame {
  position: absolute;
  inset: 12px;
  pointer-events: none;
}

.frame-corner {
  position: absolute;
  width: 16px;
  height: 16px;
  border-color: rgba(255, 255, 255, 0.25);
  border-style: solid;
  border-width: 0;
}

.frame-corner.tl {
  top: 0;
  left: 0;
  border-top-width: 1px;
  border-left-width: 1px;
}
.frame-corner.tr {
  top: 0;
  right: 0;
  border-top-width: 1px;
  border-right-width: 1px;
}
.frame-corner.bl {
  bottom: 0;
  left: 0;
  border-bottom-width: 1px;
  border-left-width: 1px;
}
.frame-corner.br {
  bottom: 0;
  right: 0;
  border-bottom-width: 1px;
  border-right-width: 1px;
}
</style>
