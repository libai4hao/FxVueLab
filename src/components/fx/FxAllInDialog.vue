<script setup lang="ts">
import { computed } from 'vue'
import { Zap, X, TrendingUp, TrendingDown } from 'lucide-vue-next'
import { useFxStore } from '@/stores/fx'
import { formatCurrency } from '@/utils/index'

const props = defineProps<{
  direction: 'buy' | 'sell'
  pair: string
  visible: boolean
}>()

const fx = useFxStore()

const isBuy = computed(() => props.direction === 'buy')

const detailText = computed(() => {
  if (isBuy.value) {
    return `用全部可用余额 $${fx.balance.toLocaleString()} 买入 ${props.pair}`
  }
  return `平掉全部 ${fx.positions.length} 笔持仓`
})

function confirm() {
  if (isBuy.value) {
    fx.allInBuy(props.pair)
  } else {
    fx.allInSell()
  }
  emit('close')
}

const emit = defineEmits<{ close: [] }>()
</script>

<template>
  <div v-if="visible" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm" @click.self="emit('close')">
    <div class="w-full max-w-sm bg-white rounded-2xl shadow-2xl overflow-hidden animate-in">
      <!-- 头部 -->
      <div
        class="px-5 py-4 text-white flex items-center justify-between"
        :class="isBuy ? 'bg-gradient-to-r from-emerald-500 to-teal-600' : 'bg-gradient-to-r from-rose-500 to-orange-500'"
      >
        <div class="flex items-center gap-2">
          <Zap class="w-5 h-5" />
          <h2 class="text-base font-bold">{{ isBuy ? '全仓买入' : '全部平仓' }}</h2>
        </div>
        <button class="p-1 rounded-lg hover:bg-white/20 transition-colors" @click="emit('close')">
          <X class="w-5 h-5" />
        </button>
      </div>

      <div class="p-5 space-y-4">
        <!-- 详情 -->
        <div class="p-4 rounded-xl bg-slate-50/80 text-center space-y-2">
          <div
            class="w-14 h-14 mx-auto rounded-2xl flex items-center justify-center"
            :class="isBuy ? 'bg-emerald-100 text-emerald-600' : 'bg-rose-100 text-rose-500'"
          >
            <component :is="isBuy ? TrendingUp : TrendingDown" class="w-7 h-7" />
          </div>
          <div class="font-semibold text-slate-800">{{ pair }}</div>
          <div class="text-sm text-slate-600">{{ detailText }}</div>
        </div>

        <p class="text-xs text-slate-500 text-center">
          确认后将立即执行，请注意风险。
        </p>

        <!-- 按钮 -->
        <div class="flex gap-3">
          <button
            class="flex-1 py-2.5 rounded-xl font-medium text-sm bg-slate-100 hover:bg-slate-200 text-slate-700 transition-all"
            @click="emit('close')"
          >
            取消
          </button>
          <button
            class="flex-1 py-2.5 rounded-xl font-bold text-sm text-white shadow-lg transition-all"
            :class="isBuy
              ? 'bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 shadow-emerald-500/30'
              : 'bg-gradient-to-r from-rose-500 to-orange-500 hover:from-rose-600 hover:to-orange-600 shadow-rose-500/30'"
            @click="confirm"
          >
            确认{{ isBuy ? '买入' : '平仓' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.animate-in {
  animation: modalIn 0.2s ease-out;
}
@keyframes modalIn {
  from {
    opacity: 0;
    transform: scale(0.95);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
}
</style>
