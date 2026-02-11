<script setup lang="ts">
import { ref } from 'vue'

const rotation = ref(0)

function advance() {
  rotation.value += 120
}

defineExpose({ advance })
</script>

<template>
  <div class="film-advance">
    <div
      class="dial"
      :style="{ transform: `rotate(${rotation}deg)` }"
    >
      <div class="dial-grip" v-for="i in 8" :key="i" :style="{ transform: `rotate(${i * 45}deg)` }" />
    </div>
  </div>
</template>

<style scoped>
.film-advance {
  display: flex;
  align-items: center;
  justify-content: center;
}

.dial {
  width: 44px;
  height: 44px;
  border-radius: 50%;
  background: linear-gradient(135deg, #666, #333);
  border: 2px solid #555;
  position: relative;
  transition: transform 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
  box-shadow:
    0 2px 4px rgba(0, 0, 0, 0.5),
    inset 0 1px 1px rgba(255, 255, 255, 0.15);
}

.dial-grip {
  position: absolute;
  top: 50%;
  left: 50%;
  width: 2px;
  height: 18px;
  background: #888;
  transform-origin: center 0;
  border-radius: 1px;
  margin-left: -1px;
}
</style>
