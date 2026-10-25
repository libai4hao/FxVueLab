<script setup lang="ts">
import { ref, computed } from 'vue'
import { X, DollarSign, Banknote, Percent } from 'lucide-vue-next'
import { useFxStore } from '@/stores/fx'
import { formatCurrency } from '@/utils/index'

const fx = useFxStore()
const customAmount = ref(5000)
const quickAmounts = [1000, 5000, 10000, 25000, 50000]

const principal = computed(() => customAmount.value)
const totalDue = computed(() => principal.value * 1.08)

function borrow(amount: number) {
  const ok = fx.takeLoan(amount)
  if (ok) {
    emit('close')
  }
}

function borrowCustom() {
  if (customAmount.value > 0) {
    borrow(customAmount.value)
  }
}

const emit = defineEmits<{ close: [] }>()
</script>

<template>
  <div class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm" @click.self="emit('close')">
    <div class="w-full max-w-md bg-white rounded-2xl shadow-2xl overflow-hidden animate-in">
      <!-- 头部 -->
      <div class="px-5 py-4 bg-gradient-to-r from-amber-400 to-orange-500 text-white flex items-center justify-between">
        <div class="flex items-center gap-2">
          <Banknote class="w-5 h-5" />
          <h2 class="text-base font-bold">虚拟银行贷款</h2>
        </div>
        <button class="p-1 rounded-lg hover:bg-white/20 transition-colors" @click="emit('close')">
          <X class="w-5 h-5" />
        </button>
      </div>

      <div class="p-5 space-y-4">
        <p class="text-sm text-slate-600">
          向虚拟银行申请贷款，资金即时到账。固定年利率 <span class="font-semibold text-amber-600">8%</span>，模拟结束时统一结算。
        </p>

        <!-- 快捷金额 -->
        <div>
          <div class="text-xs text-slate-500 mb-2">快捷金额</div>
          <div class="grid grid-cols-5 gap-2">
            <button
              v-for="amt in quickAmounts"
              :key="amt"
              class="py-2 rounded-lg text-sm font-medium bg-slate-100 hover:bg-amber-100 hover:text-amber-700 text-slate-700 transition-all"
              @click="borrow(amt)"
            >
              ${{ amt >= 1000 ? (amt / 1000) + 'K' : amt }}
            </button>
          </div>
        </div>

        <!-- 自定义金额 -->
        <div>
          <div class="text-xs text-slate-500 mb-2">自定义金额</div>
          <div class="flex gap-2">
            <div class="relative flex-1">
              <DollarSign class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                v-model.number="customAmount"
                type="number"
                min="100"
                step="100"
                class="w-full h-10 pl-9 pr-3 rounded-xl bg-slate-50 border border-slate-200 text-sm font-semibold text-slate-700 tabular-nums focus:outline-none focus:ring-2 focus:ring-amber-400/40"
              />
            </div>
            <button
              class="px-4 h-10 rounded-xl font-semibold text-sm bg-gradient-to-r from-amber-400 to-orange-500 text-white hover:from-amber-500 hover:to-orange-600 shadow-md shadow-amber-500/20 transition-all"
              @click="borrowCustom"
            >
              借款
            </button>
          </div>
        </div>

        <!-- 应还信息 -->
        <div class="p-3 rounded-xl bg-amber-50/80 border border-amber-200/50 space-y-2">
          <div class="flex justify-between text-sm">
            <span class="text-slate-600 flex items-center gap-1">
              <DollarSign class="w-4 h-4" />
              本金
            </span>
            <span class="font-semibold text-slate-800 tabular-nums">{{ formatCurrency(principal) }}</span>
          </div>
          <div class="flex justify-between text-sm">
            <span class="text-slate-600 flex items-center gap-1">
              <Percent class="w-4 h-4" />
              年利率
            </span>
            <span class="font-semibold text-amber-600">8%</span>
          </div>
          <div class="flex justify-between text-sm pt-2 border-t border-amber-200/50">
            <span class="text-slate-700 font-medium">应还总额</span>
            <span class="font-bold text-amber-700 tabular-nums">{{ formatCurrency(totalDue) }}</span>
          </div>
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
    transform: scale(0.95) translateY(10px);
  }
  to {
    opacity: 1;
    transform: scale(1) translateY(0);
  }
}
</style>
