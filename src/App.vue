<script setup lang="ts">
import { ref } from 'vue'
import { Cloud, ArrowRightLeft, Gem, BarChart3 } from 'lucide-vue-next'
import WeatherWidget from '@/components/weather/WeatherWidget.vue'
import ExchangeWidget from '@/components/exchange/ExchangeWidget.vue'
import GoldWidget from '@/components/gold/GoldWidget.vue'
import FxSimulator from '@/components/fx/FxSimulator.vue'

const activeTab = ref<'weather' | 'exchange' | 'gold' | 'fx'>('weather')

const tabs = [
  { key: 'weather', label: '天气', icon: Cloud },
  { key: 'exchange', label: '汇率', icon: ArrowRightLeft },
  { key: 'gold', label: '黄金', icon: Gem },
  { key: 'fx', label: 'FX模拟', icon: BarChart3 },
] as const
</script>

<template>
  <div class="min-h-screen bg-gradient-to-br from-slate-100 via-sky-50 to-violet-50">
    <!-- 背景装饰 -->
    <div class="fixed inset-0 overflow-hidden pointer-events-none -z-0">
      <div class="absolute -top-40 -right-40 w-96 h-96 rounded-full bg-violet-200/30 blur-3xl"></div>
      <div class="absolute top-1/3 -left-40 w-80 h-80 rounded-full bg-sky-200/30 blur-3xl"></div>
      <div class="absolute bottom-0 right-1/4 w-72 h-72 rounded-full bg-emerald-200/20 blur-3xl"></div>
    </div>

    <div class="relative z-10 max-w-6xl mx-auto px-4 py-6 md:py-10">
      <!-- Header -->
      <header class="mb-6 md:mb-8">
        <div class="flex items-center justify-between">
          <div class="flex items-center gap-3">
            <div class="w-11 h-11 md:w-12 md:h-12 rounded-2xl bg-gradient-to-br from-violet-500 via-indigo-500 to-sky-500 flex items-center justify-center shadow-lg shadow-violet-500/30">
              <BarChart3 class="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 class="text-xl md:text-2xl font-black text-slate-800 tracking-tight">
                股真人
              </h1>
              <p class="text-xs text-slate-500 hidden md:block">轻量数据查询工具站</p>
            </div>
          </div>
          <div class="text-xs text-slate-400 font-mono">
            v1.0.0
          </div>
        </div>
      </header>

      <!-- Tab 导航 -->
      <nav class="mb-6">
        <div class="inline-flex p-1.5 rounded-2xl bg-white/60 backdrop-blur-md border border-white/50 shadow-lg shadow-slate-200/50 w-full">
          <button
            v-for="tab in tabs"
            :key="tab.key"
            class="flex-1 flex items-center justify-center gap-1.5 md:gap-2 px-3 md:px-4 py-2.5 rounded-xl text-sm font-semibold transition-all duration-300"
            :class="activeTab === tab.key
              ? 'bg-gradient-to-r from-violet-500 to-indigo-500 text-white shadow-lg shadow-violet-500/30'
              : 'text-slate-600 hover:text-slate-800 hover:bg-white/50'"
            @click="activeTab = tab.key"
          >
            <component :is="tab.icon" class="w-4 h-4 md:w-5 md:h-5" />
            <span class="hidden sm:inline">{{ tab.label }}</span>
          </button>
        </div>
      </nav>

      <!-- 主内容 -->
      <main class="pb-16">
        <Transition name="fade" mode="out-in">
          <WeatherWidget v-if="activeTab === 'weather'" key="weather" />
          <ExchangeWidget v-else-if="activeTab === 'exchange'" key="exchange" />
          <GoldWidget v-else-if="activeTab === 'gold'" key="gold" />
          <FxSimulator v-else-if="activeTab === 'fx'" key="fx" />
        </Transition>
      </main>

      <!-- Footer -->
      <footer class="fixed bottom-0 left-0 right-0 py-2.5 text-center text-xs text-slate-400 bg-white/30 backdrop-blur-md border-t border-white/40">
          <p>© 2024 股真人 · 数据仅供参考，不构成投资建议</p>
          <p className="mt-1">面向个人用户的轻量数据查询工具站</p>
          <p className="mt-1">外汇模拟交易使用虚拟资金，仅供学习体验</p>
          <p className="mt-2 text-[11px] text-muted-foreground/70 font-mono">股真人 v1.0.0</p>
      </footer>
    </div>
  </div>
</template>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.25s ease, transform 0.25s ease;
}
.fade-enter-from {
  opacity: 0;
  transform: translateY(8px);
}
.fade-leave-to {
  opacity: 0;
  transform: translateY(-4px);
}
</style>
