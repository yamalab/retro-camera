<script setup lang="ts">
import { ref } from 'vue'

const isFlashing = ref(false)

function flash() {
  isFlashing.value = true
  setTimeout(() => {
    isFlashing.value = false
  }, 150)
}

defineExpose({ flash })
</script>

<template>
  <div v-if="isFlashing" class="flash-overlay" />
</template>

<style scoped>
.flash-overlay {
  position: fixed;
  inset: 0;
  background: white;
  z-index: 1000;
  animation: flash-fade 150ms ease-out forwards;
  pointer-events: none;
}

@keyframes flash-fade {
  0% {
    opacity: 1;
  }
  100% {
    opacity: 0;
  }
}
</style>
