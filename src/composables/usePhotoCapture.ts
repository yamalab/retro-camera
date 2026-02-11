import { ref } from 'vue'
import { applyFilmEffect } from '@/utils/filters'

export function usePhotoCapture() {
  const isProcessing = ref(false)

  /** videoフレームをキャプチャし、フィルムエフェクトを適用してBlobを返す */
  async function capturePhoto(video: HTMLVideoElement): Promise<Blob | null> {
    if (isProcessing.value) return null
    isProcessing.value = true

    try {
      const canvas = document.createElement('canvas')
      canvas.width = video.videoWidth
      canvas.height = video.videoHeight

      const ctx = canvas.getContext('2d')!

      // videoフレームをcanvasに描画
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height)

      // フィルムエフェクトパイプラインを適用
      applyFilmEffect(canvas)

      // canvasをBlobに変換
      return await new Promise<Blob | null>((resolve) => {
        canvas.toBlob(
          (blob) => resolve(blob),
          'image/jpeg',
          0.92
        )
      })
    } finally {
      isProcessing.value = false
    }
  }

  return {
    isProcessing,
    capturePhoto,
  }
}
