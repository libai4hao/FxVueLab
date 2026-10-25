<script setup lang="ts">
import { computed } from 'vue'
import { Trophy, TrendingUp, TrendingDown, BarChart3, Target, Clock, Calendar, XCircle, Sparkles } from 'lucide-vue-next'
import type { IFxSimRecord } from '@/data/fx'
import { formatCurrency, formatPercent, formatDateTimeISO } from '@/utils/index'

const props = defineProps<{
  record: IFxSimRecord | null
  isTimelineEnd?: boolean
}>()

const emit = defineEmits<{ close: []; newSim: [] }>()

function reasonText(reason: string): string {
  const map: Record<string, string> = {
    manual: '主动结束',
    margin_call: '爆仓强平',
    timeline_end: '时间线走完',
    reach_end: '到达终点',
  }
  return map[reason] || reason
}

function reasonBadgeVariant(reason: string): string {
  if (reason === 'margin_call') return 'danger'
  if (reason === 'timeline_end') return 'warning'
  return 'info'
}

const wallClockStr = computed(() => {
  if (!props.record?.startRealTime || !props.record?.endRealTime) return ''

  const start = new Date(props.record.startRealTime)
  const end = new Date(props.record.endRealTime)

  // 日期非法 / 结束早于开始，直接返回空
  if (isNaN(start.getTime()) || isNaN(end.getTime()) || end < start) return ''

  const diffMs = end.getTime() - start.getTime()
  const totalSeconds = Math.floor(diffMs / 1000)

  const hours = Math.floor(totalSeconds / 3600)
  const mins = Math.floor((totalSeconds % 3600) / 60)
  const seconds = totalSeconds % 60

  const startTime = formatDateTimeISO(start)
  const endTime = formatDateTimeISO(end).split(' ')[1]

  // 补零工具
  const pad = (n: number) => String(n).padStart(2, '0')

  return `${startTime} → ${endTime}（共${pad(hours)}小时${pad(mins)}分钟${pad(seconds)}秒）`
})


const isWin = computed(() => props.record && props.record.totalReturn >= 0)
</script>

<template>
  <div class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm" @click.self="emit('close')">
    <div v-if="record" class="w-full max-w-md bg-white rounded-2xl shadow-2xl overflow-hidden animate-in">
      <!-- 头部 -->
      <div
        class="px-5 py-5 text-white text-center relative overflow-hidden"
        :class="isWin ? 'bg-gradient-to-br from-emerald-500 to-teal-600' : 'bg-gradient-to-br from-rose-500 to-orange-500'"
      >
        <div class="absolute inset-0 opacity-20">
          <Sparkles class="absolute top-2 left-4 w-6 h-6" />
          <Sparkles class="absolute top-8 right-6 w-4 h-4" />
          <Sparkles class="absolute bottom-2 left-1/3 w-5 h-5" />
        </div>
        <div class="relative">
          <Trophy class="w-12 h-12 mx-auto mb-2" :class="isWin ? 'text-yellow-200' : 'text-white/80'" />
          <h2 class="text-xl font-bold">模拟结算报告</h2>
          <p v-if="isTimelineEnd" class="text-sm opacity-90 mt-1">虚拟时间线已经结束，回到现实</p>
        </div>
        <button
          class="absolute top-3 right-3 p-1.5 rounded-full hover:bg-white/20 transition-colors"
          @click="emit('close')"
        >
          <XCircle class="w-5 h-5" />
        </button>
      </div>

      <div class="p-5 space-y-4">
        <!-- 核心收益率 -->
        <div class="text-center py-3">
          <div class="text-5xl font-black tabular-nums tracking-tight" :class="isWin ? 'text-emerald-600' : 'text-rose-500'">
            {{ formatPercent(record.totalReturn) }}
          </div>
          <div
            class="text-base font-semibold mt-1 tabular-nums"
            :class="isWin ? 'text-emerald-600' : 'text-rose-500'"
          >
            {{ record.totalPnL >= 0 ? '+' : '' }}{{ formatCurrency(record.totalPnL) }}
          </div>
        </div>

        <!-- 时间线信息 -->
        <div class="flex items-center justify-center gap-2 text-sm">
          <Calendar class="w-4 h-4 text-slate-400" />
          <span class="text-slate-600">{{ record.timeline }}</span>
          <span
            class="px-2 py-0.5 rounded-full text-xs font-medium"
            :class="{
              'bg-rose-100 text-rose-600': record.endReason === 'margin_call',
              'bg-amber-100 text-amber-600': record.endReason === 'timeline_end',
              'bg-sky-100 text-sky-600': record.endReason === 'reach_end',
              'bg-slate-100 text-slate-600': record.endReason === 'manual',
            }"
          >
            {{ reasonText(record.endReason) }}
          </span>
        </div>

        <!-- 详细数据 -->
        <div class="grid grid-cols-2 gap-3">
          <div class="p-3 rounded-xl bg-slate-50 text-center">
            <div class="text-xs text-slate-500 mb-1 flex items-center justify-center gap-1">
              <BarChart3 class="w-3.5 h-3.5" />
              交易笔数
            </div>
            <div class="text-lg font-bold text-slate-700 tabular-nums">{{ record.tradeCount }}</div>
          </div>
          <div class="p-3 rounded-xl bg-slate-50 text-center">
            <div class="text-xs text-slate-500 mb-1 flex items-center justify-center gap-1">
              <Target class="w-3.5 h-3.5" />
              胜率
            </div>
            <div class="text-lg font-bold text-slate-700 tabular-nums">{{ record.winRate.toFixed(0) }}%</div>
          </div>
          <div class="p-3 rounded-xl bg-slate-50 text-center col-span-2">
            <div class="text-xs text-slate-500 mb-1 flex items-center justify-center gap-1">
              <TrendingDown class="w-3.5 h-3.5 text-rose-500" />
              最大回撤
            </div>
            <div class="text-lg font-bold text-rose-500 tabular-nums">-{{ record.maxDrawdown.toFixed(2) }}%</div>
          </div>
        </div>

        <!-- 模拟时间 -->
        <div class="p-3 rounded-xl bg-violet-50/70 text-center">
          <div class="text-xs text-slate-500 mb-1 flex items-center justify-center gap-1">
            <Clock class="w-3.5 h-3.5" />
            模拟时间
          </div>
          <div class="text-sm font-medium text-slate-700">
            {{ formatDateTimeISO(record.startSimTime) }} → {{ formatDateTimeISO(record.endSimTime) }}
          </div>
        </div>

        <!-- 真实耗时（墙钟时间） -->
        <div class="pt-3 border-t border-slate-200/60">
          <div class="text-xs text-slate-400 text-center mb-1">真实耗时</div>
          <div class="text-sm text-slate-600 text-center font-mono">{{ wallClockStr }}</div>
        </div>

        <!-- 按钮 -->
        <div class="flex gap-3 pt-1">
          <button
            class="flex-1 py-3 rounded-xl font-semibold text-sm bg-slate-100 hover:bg-slate-200 text-slate-700 transition-all"
            @click="emit('close')"
          >
            关闭
          </button>
          <button
            class="flex-1 py-3 rounded-xl font-semibold text-sm bg-gradient-to-r from-violet-500 to-indigo-600 text-white hover:from-violet-600 hover:to-indigo-700 shadow-lg shadow-violet-500/30 transition-all"
            @click="emit('newSim')"
          >
            再来一局
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.animate-in {
  animation: modalIn 0.3s cubic-bezier(0.16, 1, 0.3, 1);
}
@keyframes modalIn {
  from {
    opacity: 0;
    transform: scale(0.9) translateY(20px);
  }
  to {
    opacity: 1;
    transform: scale(1) translateY(0);
  }
}
</style>
