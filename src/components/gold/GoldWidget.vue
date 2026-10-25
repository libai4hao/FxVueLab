<script setup lang="ts">
import { computed } from 'vue'
import { ArrowUpRight, ArrowDownRight, Gem, TrendingUp } from 'lucide-vue-next'
import GlassCard from '@/components/GlassCard.vue'
import BadgeTag from '@/components/BadgeTag.vue'
import { MOCK_GOLD_PRICES } from '@/data/gold'

// 市场概览：国内金价 + 国际金价
const domesticGold = computed(() =>
  MOCK_GOLD_PRICES.find(g => g.id === '2') || MOCK_GOLD_PRICES[0],
)
const intlGold = computed(() =>
  MOCK_GOLD_PRICES.find(g => g.id === '1') || MOCK_GOLD_PRICES[1],
)
</script>

<template>
  <div class="space-y-4">
    <!-- 市场概览条 -->
    <GlassCard hoverable padding="px-5 py-4">
      <div class="flex flex-col sm:flex-row items-center gap-4">
        <div class="flex items-center gap-3 flex-1">
          <div class="w-11 h-11 rounded-xl bg-amber-100 flex items-center justify-center">
            <Gem class="w-5 h-5 text-amber-600" />
          </div>
          <div>
            <div class="text-xs text-slate-500">国内金价 ({{ domesticGold.unit }})</div>
            <div class="flex items-baseline gap-2">
              <span class="text-2xl font-bold text-amber-600 tabular-nums">{{ domesticGold.price.toFixed(2) }}</span>
              <span
                class="text-sm font-semibold flex items-center gap-0.5"
                :class="domesticGold.change >= 0 ? 'text-rose-500' : 'text-emerald-600'"
              >
                <component :is="domesticGold.change >= 0 ? ArrowUpRight : ArrowDownRight" class="w-3.5 h-3.5" />
                {{ domesticGold.change >= 0 ? '+' : '' }}{{ domesticGold.changePercent.toFixed(2) }}%
              </span>
            </div>
          </div>
        </div>
        <div class="hidden sm:block w-px h-10 bg-slate-200/70"></div>
        <div class="flex items-center gap-3 flex-1">
          <div class="w-11 h-11 rounded-xl bg-amber-50 flex items-center justify-center">
            <TrendingUp class="w-5 h-5 text-amber-500" />
          </div>
          <div>
            <div class="text-xs text-slate-500">国际金价 ({{ intlGold.unit }})</div>
            <div class="flex items-baseline gap-2">
              <span class="text-2xl font-bold text-amber-600 tabular-nums">{{ intlGold.price.toFixed(2) }}</span>
              <span
                class="text-sm font-semibold flex items-center gap-0.5"
                :class="intlGold.change >= 0 ? 'text-rose-500' : 'text-emerald-600'"
              >
                <component :is="intlGold.change >= 0 ? ArrowUpRight : ArrowDownRight" class="w-3.5 h-3.5" />
                {{ intlGold.change >= 0 ? '+' : '' }}{{ intlGold.changePercent.toFixed(2) }}%
              </span>
            </div>
          </div>
        </div>
      </div>
    </GlassCard>

    <!-- 3 张金价卡片 -->
    <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
      <GlassCard v-for="gold in MOCK_GOLD_PRICES" :key="gold.id" hoverable>
        <div class="space-y-4">
          <div class="flex items-start justify-between">
            <div>
              <h3 class="text-sm font-semibold text-slate-700">{{ gold.name }}</h3>
              <BadgeTag variant="warning" size="sm">{{ gold.unit }}</BadgeTag>
            </div>
            <span
              class="text-xs font-semibold px-2 py-1 rounded-lg flex items-center gap-0.5"
              :class="gold.change >= 0 ? 'bg-rose-100/70 text-rose-600' : 'bg-emerald-100/70 text-emerald-700'"
            >
              <component :is="gold.change >= 0 ? ArrowUpRight : ArrowDownRight" class="w-3 h-3" />
              {{ gold.change >= 0 ? '+' : '' }}{{ gold.changePercent.toFixed(2) }}%
            </span>
          </div>

          <div>
            <div class="text-3xl font-bold tabular-nums" :class="gold.change >= 0 ? 'text-rose-500' : 'text-emerald-600'">
              {{ gold.price.toFixed(2) }}
            </div>
            <div class="text-xs text-slate-500 mt-1">
              涨跌额 {{ gold.change >= 0 ? '+' : '' }}{{ gold.change.toFixed(2) }}
            </div>
          </div>

          <div class="grid grid-cols-3 gap-2 pt-3 border-t border-slate-200/60">
            <div>
              <div class="text-xs text-slate-500">开盘</div>
              <div class="text-sm font-semibold text-slate-700 tabular-nums">{{ gold.open.toFixed(2) }}</div>
            </div>
            <div>
              <div class="text-xs text-slate-500">最高</div>
              <div class="text-sm font-semibold text-rose-500 tabular-nums">{{ gold.high.toFixed(2) }}</div>
            </div>
            <div>
              <div class="text-xs text-slate-500">最低</div>
              <div class="text-sm font-semibold text-emerald-600 tabular-nums">{{ gold.low.toFixed(2) }}</div>
            </div>
          </div>
        </div>
      </GlassCard>
    </div>
  </div>
</template>
