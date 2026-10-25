<script setup lang="ts">
import { computed } from 'vue'
import { cn } from '@/utils/index'

const props = defineProps<{
  variant?: 'default' | 'success' | 'warning' | 'danger' | 'info' | 'purple'
  size?: 'sm' | 'md'
}>()

const variantClass = computed(() => {
  switch (props.variant) {
    case 'success':
      return 'bg-emerald-100/80 text-emerald-700 border-emerald-200/60'
    case 'warning':
      return 'bg-amber-100/80 text-amber-700 border-amber-200/60'
    case 'danger':
      return 'bg-rose-100/80 text-rose-700 border-rose-200/60'
    case 'info':
      return 'bg-sky-100/80 text-sky-700 border-sky-200/60'
    case 'purple':
      return 'bg-violet-100/80 text-violet-700 border-violet-200/60'
    default:
      return 'bg-slate-100/80 text-slate-700 border-slate-200/60'
  }
})

const sizeClass = computed(() => (props.size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-2.5 py-1 text-xs'))
</script>

<template>
  <span
    :class="cn(
      'inline-flex items-center rounded-full border font-medium backdrop-blur-sm',
      variantClass,
      sizeClass,
    )"
  >
    <slot />
  </span>
</template>
