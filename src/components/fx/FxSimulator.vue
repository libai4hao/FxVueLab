<script setup lang="ts">
import { ref, onUnmounted, watch } from 'vue'
import { useFxStore } from '@/stores/fx'
import FxTimeControl from './FxTimeControl.vue'
import FxTradingCard from './FxTradingCard.vue'
import FxNewsCard from './FxNewsCard.vue'
import FxLoanDialog from './FxLoanDialog.vue'
import FxSettlementDialog from './FxSettlementDialog.vue'
import FxAllInDialog from './FxAllInDialog.vue'
import { Sparkles, Music } from 'lucide-vue-next'
import type { IFxSimRecord } from '@/data/fx'

const fx = useFxStore()

const showLoanDialog = ref(false)
const showSettlementDialog = ref(false)
const settlementRecord = ref<IFxSimRecord | null>(null)
const showAllInDialog = ref(false)
const allInDirection = ref<'buy' | 'sell'>('buy')
const allInPair = ref('EUR/USD')

// 氛围提示
const showVibeTip = ref(false)
const vibeTipText = ref('')

// 监听时间线切换的氛围提示
watch(
  () => fx.vibeTip,
  (tip) => {
    if (tip) {
      vibeTipText.value = tip
      showVibeTip.value = true
      setTimeout(() => {
        showVibeTip.value = false
        fx.clearVibeTip()
      }, 3000)
    }
  },
)

// 监听爆仓自动结算
watch(
  () => fx.autoSettlement,
  (rec) => {
    if (rec) {
      settlementRecord.value = rec
      showSettlementDialog.value = true
      fx.clearAutoSettlement()
    }
  },
)

function handleSimEnd(record: IFxSimRecord) {
  settlementRecord.value = record
  showSettlementDialog.value = true
}

function handleConfirmAllIn(payload: { direction: 'buy' | 'sell'; pair: string }) {
  allInDirection.value = payload.direction
  allInPair.value = payload.pair
  showAllInDialog.value = true
}

function handleNewSim() {
  showSettlementDialog.value = false
  fx.resetSim()
}

onUnmounted(() => {
  fx.stopLoop()
  // 离开 FX 页时关掉背景音乐，避免切走标签后还在响
  fx.stopMusic()
})
</script>

<template>
  <div class="space-y-4">
    <!-- 时间控制 -->
    <FxTimeControl @open-loan="showLoanDialog = true" @end="handleSimEnd" />

    <!-- 主体两栏 -->
    <div class="grid grid-cols-1 xl:grid-cols-3 gap-4">
      <!-- 交易卡 -->
      <div class="xl:col-span-2">
        <FxTradingCard @confirm-all-in="handleConfirmAllIn" @new-sim="handleNewSim" />
      </div>

      <!-- 快讯 + 风险提示 -->
      <div>
        <FxNewsCard />
      </div>
    </div>

    <!-- 氛围提示卡片 -->
    <Transition name="vibe">
      <div
        v-if="showVibeTip"
        class="fixed top-20 left-1/2 -translate-x-1/2 z-40 px-5 py-3 rounded-2xl bg-gradient-to-r from-violet-600 to-indigo-600 text-white shadow-2xl shadow-violet-500/40 flex items-center gap-3"
      >
        <div class="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center">
          <Music class="w-4 h-4" />
        </div>
        <div>
          <div class="text-sm font-semibold flex items-center gap-2">
            <Sparkles class="w-4 h-4" />
            时间线切换
          </div>
          <div class="text-xs opacity-90">{{ vibeTipText }}</div>
        </div>
      </div>
    </Transition>

    <!-- 贷款 Dialog -->
    <FxLoanDialog v-if="showLoanDialog" @close="showLoanDialog = false" />

    <!-- 结算 Dialog -->
    <FxSettlementDialog
      v-if="showSettlementDialog && settlementRecord"
      :record="settlementRecord"
      :is-timeline-end="settlementRecord?.endReason === 'timeline_end'"
      @close="showSettlementDialog = false"
      @new-sim="handleNewSim"
    />

    <!-- 梭哈 Dialog -->
    <FxAllInDialog
      :visible="showAllInDialog"
      :direction="allInDirection"
      :pair="allInPair"
      @close="showAllInDialog = false"
    />
  </div>
</template>

<style scoped>
.vibe-enter-active,
.vibe-leave-active {
  transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);
}
.vibe-enter-from,
.vibe-leave-to {
  opacity: 0;
  transform: translate(-50%, -20px);
}
</style>
