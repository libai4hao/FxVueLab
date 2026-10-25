<script setup lang="ts">
import { Newspaper, TrendingUp, TrendingDown, Minus, AlertTriangle } from 'lucide-vue-next'
import GlassCard from '@/components/GlassCard.vue'
import { useFxStore } from '@/stores/fx'
import type { IFxNewsItem } from '@/data/fxtimelines'

const fx = useFxStore()

function impactInfo(impact: IFxNewsItem['impact']) {
  if (impact === 'bullish') {
    return { icon: TrendingUp, text: '利好', color: 'text-emerald-600 bg-emerald-100/70' }
  }
  if (impact === 'bearish') {
    return { icon: TrendingDown, text: '利空', color: 'text-rose-500 bg-rose-100/70' }
  }
  return { icon: Minus, text: '中性', color: 'text-slate-500 bg-slate-100/70' }
}

function dayText(news: IFxNewsItem): string {
  const day = Math.floor(news.dayOffset)
  return `第 ${day} 天`
}
</script>

<template>
  <div class="space-y-4">
    <!-- 风险提示条 -->
    <div class="flex items-start gap-3 p-3 rounded-xl bg-amber-50/80 border border-amber-200/60">
      <AlertTriangle class="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
      <p class="text-xs text-amber-800 leading-relaxed">
        <span class="font-semibold">风险提示：</span>此模拟纯属娱乐，不真实不准确，不作为任何投资决策依据。外汇交易存在高风险，真实交易请务必谨慎决策、量力而行。
      </p>
    </div>

    <!-- 市场快讯 -->
    <GlassCard>
      <h3 class="text-sm font-semibold text-slate-700 mb-3 flex items-center gap-2">
        <Newspaper class="w-4 h-4 text-violet-500" />
        市场快讯
      </h3>
      <div v-if="fx.newsFeed.length === 0" class="text-center py-6 text-slate-400">
        <Newspaper class="w-8 h-8 mx-auto mb-1.5 opacity-30" />
        <p class="text-xs">暂无新闻</p>
      </div>
      <div v-else class="space-y-3">
        <div
          v-for="news in fx.newsFeed"
          :key="news.id"
          class="p-3 rounded-xl bg-slate-50/70 border border-slate-200/40"
        >
          <div class="flex items-center justify-between mb-1.5">
            <h4 class="text-sm font-semibold text-slate-800">{{ news.title }}</h4>
            <span
              class="shrink-0 ml-2 inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md text-xs font-medium"
              :class="impactInfo(news.impact).color"
            >
              <component :is="impactInfo(news.impact).icon" class="w-3 h-3" />
              {{ impactInfo(news.impact).text }}
            </span>
          </div>
          <p class="text-xs text-slate-600 leading-relaxed">{{ news.summary }}</p>
          <div class="flex items-center justify-between mt-2 text-xs text-slate-400">
            <span>{{ news.source }}</span>
            <span>{{ dayText(news) }}</span>
          </div>
        </div>
      </div>
    </GlassCard>
  </div>
</template>
