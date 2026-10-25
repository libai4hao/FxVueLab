<script setup lang="ts">import { ref, computed } from 'vue';
import { ArrowUpRight, ArrowDownRight, ArrowRightLeft } from 'lucide-vue-next';
import GlassCard from '@/components/GlassCard.vue';
import { MOCK_EXCHANGE_RATES, type IExchangeRate } from '@/data/exchange';
const CURRENCIES = ['USD', 'EUR', 'JPY', 'GBP', 'HKD', 'CNY', 'AUD', 'CAD'];
const baseCurrency = ref('EUR');
const quoteCurrency = ref('USD');
// 计算当前货币对汇率
const currentRate = computed<IExchangeRate | null>(() => {
 const pair = `${baseCurrency.value}/${quoteCurrency.value}`;
 const found = MOCK_EXCHANGE_RATES.find(r => r.pair === pair);
 if (found)
 return found;
 // 反向查找
 const reversePair = `${quoteCurrency.value}/${baseCurrency.value}`;
 const reverse = MOCK_EXCHANGE_RATES.find(r => r.pair === reversePair);
 if (reverse) {
 return {
 id: 'calc_' + pair,
 pair,
 base: baseCurrency.value,
 quote: quoteCurrency.value,
 rate: 1 / reverse.rate,
 change: -reverse.change / (reverse.rate * reverse.rate),
 changePercent: -reverse.changePercent,
 trend: reverse.trend === 'up' ? 'down' : 'up',
 };
 }
 // 都找不到，用 USD 做中间价计算
 const baseUSD = getUSDRate(baseCurrency.value);
 const quoteUSD = getUSDRate(quoteCurrency.value);
 if (baseUSD && quoteUSD) {
 const rate = baseUSD / quoteUSD;
 return {
 id: 'calc_' + pair,
 pair,
 base: baseCurrency.value,
 quote: quoteCurrency.value,
 rate,
 change: 0,
 changePercent: 0,
 trend: 'up',
 };
 }
 return null;
});
function getUSDRate(currency: string): number | null {
 if (currency === 'USD')
 return 1;
 const direct = MOCK_EXCHANGE_RATES.find(r => r.quote === 'USD' && r.base === currency);
 if (direct)
 return direct.rate;
 const indirect = MOCK_EXCHANGE_RATES.find(r => r.base === 'USD' && r.quote === currency);
 if (indirect)
 return 1 / indirect.rate;
 return null;
}
// 常用货币对（前6个）
const commonRates = computed(() => MOCK_EXCHANGE_RATES.slice(0, 6));
// 交换货币对
function swapCurrencies() {
 const temp = baseCurrency.value;
 baseCurrency.value = quoteCurrency.value;
 quoteCurrency.value = temp;
}
function formatRate(rate: number): string {
 if (rate >= 100)
 return rate.toFixed(2);
 if (rate >= 1)
 return rate.toFixed(4);
 return rate.toFixed(6);
}
</script>

<template>
  <div class="space-y-4">
    <!-- 货币对选择器 + 汇率大卡 -->
    <GlassCard hoverable>
      <div class="flex flex-col md:flex-row items-stretch md:items-center gap-4">
        <!-- 货币选择器 -->
        <div class="flex items-center gap-2 md:w-80">
          <div class="flex-1">
            <label class="text-xs text-slate-500 mb-1 block">基础货币</label>
            <select
              v-model="baseCurrency"
              class="w-full h-10 px-3 rounded-xl bg-white/70 border border-slate-200/60 text-sm font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-400/40 cursor-pointer"
            >
              <option v-for="c in CURRENCIES" :key="c" :value="c">{{ c }}</option>
            </select>
          </div>
          <button
            class="mt-5 w-9 h-9 rounded-full bg-slate-100 hover:bg-emerald-100 text-slate-500 hover:text-emerald-600 flex items-center justify-center transition-all shrink-0"
            @click="swapCurrencies"
            title="交换货币对"
          >
            <ArrowRightLeft class="w-4 h-4" />
          </button>
          <div class="flex-1">
            <label class="text-xs text-slate-500 mb-1 block">报价货币</label>
            <select
              v-model="quoteCurrency"
              class="w-full h-10 px-3 rounded-xl bg-white/70 border border-slate-200/60 text-sm font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-400/40 cursor-pointer"
            >
              <option v-for="c in CURRENCIES" :key="c" :value="c">{{ c }}</option>
            </select>
          </div>
        </div>

        <!-- 汇率大卡 -->
        <div class="flex-1 flex items-center justify-center md:justify-end">
          <div v-if="currentRate" class="text-center md:text-right">
            <div class="text-xs text-slate-500 mb-1">{{ currentRate.pair }}</div>
            <div class="flex items-baseline gap-2 md:justify-end">
              <span class="text-4xl font-bold tabular-nums" :class="currentRate.trend === 'up' ? 'text-emerald-600' : 'text-rose-500'">
                {{ formatRate(currentRate.rate) }}
              </span>
              <div
                class="flex items-center gap-0.5 text-sm font-semibold"
                :class="currentRate.trend === 'up' ? 'text-emerald-600' : 'text-rose-500'"
              >
                <component :is="currentRate.trend === 'up' ? ArrowUpRight : ArrowDownRight" class="w-4 h-4" />
                {{ currentRate.changePercent > 0 ? '+' : '' }}{{ currentRate.changePercent.toFixed(2) }}%
              </div>
            </div>
            <div class="text-xs text-slate-500 mt-1">
              涨跌额 {{ currentRate.change > 0 ? '+' : '' }}{{ currentRate.change.toFixed(4) }}
            </div>
          </div>
        </div>
      </div>
    </GlassCard>

    <!-- 常用货币对卡片 -->
    <div class="grid grid-cols-2 md:grid-cols-3 gap-3">
      <GlassCard v-for="rate in commonRates" :key="rate.id" hoverable padding="p-4">
        <div class="flex items-start justify-between">
          <div>
            <div class="text-sm font-bold text-slate-700">{{ rate.pair }}</div>
            <div
              class="text-xl font-bold mt-1 tabular-nums"
              :class="rate.trend === 'up' ? 'text-emerald-600' : 'text-rose-500'"
            >
              {{ formatRate(rate.rate) }}
            </div>
          </div>
          <div
            class="flex items-center gap-0.5 text-xs font-semibold px-2 py-1 rounded-lg"
            :class="rate.trend === 'up' ? 'bg-emerald-100/70 text-emerald-700' : 'bg-rose-100/70 text-rose-600'"
          >
            <component :is="rate.trend === 'up' ? ArrowUpRight : ArrowDownRight" class="w-3.5 h-3.5" />
            {{ rate.changePercent > 0 ? '+' : '' }}{{ rate.changePercent.toFixed(2) }}%
          </div>
        </div>
      </GlassCard>
    </div>
  </div>
</template>
