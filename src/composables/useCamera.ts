import { ref, onUnmounted } from 'vue'

export function useCamera() {
  const videoRef = ref<HTMLVideoElement | null>(null)
  const stream = ref<MediaStream | null>(null)
  const isReady = ref(false)
  const error = ref<string | null>(null)

  async function startCamera() {
    try {
      error.value = null
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: 'environment',
          width: { ideal: 1280 },
          height: { ideal: 960 },
        },
        audio: false,
      })

      stream.value = mediaStream

      if (videoRef.value) {
        videoRef.value.srcObject = mediaStream
        await videoRef.value.play()
        isReady.value = true
      }
    } catch (e) {
      error.value = 'カメラへのアクセスが許可されませんでした'
      console.error('Camera error:', e)
    }
  }

  function stopCamera() {
    if (stream.value) {
      stream.value.getTracks().forEach((track) => track.stop())
      stream.value = null
    }
    isReady.value = false
  }

  onUnmounted(() => {
    stopCamera()
  })

  return {
    videoRef,
    stream,
    isReady,
    error,
    startCamera,
    stopCamera,
  }
}
