<script setup lang="ts">
defineProps<{
  hoverable?: boolean
  padding?: string
}>()
</script>

<template>
  <div
    class="glass-card rounded-2xl border border-white/40 bg-white/60 backdrop-blur-xl shadow-lg shadow-black/5 transition-all duration-300"
    :class="[
      hoverable ? 'hover:shadow-xl hover:shadow-black/10 hover:-translate-y-0.5' : '',
      padding || 'p-5',
    ]"
  >
    <slot />
  </div>
</template>

<style scoped>
.glass-card {
  background: linear-gradient(
    135deg,
    rgba(255, 255, 255, 0.7) 0%,
    rgba(255, 255, 255, 0.5) 100%
  );
  box-shadow:
    0 8px 32px rgba(31, 38, 135, 0.07),
    inset 0 1px 0 rgba(255, 255, 255, 0.8);
}
</style>
