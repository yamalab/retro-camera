<script setup lang="ts">
defineProps<{
  count: number
}>()
</script>

<template>
  <div class="film-counter">
    <div class="counter-window">
      <span class="counter-value">{{ count }}</span>
    </div>
    <div class="counter-label">FILM</div>
  </div>
</template>

<style scoped>
.film-counter {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
}

.counter-window {
  width: 36px;
  height: 24px;
  background: #1a1a1a;
  border: 2px solid #444;
  border-radius: 3px;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: inset 0 1px 3px rgba(0, 0, 0, 0.8);
}

.counter-value {
  font-family: 'Share Tech Mono', monospace;
  font-size: 14px;
  color: #ff8c00;
  text-shadow: 0 0 4px rgba(255, 140, 0, 0.6);
}

.counter-label {
  font-family: 'Share Tech Mono', monospace;
  font-size: 8px;
  color: rgba(255, 255, 255, 0.5);
  letter-spacing: 2px;
}
</style>
