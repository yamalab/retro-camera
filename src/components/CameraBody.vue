<script setup lang="ts">
import { ref } from 'vue'
import ViewFinder from './ViewFinder.vue'
import FilmCounter from './FilmCounter.vue'
import ShutterButton from './ShutterButton.vue'
import FlashAnimation from './FlashAnimation.vue'
import FilmAdvance from './FilmAdvance.vue'
import { usePhotoCapture } from '@/composables/usePhotoCapture'

const props = defineProps<{
  filmCount: number
}>()

const emit = defineEmits<{
  photoCaptured: [blob: Blob]
  openGallery: []
}>()

const { isProcessing, capturePhoto } = usePhotoCapture()
const flashRef = ref<InstanceType<typeof FlashAnimation> | null>(null)
const filmAdvanceRef = ref<InstanceType<typeof FilmAdvance> | null>(null)
const viewFinderRef = ref<InstanceType<typeof ViewFinder> | null>(null)

// シャッター音をプリロード
let shutterAudio: HTMLAudioElement | null = null
try {
  shutterAudio = new Audio('/sounds/shutter.wav')
  shutterAudio.volume = 0.5
} catch {
  // 音声ファイルなしでも動作する
}

async function handleShoot(video: HTMLVideoElement) {
  if (isProcessing.value || props.filmCount <= 0) return

  // フラッシュ
  flashRef.value?.flash()

  // シャッター音
  if (shutterAudio) {
    shutterAudio.currentTime = 0
    shutterAudio.play().catch(() => {})
  }

  // バイブレーション
  if (navigator.vibrate) {
    navigator.vibrate(50)
  }

  // 写真キャプチャ & エフェクト適用
  const blob = await capturePhoto(video)

  if (blob) {
    // 巻き上げアニメーション
    filmAdvanceRef.value?.advance()
    emit('photoCaptured', blob)
  }
}
</script>

<template>
  <div class="camera-body">
    <!-- 上部: フラッシュ窓 + ロゴ + 巻き上げダイヤル -->
    <div class="camera-top">
      <div class="flash-window">
        <div class="flash-lens" />
      </div>
      <div class="brand-logo">
        <span class="brand-main">Film Camera</span>
        <span class="brand-sub">disposable</span>
      </div>
      <FilmAdvance ref="filmAdvanceRef" />
    </div>

    <!-- 中央: ファインダー -->
    <div class="camera-center">
      <ViewFinder ref="viewFinderRef" @shoot="handleShoot" />
    </div>

    <!-- 下部: シャッターボタン + フィルムカウンター + ギャラリー -->
    <div class="camera-bottom">
      <FilmCounter :count="filmCount" />
      <ShutterButton
        :disabled="isProcessing || filmCount <= 0"
        @shoot="() => {
          const v = viewFinderRef?.videoRef
          if (v) handleShoot(v)
        }"
      />
      <button class="gallery-btn" @click="emit('openGallery')">
        <div class="gallery-icon" />
        <span>写真</span>
      </button>
    </div>

    <!-- フィルム使い切り表示 -->
    <div v-if="filmCount <= 0" class="film-exhausted">
      <p>フィルムを使い切りました</p>
      <p class="hint">「写真」→「フィルム交換」でリセット</p>
    </div>

    <FlashAnimation ref="flashRef" />
  </div>
</template>

<style scoped>
.camera-body {
  max-width: 400px;
  width: 100%;
  margin: 0 auto;
  background: linear-gradient(170deg, #3a6b1e 0%, #2d5016 30%, #234010 100%);
  border-radius: 16px;
  padding: 16px;
  box-shadow:
    0 4px 20px rgba(0, 0, 0, 0.5),
    inset 0 1px 0 rgba(255, 255, 255, 0.1),
    inset 0 -1px 0 rgba(0, 0, 0, 0.2);
  position: relative;
  overflow: hidden;
}

/* プラスチック感のテクスチャ */
.camera-body::before {
  content: '';
  position: absolute;
  inset: 0;
  background: repeating-linear-gradient(
    0deg,
    transparent,
    transparent 2px,
    rgba(255, 255, 255, 0.02) 2px,
    rgba(255, 255, 255, 0.02) 4px
  );
  pointer-events: none;
  border-radius: 16px;
}

.camera-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 4px 4px 12px;
}

.flash-window {
  width: 32px;
  height: 32px;
  background: #1a1a1a;
  border-radius: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px solid #333;
}

.flash-lens {
  width: 18px;
  height: 18px;
  border-radius: 50%;
  background: radial-gradient(circle at 40% 40%, #fff8e0, #ccc, #888);
  border: 1px solid #666;
}

.brand-logo {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1px;
}

.brand-main {
  font-family: 'Fredoka One', cursive;
  font-size: 18px;
  color: #fff;
  text-shadow: 1px 1px 2px rgba(0, 0, 0, 0.5);
  letter-spacing: 1px;
}

.brand-sub {
  font-family: 'Share Tech Mono', monospace;
  font-size: 9px;
  color: rgba(255, 255, 255, 0.5);
  letter-spacing: 3px;
  text-transform: uppercase;
}

.camera-center {
  padding: 0 4px;
}

.camera-bottom {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 14px 8px 4px;
}

.gallery-btn {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 3px;
  background: none;
  border: none;
  color: rgba(255, 255, 255, 0.6);
  cursor: pointer;
  font-family: 'Share Tech Mono', monospace;
  font-size: 9px;
  -webkit-tap-highlight-color: transparent;
}

.gallery-icon {
  width: 28px;
  height: 22px;
  border: 2px solid rgba(255, 255, 255, 0.5);
  border-radius: 3px;
  position: relative;
  background: linear-gradient(135deg, #444, #222);
}

.gallery-icon::after {
  content: '';
  position: absolute;
  bottom: 3px;
  left: 3px;
  right: 3px;
  height: 8px;
  background: linear-gradient(135deg, #5a8a3a, #3a6a1a);
  border-radius: 1px;
}

.film-exhausted {
  text-align: center;
  padding: 8px;
  color: rgba(255, 255, 255, 0.7);
  font-size: 13px;
}

.film-exhausted .hint {
  font-size: 11px;
  color: rgba(255, 255, 255, 0.4);
  margin-top: 4px;
}
</style>
