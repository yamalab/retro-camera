<script setup lang="ts">
defineProps<{
  disabled: boolean
}>()

const emit = defineEmits<{
  shoot: []
}>()
</script>

<template>
  <button
    class="shutter-button"
    :class="{ disabled }"
    :disabled="disabled"
    @click="emit('shoot')"
  >
    <div class="shutter-inner" />
  </button>
</template>

<style scoped>
.shutter-button {
  width: 56px;
  height: 56px;
  border-radius: 50%;
  border: 3px solid #ddd;
  background: linear-gradient(135deg, #e0e0e0, #aaa);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow:
    0 2px 6px rgba(0, 0, 0, 0.4),
    inset 0 1px 2px rgba(255, 255, 255, 0.4);
  transition: transform 0.1s;
  -webkit-tap-highlight-color: transparent;
}

.shutter-button:active:not(.disabled) {
  transform: scale(0.92);
}

.shutter-button.disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.shutter-inner {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: linear-gradient(135deg, #c0c0c0, #888);
  border: 2px solid #999;
}
</style>
