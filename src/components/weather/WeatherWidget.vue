<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import {
  Cloud,
  Sun,
  CloudRain,
  CloudSnow,
  CloudFog,
  Wind,
  Droplets,
  Thermometer,
  Search,
  MapPin,
  ChevronDown,
  ChevronUp,
  X,
  AlertTriangle,
  Umbrella,
  SunMedium,
  Flame,
  Snowflake,
  Wind as WindIcon,
  Shield,
} from 'lucide-vue-next'
import GlassCard from '@/components/GlassCard.vue'
import BadgeTag from '@/components/BadgeTag.vue'
import { MOCK_WEATHER_CITIES, type IWeatherCity } from '@/data/weather'
import { storage } from '@/utils/index'

const CITY_KEY = 'weather_city'
const REMINDER_CLOSED_KEY = 'weather_reminder_closed'

const isExpanded = ref(false)
const searchQuery = ref('')
const currentCityId = ref(storage.get(CITY_KEY, 'shanghai'))
const reminderClosed = ref(storage.get(REMINDER_CLOSED_KEY, false))
const locating = ref(false)
const toastMsg = ref('')

const currentCity = computed<IWeatherCity>(() => {
  return MOCK_WEATHER_CITIES.find(c => c.id === currentCityId.value) || MOCK_WEATHER_CITIES[0]
})

const hotCities = ['beijing', 'shanghai', 'guangzhou', 'shenzhen', 'hangzhou', 'chengdu']

const filteredCities = computed(() => {
  if (!searchQuery.value.trim()) return []
  const q = searchQuery.value.trim()
  return MOCK_WEATHER_CITIES.filter(c =>
    c.name.includes(q) || c.id.includes(q.toLowerCase()),
  )
})

function selectCity(cityId: string) {
  currentCityId.value = cityId
  storage.set(CITY_KEY, cityId)
  searchQuery.value = ''
  reminderClosed.value = false
  storage.remove(REMINDER_CLOSED_KEY)
}

function getWeatherIcon(icon: string, size = 24) {
  const map: Record<string, any> = {
    sun: Sun,
    cloud: Cloud,
    rain: CloudRain,
    snow: CloudSnow,
    fog: CloudFog,
    wind: Wind,
  }
  return map[icon] || Cloud
}

// 智能提醒
interface WeatherReminder {
  level: 'info' | 'warning' | 'danger' | 'success'
  icon: any
  text: string
}

const weatherReminders = computed<WeatherReminder[]>(() => {
  const city = currentCity.value
  const reminders: WeatherReminder[] = []
  const cond = city.condition

  // 降雨
  if (cond.includes('雨')) {
    reminders.push({ level: 'warning', icon: Umbrella, text: '有降雨，出门记得带伞' })
  }
  // 高温
  if (city.temperature >= 33) {
    reminders.push({ level: 'danger', icon: Flame, text: '高温预警，注意防暑降温，多补水' })
  }
  // 寒冷
  if (city.temperature <= 8) {
    reminders.push({ level: 'warning', icon: Snowflake, text: '天气寒冷，注意添衣保暖' })
  }
  // 大风
  if (city.windSpeed >= 20) {
    reminders.push({ level: 'warning', icon: WindIcon, text: '大风天气，外出注意防风' })
  }
  // 大雾
  if (cond.includes('雾')) {
    reminders.push({ level: 'warning', icon: CloudFog, text: '有雾，能见度较低，出行注意安全' })
  }
  // 降雪
  if (cond.includes('雪')) {
    reminders.push({ level: 'danger', icon: Snowflake, text: '降雪天气，路面湿滑，注意防滑' })
  }
  // 高温高湿
  if (city.temperature >= 30 && city.humidity >= 80) {
    reminders.push({ level: 'warning', icon: SunMedium, text: '高温高湿，体感闷热，注意防暑' })
  }
  // 空气质量
  if (city.aqi >= 200) {
    reminders.push({ level: 'danger', icon: AlertTriangle, text: `重度污染 (AQI ${city.aqi})，减少外出，佩戴口罩` })
  } else if (city.aqi >= 150) {
    reminders.push({ level: 'warning', icon: AlertTriangle, text: `中度污染 (AQI ${city.aqi})，敏感人群减少户外` })
  }

  // 好天气兜底
  if (reminders.length === 0) {
    reminders.push({ level: 'success', icon: Sun, text: '天气晴好，适合外出活动' })
  }

  return reminders
})

const topReminder = computed(() => weatherReminders.value[0])

function closeReminder() {
  reminderClosed.value = true
  storage.set(REMINDER_CLOSED_KEY, true)
}

// 定位
function locateCity() {
  locating.value = true
  if (!navigator.geolocation) {
    toastMsg.value = '浏览器不支持定位功能'
    locating.value = false
    setTimeout(() => (toastMsg.value = ''), 2000)
    return
  }

  navigator.geolocation.getCurrentPosition(
    () => {
      // 定位成功后模拟匹配到最近的城市（mock 数据下简化处理）
      // 实际项目中应该用逆地理编码 API
      // 这里随机选一个城市模拟
      const cities = MOCK_WEATHER_CITIES
      const randomCity = cities[Math.floor(Math.random() * cities.length)]
      selectCity(randomCity.id)
      toastMsg.value = `已定位到${randomCity.name}`
      locating.value = false
      setTimeout(() => (toastMsg.value = ''), 2000)
    },
    () => {
      toastMsg.value = '定位失败，已保持当前城市'
      locating.value = false
      setTimeout(() => (toastMsg.value = ''), 2000)
    },
    { timeout: 5000 },
  )
}

onMounted(() => {
  // init
})
</script>

<template>
  <div class="space-y-4">
    <!-- 智能提醒横幅 -->
    <Transition name="slide-fade">
      <div
        v-if="!reminderClosed && topReminder"
        class="relative overflow-hidden rounded-xl p-4 flex items-center gap-3"
        :class="{
          'bg-emerald-500/15 text-emerald-700 border border-emerald-200/50': topReminder.level === 'success',
          'bg-amber-500/15 text-amber-700 border border-amber-200/50': topReminder.level === 'warning',
          'bg-rose-500/15 text-rose-700 border border-rose-200/50': topReminder.level === 'danger',
          'bg-sky-500/15 text-sky-700 border border-sky-200/50': topReminder.level === 'info',
        }"
      >
        <component :is="topReminder.icon" class="w-5 h-5 shrink-0" />
        <span class="flex-1 text-sm font-medium">{{ topReminder.text }}</span>
        <button
          class="shrink-0 p-1 rounded-full hover:bg-black/5 transition-colors"
          @click="closeReminder"
        >
          <X class="w-4 h-4" />
        </button>
      </div>
    </Transition>

    <!-- 天气卡片 -->
    <GlassCard hoverable>
      <div class="cursor-pointer select-none" @click="isExpanded = !isExpanded">
        <!-- 紧凑态 -->
        <div class="flex items-center justify-between">
          <div class="flex items-center gap-4">
            <div
              class="w-14 h-14 rounded-2xl flex items-center justify-center"
              :class="{
                'bg-amber-100 text-amber-600': currentCity.icon === 'sun',
                'bg-slate-100 text-slate-600': currentCity.icon === 'cloud',
                'bg-sky-100 text-sky-600': currentCity.icon === 'rain',
                'bg-blue-100 text-blue-600': currentCity.icon === 'snow',
                'bg-gray-100 text-gray-600': currentCity.icon === 'fog' || currentCity.icon === 'wind',
              }"
            >
              <component :is="getWeatherIcon(currentCity.icon)" class="w-7 h-7" />
            </div>
            <div>
              <div class="flex items-center gap-2">
                <h2 class="text-lg font-bold text-slate-800">{{ currentCity.name }}</h2>
                <BadgeTag variant="info" size="sm">{{ currentCity.condition }}</BadgeTag>
              </div>
              <p class="text-sm text-slate-500 mt-0.5">{{ currentCity.summary }}</p>
            </div>
          </div>
          <div class="flex items-center gap-3">
            <div class="text-right">
              <div class="text-3xl font-bold text-slate-800 tabular-nums">
                {{ currentCity.temperature }}
                <span class="text-lg font-normal text-slate-500">°C</span>
              </div>
            </div>
            <component
              :is="isExpanded ? ChevronUp : ChevronDown"
              class="w-5 h-5 text-slate-400"
            />
          </div>
        </div>
      </div>

      <!-- 展开态 -->
      <Transition name="expand">
        <div v-show="isExpanded" class="mt-5 space-y-5">
          <!-- 搜索 + 热门城市 -->
          <div class="space-y-3">
            <div class="relative">
              <Search class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                v-model="searchQuery"
                type="text"
                placeholder="搜索城市..."
                class="w-full h-10 pl-9 pr-4 rounded-xl bg-white/60 border border-slate-200/60 text-sm text-slate-700 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-400/40 focus:border-sky-300"
              />
            </div>

            <!-- 搜索结果 -->
            <div v-if="filteredCities.length > 0" class="flex flex-wrap gap-2">
              <button
                v-for="city in filteredCities"
                :key="city.id"
                class="px-3 py-1.5 rounded-lg text-xs font-medium bg-white/80 border border-slate-200/60 text-slate-600 hover:bg-sky-50 hover:border-sky-200 hover:text-sky-600 transition-all"
                @click="selectCity(city.id)"
              >
                {{ city.name }}
              </button>
            </div>

            <div class="flex items-center gap-2 flex-wrap">
              <span class="text-xs text-slate-500 shrink-0">热门城市:</span>
              <button
                v-for="cid in hotCities"
                :key="cid"
                class="px-2.5 py-1 rounded-lg text-xs font-medium transition-all"
                :class="
                  currentCityId === cid
                    ? 'bg-sky-500 text-white shadow-sm'
                    : 'bg-white/80 border border-slate-200/60 text-slate-600 hover:bg-sky-50 hover:border-sky-200 hover:text-sky-600'
                "
                @click="selectCity(cid)"
              >
                {{ MOCK_WEATHER_CITIES.find(c => c.id === cid)?.name || cid }}
              </button>
              <button
                class="ml-auto inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-white/80 border border-slate-200/60 text-slate-600 hover:bg-violet-50 hover:border-violet-200 hover:text-violet-600 transition-all"
                :disabled="locating"
                @click.stop="locateCity"
              >
                <MapPin class="w-3.5 h-3.5" />
                {{ locating ? '定位中...' : '定位当前城市' }}
              </button>
            </div>
          </div>

          <!-- 详细指标 -->
          <div class="grid grid-cols-2 md:grid-cols-5 gap-3">
            <div class="flex items-center gap-2 px-3 py-2.5 rounded-xl bg-white/50">
              <Droplets class="w-4 h-4 text-sky-500 shrink-0" />
              <div>
                <div class="text-xs text-slate-500">湿度</div>
                <div class="text-sm font-semibold text-slate-700">{{ currentCity.humidity }}%</div>
              </div>
            </div>
            <div class="flex items-center gap-2 px-3 py-2.5 rounded-xl bg-white/50">
              <Wind class="w-4 h-4 text-teal-500 shrink-0" />
              <div>
                <div class="text-xs text-slate-500">风速</div>
                <div class="text-sm font-semibold text-slate-700">{{ currentCity.windSpeed }} km/h</div>
              </div>
            </div>
            <div class="flex items-center gap-2 px-3 py-2.5 rounded-xl bg-white/50">
              <Thermometer class="w-4 h-4 text-orange-500 shrink-0" />
              <div>
                <div class="text-xs text-slate-500">体感温度</div>
                <div class="text-sm font-semibold text-slate-700">{{ currentCity.feelsLike }}°C</div>
              </div>
            </div>
            <div class="flex items-center gap-2 px-3 py-2.5 rounded-xl bg-white/50">
              <WindIcon class="w-4 h-4 text-indigo-500 shrink-0" />
              <div>
                <div class="text-xs text-slate-500">风向</div>
                <div class="text-sm font-semibold text-slate-700">{{ currentCity.windDirection }}</div>
              </div>
            </div>
            <div class="flex items-center gap-2 px-3 py-2.5 rounded-xl bg-white/50">
              <Shield class="w-4 h-4 shrink-0" :class="{
                'text-emerald-500': currentCity.aqi < 100,
                'text-amber-500': currentCity.aqi >= 100 && currentCity.aqi < 150,
                'text-orange-500': currentCity.aqi >= 150 && currentCity.aqi < 200,
                'text-rose-500': currentCity.aqi >= 200,
              }" />
              <div>
                <div class="text-xs text-slate-500">AQI</div>
                <div class="text-sm font-semibold text-slate-700">{{ currentCity.aqi }} {{ currentCity.aqiLevel }}</div>
              </div>
            </div>
          </div>

          <!-- 未来5天预报 -->
          <div>
            <h3 class="text-sm font-semibold text-slate-700 mb-3">未来5天预报</h3>
            <div class="grid grid-cols-5 gap-2">
              <div
                v-for="day in currentCity.forecast"
                :key="day.id"
                class="flex flex-col items-center gap-1.5 py-3 rounded-xl bg-white/40"
              >
                <span class="text-xs text-slate-500">{{ day.date }}</span>
                <component
                  :is="getWeatherIcon(day.icon)"
                  class="w-5 h-5"
                  :class="{
                    'text-amber-500': day.icon === 'sun',
                    'text-slate-500': day.icon === 'cloud',
                    'text-sky-500': day.icon === 'rain',
                    'text-blue-400': day.icon === 'snow',
                  }"
                />
                <div class="text-xs font-semibold text-slate-700 tabular-nums">
                  {{ day.highTemp }}° / {{ day.lowTemp }}°
                </div>
              </div>
            </div>
          </div>
        </div>
      </Transition>
    </GlassCard>

    <!-- Toast -->
    <Transition name="fade">
      <div
        v-if="toastMsg"
        class="fixed top-20 left-1/2 -translate-x-1/2 px-4 py-2 rounded-xl bg-slate-800/90 text-white text-sm backdrop-blur-md shadow-xl z-50"
      >
        {{ toastMsg }}
      </div>
    </Transition>
  </div>
</template>

<style scoped>
.expand-enter-active,
.expand-leave-active {
  transition: all 0.3s ease;
  overflow: hidden;
}
.expand-enter-from,
.expand-leave-to {
  opacity: 0;
  max-height: 0;
  margin-top: 0;
}
.expand-enter-to,
.expand-leave-from {
  opacity: 1;
  max-height: 600px;
}
.slide-fade-enter-active,
.slide-fade-leave-active {
  transition: all 0.3s ease;
}
.slide-fade-enter-from,
.slide-fade-leave-to {
  opacity: 0;
  transform: translateY(-8px);
}
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
