<script setup lang="ts">import { ref, computed } from 'vue';
import { TrendingUp, TrendingDown, DollarSign, Wallet, BarChart3, History, Trophy, Target } from 'lucide-vue-next';
import GlassCard from '@/components/GlassCard.vue';
import BadgeTag from '@/components/BadgeTag.vue';
import { useFxStore } from '@/stores/fx';
import { FX_PAIRS } from '@/data/fx';
import { formatCurrency, formatPercent, formatDateTimeISO } from '@/utils/index';
const fx = useFxStore();
// 子 Tab
const activeSubTab = ref<'positions' | 'history' | 'records'>('positions');
// 下单面板
const selectedPair = ref('EUR/USD');
const orderDirection = ref<'buy' | 'sell'>('buy');
const orderAmount = ref(1000);
const quickAmounts = [100, 500, 1000, 5000];
const currentPrice = computed(() => fx.prices[selectedPair.value] || 0);
const sparklineData = computed(() => fx.getSparkline(selectedPair.value));
const sparklinePath = computed(() => {
 const data = sparklineData.value;
 if (data.length < 2)
 return '';
 const min = Math.min(...data);
 const max = Math.max(...data);
 const range = max - min || 1;
 const w = 120;
 const h = 40;
 const step = w / (data.length - 1);
 return data.map((v, i) => {
 const x = i * step;
 const y = h - ((v - min) / range) * h;
 return `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`;
 }).join(' ');
});
const sparklineColor = computed(() => {
 const data = sparklineData.value;
 if (data.length < 2)
 return '#64748b';
 return data[data.length - 1] >= data[0] ? '#10b981' : '#f43f5e';
});
function placeOrder() {
 if (fx.status !== 'running')
 return;
 if (orderAmount.value <= 0)
 return;
 const ok = fx.openPosition(selectedPair.value, orderDirection.value, orderAmount.value);
 if (!ok) {
 // could show toast
 }
}
function allIn() {
 if (fx.status !== 'running')
 return;
 emit('confirmAllIn', { direction: orderDirection.value, pair: selectedPair.value });
}
function closePos(id: string) {
 fx.closePosition(id);
}
const emit = defineEmits<{
 confirmAllIn: [
 payload: {
 direction: 'buy' | 'sell';
 pair: string
 }
 ];
 newSim: [
 ];
}>();
// 战报终止原因中文
function reasonText(reason: string): string {
 const map: Record<string, string> = {
 manual: '主动结束',
 margin_call: '爆仓强平',
 timeline_end: '时间线走完',
 reach_end: '到达终点',
 };
 return map[reason] || reason;
}
</script>

<template>
  <div class="space-y-4">
    <!-- 账户概览 + 下单面板 -->
    <div class="grid grid-cols-1 lg:grid-cols-5 gap-4">
      <!-- 账户概览 -->
      <GlassCard class="lg:col-span-2">
        <h3 class="text-sm font-semibold text-slate-700 mb-3 flex items-center gap-2">
          <Wallet class="w-4 h-4 text-violet-500" />
          账户概览
        </h3>
        <div class="space-y-3">
          <div class="flex justify-between items-center">
            <span class="text-xs text-slate-500">净值</span>
            <span class="text-lg font-bold text-slate-800 tabular-nums">{{ formatCurrency(fx.netValue) }}</span>
          </div>
          <div class="flex justify-between items-center">
            <span class="text-xs text-slate-500">可用余额</span>
            <span class="text-sm font-semibold text-slate-700 tabular-nums">{{ formatCurrency(fx.balance) }}</span>
          </div>
          <div class="flex justify-between items-center">
            <span class="text-xs text-slate-500">浮动盈亏</span>
            <span
              class="text-sm font-semibold tabular-nums"
              :class="fx.floatingPnL >= 0 ? 'text-emerald-600' : 'text-rose-500'"
            >
              {{ fx.floatingPnL >= 0 ? '+' : '' }}{{ formatCurrency(fx.floatingPnL) }}
            </span>
          </div>
          <div class="flex justify-between items-center">
            <span class="text-xs text-slate-500">已实现盈亏</span>
            <span
              class="text-sm font-semibold tabular-nums"
              :class="fx.realizedPnL >= 0 ? 'text-emerald-600' : 'text-rose-500'"
            >
              {{ fx.realizedPnL >= 0 ? '+' : '' }}{{ formatCurrency(fx.realizedPnL) }}
            </span>
          </div>
          <div class="flex justify-between items-center pt-2 border-t border-slate-200/50">
            <span class="text-xs text-slate-500">总收益率</span>
            <span
              class="text-base font-bold tabular-nums"
              :class="fx.totalReturn >= 0 ? 'text-emerald-600' : 'text-rose-500'"
            >
              {{ formatPercent(fx.totalReturn) }}
            </span>
          </div>
        </div>

        <!-- 贷款概览 -->
        <div v-if="fx.loans.length > 0" class="mt-4 pt-4 border-t border-slate-200/60">
          <div class="text-xs font-semibold text-slate-600 mb-2 flex items-center gap-1.5">
            <DollarSign class="w-3.5 h-3.5 text-amber-500" />
            贷款概览 · {{ fx.loans.length }} 笔
          </div>
          <div class="grid grid-cols-3 gap-2 text-center">
            <div class="bg-amber-50/60 rounded-lg p-2">
              <div class="text-xs text-slate-500">本金</div>
              <div class="text-sm font-semibold text-amber-700 tabular-nums">{{ formatCurrency(fx.totalLoanPrincipal, '$', 0) }}</div>
            </div>
            <div class="bg-amber-50/60 rounded-lg p-2">
              <div class="text-xs text-slate-500">利率</div>
              <div class="text-sm font-semibold text-amber-700 tabular-nums">8%</div>
            </div>
            <div class="bg-amber-50/60 rounded-lg p-2">
              <div class="text-xs text-slate-500">应还</div>
              <div class="text-sm font-semibold text-amber-700 tabular-nums">{{ formatCurrency(fx.totalLoanDue, '$', 0) }}</div>
            </div>
          </div>
        </div>
      </GlassCard>

      <!-- 快速下单面板 -->
      <GlassCard class="lg:col-span-3">
        <div class="flex items-center justify-between mb-4">
          <h3 class="text-sm font-semibold text-slate-700 flex items-center gap-2">
            <Target class="w-4 h-4 text-violet-500" />
            快速下单
          </h3>
          <select
            v-model="selectedPair"
            class="h-8 px-2 rounded-lg bg-white/70 border border-slate-200/60 text-sm font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-violet-400/40 cursor-pointer"
          >
            <option v-for="p in FX_PAIRS" :key="p" :value="p">{{ p }}</option>
          </select>
        </div>

        <!-- 价格 + 迷你图 -->
        <div class="flex items-center justify-between mb-4 p-3 rounded-xl bg-slate-50/70">
          <div>
            <div class="text-2xl font-bold tabular-nums" :class="orderDirection === 'buy' ? 'text-emerald-600' : 'text-rose-500'">
              {{ currentPrice.toFixed(4) }}
            </div>
            <div class="text-xs text-slate-500">当前价格</div>
          </div>
          <svg width="120" height="40" class="shrink-0">
            <path :d="sparklinePath" fill="none" :stroke="sparklineColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
        </div>

        <!-- 方向切换 -->
        <div class="grid grid-cols-2 gap-2 mb-3">
          <button
            class="py-2.5 rounded-xl font-semibold text-sm flex items-center justify-center gap-1.5 transition-all"
            :class="orderDirection === 'buy'
              ? 'bg-emerald-500 text-white shadow-md shadow-emerald-500/30'
              : 'bg-slate-100 text-slate-600 hover:bg-emerald-50 hover:text-emerald-600'"
            @click="orderDirection = 'buy'"
          >
            <TrendingUp class="w-4 h-4" />
            买入
          </button>
          <button
            class="py-2.5 rounded-xl font-semibold text-sm flex items-center justify-center gap-1.5 transition-all"
            :class="orderDirection === 'sell'
              ? 'bg-rose-500 text-white shadow-md shadow-rose-500/30'
              : 'bg-slate-100 text-slate-600 hover:bg-rose-50 hover:text-rose-500'"
            @click="orderDirection = 'sell'"
          >
            <TrendingDown class="w-4 h-4" />
            卖出
          </button>
        </div>

        <!-- 金额输入 -->
        <div class="mb-3">
          <div class="flex items-center gap-2 mb-2">
            <span class="text-xs text-slate-500">金额 (USD)</span>
            <span class="text-xs text-slate-400 ml-auto">可用: {{ formatCurrency(fx.balance, '$', 0) }}</span>
          </div>
          <input
            v-model.number="orderAmount"
            type="number"
            min="1"
            class="w-full h-10 px-3 rounded-xl bg-white/70 border border-slate-200/60 text-sm font-semibold text-slate-700 tabular-nums focus:outline-none focus:ring-2 focus:ring-violet-400/40"
          />
          <div class="flex gap-1.5 mt-2">
            <button
              v-for="amt in quickAmounts"
              :key="amt"
              class="flex-1 h-7 text-xs font-medium rounded-lg bg-slate-100 hover:bg-violet-100 hover:text-violet-600 text-slate-600 transition-all"
              @click="orderAmount = amt"
            >
              ${{ amt }}
            </button>
          </div>
        </div>

        <!-- 下单 + 梭哈 -->
        <div class="flex gap-2">
          <button
            class="flex-1 h-10 rounded-xl font-semibold text-sm transition-all disabled:opacity-40 disabled:cursor-not-allowed"
            :class="orderDirection === 'buy'
              ? 'bg-emerald-500 hover:bg-emerald-600 text-white'
              : 'bg-rose-500 hover:bg-rose-600 text-white'"
            :disabled="fx.status !== 'running' || orderAmount <= 0 || orderAmount > fx.balance"
            :title="fx.status !== 'running' ? '请先开始模拟' : ''"
            @click="placeOrder"
          >
            {{ orderDirection === 'buy' ? '买入' : '卖出' }}
          </button>
          <button
            class="px-4 h-10 rounded-xl font-bold text-sm bg-gradient-to-r from-amber-400 to-orange-500 text-white hover:from-amber-500 hover:to-orange-600 shadow-md shadow-amber-500/20 transition-all disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap"
            :disabled="fx.status !== 'running'"
            :title="fx.status !== 'running' ? '请先开始模拟' : ''"
            @click="allIn"
          >
            {{ orderDirection === 'buy' ? '全仓买入' : '全部平仓' }}
          </button>
        </div>
      </GlassCard>
    </div>

    <!-- 持仓/历史/战报 Tab -->
    <GlassCard padding="p-0">
      <!-- Tab 头 -->
      <div class="flex border-b border-slate-200/60 px-3">
        <button
          v-for="tab in [
            { key: 'positions', label: '持仓', icon: BarChart3 },
            { key: 'history', label: '历史', icon: History },
            { key: 'records', label: '战报', icon: Trophy },
          ] as const"
          :key="tab.key"
          class="relative px-4 py-3 text-sm font-medium transition-colors flex items-center gap-1.5"
          :class="activeSubTab === tab.key ? 'text-violet-600' : 'text-slate-500 hover:text-slate-700'"
          @click="activeSubTab = tab.key"
        >
          <component :is="tab.icon" class="w-4 h-4" />
          {{ tab.label }}
          <span
            v-if="activeSubTab === tab.key"
            class="absolute bottom-0 left-2 right-2 h-0.5 bg-violet-500 rounded-full"
          ></span>
        </button>
      </div>

      <!-- 持仓 -->
      <div v-if="activeSubTab === 'positions'" class="p-4">
        <div v-if="fx.positions.length === 0" class="text-center py-8 text-slate-400">
          <BarChart3 class="w-10 h-10 mx-auto mb-2 opacity-40" />
          <p class="text-sm">暂无持仓</p>
        </div>
        <div v-else class="space-y-2">
          <div
            v-for="pos in fx.positions"
            :key="pos.id"
            class="flex items-center justify-between p-3 rounded-xl bg-slate-50/70"
          >
            <div class="flex items-center gap-3 min-w-0">
              <div
                class="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                :class="pos.direction === 'buy' ? 'bg-emerald-100 text-emerald-600' : 'bg-rose-100 text-rose-500'"
              >
                <component :is="pos.direction === 'buy' ? TrendingUp : TrendingDown" class="w-5 h-5" />
              </div>
              <div class="min-w-0">
                <div class="flex items-center gap-2">
                  <span class="font-semibold text-slate-700">{{ pos.pair }}</span>
                  <BadgeTag :variant="pos.direction === 'buy' ? 'success' : 'danger'" size="sm">
                    {{ pos.direction === 'buy' ? '多' : '空' }}
                  </BadgeTag>
                </div>
                <div class="text-xs text-slate-500 mt-0.5">
                  数量: ${{ pos.amount.toLocaleString() }} · 开仓: {{ pos.openPrice.toFixed(4) }}
                </div>
              </div>
            </div>
            <div class="text-right shrink-0 ml-2">
              <div
                class="text-sm font-bold tabular-nums"
                :class="pos.floatingPnL >= 0 ? 'text-emerald-600' : 'text-rose-500'"
              >
                {{ pos.floatingPnL >= 0 ? '+' : '' }}{{ formatCurrency(pos.floatingPnL) }}
              </div>
              <div class="text-xs text-slate-400 mb-1">现价 {{ pos.currentPrice.toFixed(4) }}</div>
              <button
                class="text-xs px-2 py-1 rounded-lg bg-slate-200/70 hover:bg-rose-100 hover:text-rose-600 text-slate-600 transition-all"
                @click="closePos(pos.id)"
              >
                平仓
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- 历史 -->
      <div v-if="activeSubTab === 'history'" class="p-4">
        <div v-if="fx.tradeHistory.length === 0" class="text-center py-8 text-slate-400">
          <History class="w-10 h-10 mx-auto mb-2 opacity-40" />
          <p class="text-sm">暂无交易历史</p>
        </div>
        <div v-else class="space-y-2 max-h-80 overflow-y-auto">
          <div
            v-for="trade in [...fx.tradeHistory].reverse()"
            :key="trade.id"
            class="flex items-center justify-between p-3 rounded-xl bg-slate-50/70"
          >
            <div class="flex items-center gap-3 min-w-0">
              <BadgeTag :variant="trade.pnl >= 0 ? 'success' : 'danger'" size="sm">
                {{ trade.direction === 'buy' ? '多' : '空' }}
              </BadgeTag>
              <div class="min-w-0">
                <div class="font-medium text-sm text-slate-700">{{ trade.pair }}</div>
                <div class="text-xs text-slate-500">
                  {{ formatDateTimeISO(trade.openTime) }} → {{ formatDateTimeISO(trade.closeTime) }}
                </div>
              </div>
            </div>
            <div class="text-right shrink-0 ml-2">
              <div
                class="text-sm font-bold tabular-nums"
                :class="trade.pnl >= 0 ? 'text-emerald-600' : 'text-rose-500'"
              >
                {{ trade.pnl >= 0 ? '+' : '' }}{{ formatCurrency(trade.pnl) }}
              </div>
              <div class="text-xs text-slate-400">
                {{ trade.openPrice.toFixed(4) }} → {{ trade.closePrice.toFixed(4) }}
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 战报 -->
      <div v-if="activeSubTab === 'records'" class="p-4">
        <div v-if="fx.simRecords.length === 0" class="text-center py-8 text-slate-400">
          <Trophy class="w-10 h-10 mx-auto mb-2 opacity-40" />
          <p class="text-sm">暂无战报，开始模拟后将自动记录</p>
        </div>
        <div v-else class="space-y-3 max-h-96 overflow-y-auto">
          <div
            v-for="rec in fx.simRecords"
            :key="rec.id"
            class="p-4 rounded-xl bg-gradient-to-br from-slate-50/80 to-violet-50/50 border border-violet-100/50"
          >
            <div class="flex items-center justify-between mb-2">
              <div class="flex items-center gap-2">
                <Trophy class="w-4 h-4 text-amber-500" />
                <span class="font-semibold text-slate-700 text-sm">{{ rec.timeline }}</span>
                <BadgeTag :variant="rec.endReason === 'margin_call' ? 'danger' : rec.totalReturn >= 0 ? 'success' : 'warning'" size="sm">
                  {{ reasonText(rec.endReason) }}
                </BadgeTag>
              </div>
              <span
                class="text-lg font-bold tabular-nums"
                :class="rec.totalReturn >= 0 ? 'text-emerald-600' : 'text-rose-500'"
              >
                {{ formatPercent(rec.totalReturn) }}
              </span>
            </div>
            <div class="grid grid-cols-4 gap-2 text-center">
              <div>
                <div class="text-xs text-slate-500">盈亏</div>
                <div
                  class="text-sm font-semibold tabular-nums"
                  :class="rec.totalPnL >= 0 ? 'text-emerald-600' : 'text-rose-500'"
                >
                  {{ rec.totalPnL >= 0 ? '+' : '' }}{{ formatCurrency(rec.totalPnL, '$', 0) }}
                </div>
              </div>
              <div>
                <div class="text-xs text-slate-500">交易笔数</div>
                <div class="text-sm font-semibold text-slate-700 tabular-nums">{{ rec.tradeCount }}</div>
              </div>
              <div>
                <div class="text-xs text-slate-500">胜率</div>
                <div class="text-sm font-semibold text-slate-700 tabular-nums">{{ rec.winRate.toFixed(0) }}%</div>
              </div>
              <div>
                <div class="text-xs text-slate-500">最大回撤</div>
                <div class="text-sm font-semibold text-rose-500 tabular-nums">-{{ rec.maxDrawdown.toFixed(1) }}%</div>
              </div>
            </div>
            <div class="text-xs text-slate-500 mt-2 pt-2 border-t border-slate-200/50">
              {{ formatDateTimeISO(rec.startSimTime) }} → {{ formatDateTimeISO(rec.endSimTime) }}
            </div>
          </div>
        </div>
        <!-- <button
          v-if="fx.simRecords.length > 0"
          class="w-full mt-3 py-2 text-sm font-medium rounded-xl bg-violet-50 hover:bg-violet-100 text-violet-600 transition-all"
          @click="emit('newSim')"
        >
          开启新一轮模拟
        </button> -->
      </div>
    </GlassCard>
  </div>
</template>
