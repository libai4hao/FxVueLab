<script setup lang="ts">
import { computed } from 'vue'
import {
  Play,
  Pause,
  Square,
  Zap,
  Globe,
  Swords,
  Target,
  Flame,
  TrendingUp,
  SkipForward,
  Rewind,
  Calendar,
} from 'lucide-vue-next'
import GlassCard from '@/components/GlassCard.vue'
import BadgeTag from '@/components/BadgeTag.vue'
import { useFxStore } from '@/stores/fx'
import { SPEED_OPTIONS, TIME_MACHINE_PRESETS, FX_MUSIC_TRACKS } from '@/data/fx'
import { formatDateTimeCN, cn } from '@/utils/index'
import type { IFxSimRecord } from '@/data/fx'

const fx = useFxStore()

const emit = defineEmits<{
  start: []
  end: [record: IFxSimRecord]
  openLoan: []
  openMusic: []
}>()

const simTimeStr = computed(() => formatDateTimeCN(fx.simTime))

const statusLabel = computed<string>(() => {
  switch (fx.status) {
    case 'idle': return '未开始'
    case 'running': return '运行中'
    case 'paused': return '已暂停'
    case 'ended': return '已结束'
    default: return '未开始'
  }
})
// 时间线图标映射（key 必须与 data/fxtimelines.ts 里的 timeline.id 一致）
const TIMELINE_ICONS: Record<string, typeof Globe> = {
  '1': Globe,
  '2': Swords,
  '3': Target,
  '4': Flame,
  '5': TrendingUp,
};

function toggleSim() {
  if (fx.status === 'idle' || fx.status === 'ended') {
    // 上一局已结束：先重置账户与时间点位，再开新局
    if (fx.status === 'ended') fx.resetSim()
    const ok = fx.startSim()
    if (ok) {
      fx.startLoop()
      emit('start')
    }
  } else if (fx.status === 'running') {
    fx.pauseSim()
    fx.stopLoop()
  } else if (fx.status === 'paused') {
    fx.resumeSim()
    fx.startLoop()
  }
}

function endSim() {
  if (fx.status === 'idle') return
  fx.stopLoop()
  const record = fx.endSim('manual')
  if (record) {
    emit('end', record)
  }
}

function setSpeed(s: number) {
  fx.speed = s
}

function goToPreset(days: number) {
  fx.goToTimeMachine(days)
}

function isPresetDisabled(days: number): boolean {
  if (days >= fx.currentTimeline.durationDays) return true
  return fx.status === 'running' || fx.status === 'paused'
}

function presetTitle(days: number): string {
  if (days >= fx.currentTimeline.durationDays) {
    return `超出当前时间线范围（共 ${fx.currentTimeline.durationDays} 天）`
  }
  if (fx.status === 'running' || fx.status === 'paused') {
    return '模拟进行中不可跳转时间，请先结束本局'
  }
  return ''
}

function backToRealtime() {
  fx.exitTimeMachine()
}

function selectTimeline(id: string) {
  fx.switchTimeline(id)
}

function reachEnd() {
  fx.stopLoop()
  const record = fx.reachEnd()
  if (record) {
    emit('end', record)
  }
}

function setCapital(val: number) {
  if (fx.status === 'idle') {
    fx.initialCapital = Math.max(100, val)
  }
}
</script>

<template>
  <div class="space-y-4">
    <!-- 时间控制 + 时间线信息 合二为一的大卡片 -->
    <GlassCard>
      <!-- 顶部：时间大字 + 状态 -->
      <div class="flex flex-col md:flex-row md:items-center gap-4 pb-4 border-b border-slate-200/60">
        <div class="flex-1">
          <div class="flex flex-wrap items-center gap-2 mb-1">
            <div class="size-11 rounded-lg flex items-center justify-center shrink-0 bg-primary/20 text-primary">
              <component :is="TIMELINE_ICONS[fx.currentTimelineId] ?? Globe" class="size-5" />
            </div>

            <span class="text-xs text-slate-500">FX模拟</span>
            <BadgeTag variant="info" size="sm">{{ fx.currentTimeline.marketStatus }}</BadgeTag>
            <BadgeTag v-if="fx.isTimeMachine" variant="purple" size="sm">
              <Rewind class="w-3 h-3 mr-0.5" />
              时光机节点
            </BadgeTag>
            <p class="w-full text-xs text-slate-500 truncate">
              {{ fx.currentTimeline.description }}
            </p>
          </div>
          <div class="text-2xl md:text-3xl font-bold text-slate-800 tabular-nums tracking-tight">
            {{ simTimeStr }}
          </div>
          <div class="text-xs text-slate-500 mt-1">
            时间加速 <span class="font-semibold text-violet-600">×{{ fx.speed }}</span>
            · 状态 <span class="font-semibold" :class="{
              'text-slate-500': fx.status === 'idle',
              'text-emerald-600': fx.status === 'running',
              'text-amber-600': fx.status === 'paused',
              'text-rose-500': fx.status === 'ended',
            }">{{ statusLabel }}</span>
          </div>
        </div>

        <!-- 控制按钮 -->
        <div class="flex items-center gap-2">
          <button
            class="flex items-center gap-2 px-4 py-2.5 rounded-xl font-medium text-sm transition-all"
            :class="{
              'bg-emerald-500 hover:bg-emerald-600 text-white shadow-lg shadow-emerald-500/30': fx.status === 'idle' || fx.status === 'paused' || fx.status === 'ended',
              'bg-amber-500 hover:bg-amber-600 text-white shadow-lg shadow-amber-500/30': fx.status === 'running',
            }"
            @click="toggleSim"
          >
            <component :is="fx.status === 'running' ? Pause : Play" class="w-4 h-4" />
            {{ fx.status === 'idle' ? '开始模拟' : fx.status === 'running' ? '暂停' : fx.status === 'paused' ? '继续' : '再来一局' }}
          </button>
          <button
            class="flex items-center gap-1.5 px-3 py-2.5 rounded-xl font-medium text-sm bg-slate-100 hover:bg-slate-200 text-slate-600 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
            :disabled="fx.status === 'idle' || fx.status === 'ended'"
            :title="fx.status === 'idle' || fx.status === 'ended' ? '当前没有进行中的模拟' : ''"
            @click="endSim"
          >
            <Square class="w-4 h-4" />
            结束
          </button>
        </div>
      </div>

      <!-- 时间线信息 + 初始资金 + 贷款 + 音乐 -->
      <div class="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4">
        

        <!-- 初始资金 -->
        <div class="space-y-2">
          <div class="text-xs text-slate-500">初始资金</div>
          <div class="flex items-center gap-2">
            <span class="text-lg font-bold text-slate-700">$</span>
            <input
              type="number"
              :value="fx.initialCapital"
              min="100"
              step="100"
              class="flex-1 h-9 px-2 rounded-lg bg-white/70 border border-slate-200/60 text-sm font-semibold text-slate-700 tabular-nums focus:outline-none focus:ring-2 focus:ring-violet-400/40 disabled:opacity-50"
              :disabled="fx.status !== 'idle'"
              @input="setCapital(Number(($event.target as HTMLInputElement).value))"
            />
          </div>
          <button
            class="w-full h-8 text-xs font-medium rounded-lg bg-violet-50 hover:bg-violet-100 text-violet-600 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
            :disabled="fx.status !== 'running'"
            @click="emit('openLoan')"
          >
            虚拟银行贷款
          </button>
        </div>

        <!-- 音乐控制 -->
        <div class="space-y-2" style="width: min-content;">
          <div class="text-xs text-slate-500">背景音乐</div>
          <select
            :value="fx.currentTrackId"
            class="w-full h-9 px-3 rounded-lg bg-white/70 border border-slate-200/60 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-violet-400/40 cursor-pointer"
            @change="fx.setTrack(($event.target as HTMLSelectElement).value)"
          >
            <option v-for="track in FX_MUSIC_TRACKS" :key="track.id" :value="track.id">
              {{ track.name }}
            </option>
          </select>
          <div class="flex items-center gap-2">
            <Zap class="w-3.5 h-3.5 text-slate-400" />
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              :value="fx.musicVolume"
              class="flex-1 h-1.5 accent-violet-500"
              @input="fx.setVolume(Number(($event.target as HTMLInputElement).value))"
            />
          </div>
        </div>
      </div>

      <!-- 时间线信息 -->
      <div class="space-y-2">
        <div class="text-xs text-slate-500">时间线</div>
        <select
          :value="fx.currentTimelineId"
          class="w-full h-9 px-3 rounded-lg bg-white/70 border border-slate-200/60 text-sm font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-violet-400/40 cursor-pointer disabled:opacity-50"
          :disabled="fx.status === 'running' || fx.status === 'paused'"
          @change="selectTimeline(($event.target as HTMLSelectElement).value)"
        >
          <option v-for="t in fx.allTimelines" :key="t.id" :value="t.id">{{ t.name }}</option>
        </select>
        
      </div>

      <!-- 时间线进度条 -->
      <div class="mt-5">
        <div class="flex items-center justify-between text-xs text-slate-500 mb-1.5">
          <span>{{ fx.currentTimeline.startDate }}</span>
          <span>进度 {{ fx.timelineProgress.toFixed(1) }}%</span>
          <span>{{ fx.currentTimeline.endDate }}</span>
        </div>
        <div class="relative h-2 rounded-full bg-slate-200/70 overflow-hidden">
          <div
            class="absolute left-0 top-0 h-full bg-gradient-to-r from-violet-400 to-violet-600 rounded-full transition-all"
            :style="{ width: fx.timelineProgress + '%' }"
          ></div>
        </div>
      </div>

      <!-- 倍速选择 + 到达终点 -->
      <div class="flex flex-wrap items-center gap-2 mt-4 pt-4 border-t border-slate-200/60">
        <span class="text-xs text-slate-500 mr-1">时间加速:</span>
        <button
          v-for="opt in SPEED_OPTIONS"
          :key="opt.value"
          class="px-2.5 py-1 rounded-lg text-xs font-medium transition-all"
          :class="fx.speed === opt.value
            ? 'bg-violet-500 text-white'
            : 'bg-slate-100 hover:bg-slate-200 text-slate-600'"
          @click="setSpeed(opt.value)"
        >
          {{ opt.label }}
        </button>
        <div class="flex-1"></div>
        <button
          class="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium bg-gradient-to-r from-amber-400 to-orange-500 text-white hover:from-amber-500 hover:to-orange-600 shadow-md shadow-amber-500/20 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
          :disabled="fx.status !== 'running' && fx.status !== 'paused'"
          @click="reachEnd"
        >
          <SkipForward class="w-3.5 h-3.5" />
          到达终点
        </button>
      </div>

      <!-- 时光机快捷节点 -->
      <div class="flex flex-wrap items-center gap-2 mt-3">
        <span class="text-xs text-slate-500 mr-1 flex items-center gap-1">
          <Calendar class="w-3 h-3" />
          时光机:
        </span>
        <button
          v-for="p in TIME_MACHINE_PRESETS"
          :key="p.days"
          class="px-2 py-0.5 rounded-md text-xs transition-all"
          :class="[
            fx.isTimeMachine && fx.dayOffset === (fx.currentTimeline.durationDays - p.days)
              ? 'bg-violet-100 text-violet-700 font-medium'
              : 'bg-slate-100/70 hover:bg-violet-50 text-slate-600 hover:text-violet-600',
            isPresetDisabled(p.days) ? 'opacity-40 cursor-not-allowed hover:bg-slate-100/70 hover:text-slate-600' : '',
          ]"
          :disabled="isPresetDisabled(p.days)"
          :title="presetTitle(p.days)"
          @click="goToPreset(p.days)"
        >
          {{ p.label }}
        </button>
        <button
          v-if="fx.isTimeMachine"
          class="ml-1 px-2.5 py-0.5 rounded-md text-xs font-medium bg-violet-500 text-white hover:bg-violet-600 transition-all"
          @click="backToRealtime"
        >
          返回开始时间
        </button>
      </div>
    </GlassCard>
  </div>
</template>
