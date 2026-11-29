import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { IFxPosition, IFxTradeHistory, IFxLoan, IFxSimRecord } from '@/data/fx'
import { FX_PAIRS, TIMELINE_DEFAULT_MUSIC } from '@/data/fx'
import { MOCK_FX_TIMELINES, type IFxTimeline, type IFxNewsItem } from '@/data/fxtimelines'
import {
  generatePrice,
  generateSparklineData,
  calcFloatingPnl,
  calcSimTime,
  calcTimelineProgress,
} from '@/utils/fxEngine'
import { storage, uid } from '@/utils/index'
import { FxMusicEngine, fxMusic } from '@/utils/fxMusic'

const RECORDS_KEY = 'fx_records'
const MUSIC_PREF_KEY = 'fx_music_pref'

// 模拟状态
type SimStatus = 'idle' | 'running' | 'paused' | 'ended'

export const useFxStore = defineStore('fx', () => {
  // ========== 时间线相关 ==========
  const allTimelines = ref<IFxTimeline[]>(MOCK_FX_TIMELINES)
  const currentTimelineId = ref<string>('1')
  const dayOffset = ref<number>(365 - 7) // 默认从结束前7天开始（当前时间线）
  const dayProgress = ref<number>(0.5) // 一天内的进度 0~1

  const currentTimeline = computed<IFxTimeline>(() => {
    return allTimelines.value.find(t => t.id === currentTimelineId.value) || allTimelines.value[0]
  })

  const simTime = computed<Date>(() => {
    return calcSimTime(currentTimeline.value, dayOffset.value, dayProgress.value)
  })

  const timelineProgress = computed<number>(() => {
    return calcTimelineProgress(currentTimeline.value, dayOffset.value)
  })

  // ========== 模拟控制 ==========
  const status = ref<SimStatus>('idle')
  const speed = ref<number>(1)
  const initialCapital = ref<number>(10000)
  const isTimeMachine = ref<boolean>(false)
  const lastNormalDayOffset = ref<number>(365 - 7)

  // 真实时间记录
  const simStartRealTime = ref<string>('')
  const simStartSimTime = ref<string>('')

  // ========== 账户 ==========
  const balance = ref<number>(10000) // 可用余额
  const positions = ref<IFxPosition[]>([])
  const tradeHistory = ref<IFxTradeHistory[]>([])
  const loans = ref<IFxLoan[]>([])
  const peakValue = ref<number>(10000) // 峰值净值（用于最大回撤）
  const maxDrawdown = ref<number>(0)

  // 所有价格表（当前时间点各货币对价格）
  const prices = computed<Record<string, number>>(() => {
    const result: Record<string, number> = {}
    for (const pair of FX_PAIRS) {
      result[pair] = generatePrice(pair, currentTimeline.value, dayOffset.value, dayProgress.value * 1000)
    }
    return result
  })

  // 迷你走势图数据
  function getSparkline(pair: string): number[] {
    return generateSparklineData(pair, currentTimeline.value, dayOffset.value)
  }

  // 浮动盈亏总和
  const floatingPnL = computed<number>(() => {
    return positions.value.reduce((sum, p) => sum + p.floatingPnL, 0)
  })

  // 已实现盈亏
  const realizedPnL = computed<number>(() => {
    return tradeHistory.value.reduce((sum, t) => sum + t.pnl, 0)
  })

  // 贷款总额
  const totalLoanPrincipal = computed<number>(() => {
    return loans.value.reduce((sum, l) => sum + l.principal, 0)
  })

  const totalLoanDue = computed<number>(() => {
    return loans.value.reduce((sum, l) => sum + l.totalDue, 0)
  })

  // 净值 = 可用余额 + 持仓市值（本金 + 浮盈）- 贷款应还本息
  // 注意：持仓本金在开仓时已从 balance 扣除，这里必须加回来，否则下单瞬间就"亏损"
  const netValue = computed<number>(() => {
    const holdingValue = positions.value.reduce((sum, p) => sum + p.amount + p.floatingPnL, 0)
    return balance.value + holdingValue - totalLoanDue.value
  })

  // 总收益率
  const totalReturn = computed<number>(() => {
    return ((netValue.value - initialCapital.value) / initialCapital.value) * 100
  })

  // 胜率
  const winRate = computed<number>(() => {
    if (tradeHistory.value.length === 0) return 0
    const wins = tradeHistory.value.filter(t => t.pnl > 0).length
    return (wins / tradeHistory.value.length) * 100
  })

  // ========== 市场快讯 ==========
  const newsFeed = ref<IFxNewsItem[]>([])
  const publishedNewsIds = ref<Set<string>>(new Set())

  // ========== UI 通知 ==========
  const vibeTip = ref<string>('')
  const autoSettlement = ref<IFxSimRecord | null>(null)
  const currentPair = ref<string>('EUR/USD')

  function clearVibeTip() {
    vibeTip.value = ''
  }

  function clearAutoSettlement() {
    autoSettlement.value = null
  }

  function checkNews() {
    for (const news of currentTimeline.value.keyNews) {
      if (news.dayOffset <= dayOffset.value && !publishedNewsIds.value.has(news.id)) {
        publishedNewsIds.value.add(news.id)
        newsFeed.value.unshift(news)
        if (newsFeed.value.length > 5) {
          newsFeed.value.pop()
        }
      }
    }
  }

  // ========== 音乐 ==========
  // 只读一次偏好，避免 track / volume 两次 get 各自拿到不同的默认值
  const musicPrefInit = storage.get<{ track?: string; volume?: number }>(MUSIC_PREF_KEY, {})
  const currentTrackId = ref<string>(musicPrefInit.track ?? 'quiet')
  const musicVolume = ref<number>(typeof musicPrefInit.volume === 'number' ? musicPrefInit.volume : 0.3)
  const isMusicPlaying = ref<boolean>(false)
  const musicSupported = FxMusicEngine.isSupported()

  /** 切换播放状态；浏览器要求用户手势才能出声，所以只能由点击触发 */
  async function toggleMusic(): Promise<boolean> {
    if (isMusicPlaying.value) {
      stopMusic()
      return false
    }
    const started = await fxMusic.play(currentTrackId.value)
    isMusicPlaying.value = started
    return started
  }

  function stopMusic() {
    fxMusic.stop()
    isMusicPlaying.value = false
  }

  function setTrack(trackId: string) {
    currentTrackId.value = trackId
    storage.set(MUSIC_PREF_KEY, { track: trackId, volume: musicVolume.value })
    // 正在播放时切歌，音源跟着换
    if (isMusicPlaying.value) void fxMusic.play(trackId)
  }

  function setVolume(vol: number) {
    musicVolume.value = vol
    storage.set(MUSIC_PREF_KEY, { track: currentTrackId.value, volume: vol })
    fxMusic.setVolume(vol)
  }

  // ========== 战报 ==========
  const simRecords = ref<IFxSimRecord[]>(storage.get<IFxSimRecord[]>(RECORDS_KEY, []))

  function saveRecord(record: IFxSimRecord) {
    simRecords.value.unshift(record)
    storage.set(RECORDS_KEY, simRecords.value)
  }

  // ========== 时间线切换 ==========
  function switchTimeline(timelineId: string) {
    if (status.value === 'running' || status.value === 'paused') {
      // 运行中不允许切换时间线
      return false
    }
    currentTimelineId.value = timelineId
    const tl = allTimelines.value.find(t => t.id === timelineId)
    if (tl) {
      // 虚拟时间线从倒数第7天开始
      dayOffset.value = tl.durationDays - 7
      dayProgress.value = 0.5
      isTimeMachine.value = false
    }
    // 切换时间线自动换对应音乐；正在播放时音源一起换
    const defaultMusic = TIMELINE_DEFAULT_MUSIC[timelineId]
    if (defaultMusic) {
      currentTrackId.value = defaultMusic
      if (isMusicPlaying.value) void fxMusic.play(defaultMusic)
    }
    if (tl) {
      vibeTip.value = `进入${tl.name}时间线 · 专属背景音乐${isMusicPlaying.value ? '已切换' : '待开启'}`
    }
    // 重置状态
    resetSim()
    return true
  }

  // ========== 时光机 ==========
  // 时间点位变化后，新闻流要按新日期重建，否则会留着"未来"的快讯
  function syncNewsToTime() {
    publishedNewsIds.value = new Set()
    newsFeed.value = []
    checkNews()
  }

  function goToTimeMachine(daysAgo: number) {
    const targetDay = currentTimeline.value.durationDays - daysAgo
    if (targetDay < 0 || targetDay >= currentTimeline.value.durationDays) {
      return false
    }
    // 记录当前位置
    if (!isTimeMachine.value) {
      lastNormalDayOffset.value = dayOffset.value
    }
    dayOffset.value = targetDay
    dayProgress.value = 0.5
    isTimeMachine.value = true
    // 重新计算持仓浮动盈亏 + 同步快讯
    recalcPositions()
    syncNewsToTime()
    return true
  }

  function exitTimeMachine() {
    dayOffset.value = lastNormalDayOffset.value
    isTimeMachine.value = false
    recalcPositions()
    syncNewsToTime()
  }

  // ========== 模拟控制 ==========
  function startSim() {
    if (status.value === 'running') return
    if (dayOffset.value <= 0 || dayOffset.value >= currentTimeline.value.durationDays) {
      return false // 无效时间节点
    }

    // 重置账户
    balance.value = initialCapital.value
    positions.value = []
    tradeHistory.value = []
    loans.value = []
    peakValue.value = initialCapital.value
    maxDrawdown.value = 0
    newsFeed.value = []
    publishedNewsIds.value = new Set()

    simStartRealTime.value = new Date().toISOString()
    simStartSimTime.value = simTime.value.toISOString()

    status.value = 'running'
    checkNews()
    return true
  }

  function pauseSim() {
    if (status.value === 'running') {
      status.value = 'paused'
    }
  }

  function resumeSim() {
    if (status.value === 'paused') {
      status.value = 'running'
    }
  }

  function endSim(reason: 'manual' | 'margin_call' | 'timeline_end' | 'reach_end') {
    if (status.value === 'idle' || status.value === 'ended') return

    // 平仓所有持仓
    for (const pos of [...positions.value]) {
      closePosition(pos.id, true)
    }

    // 清偿虚拟银行贷款（本金 + 利息），清完负债归零
    const loanDue = totalLoanDue.value
    if (loanDue > 0) {
      balance.value -= loanDue
      loans.value = []
    }

    const endRealTime = new Date().toISOString()
    const record: IFxSimRecord = {
      id: uid('sim_'),
      timeline: currentTimeline.value.name,
      startSimTime: simStartSimTime.value,
      endSimTime: simTime.value.toISOString(),
      startRealTime: simStartRealTime.value,
      endRealTime,
      initialCapital: initialCapital.value,
      finalValue: netValue.value,
      totalReturn: totalReturn.value,
      totalPnL: netValue.value - initialCapital.value,
      tradeCount: tradeHistory.value.length,
      winRate: winRate.value,
      maxDrawdown: maxDrawdown.value,
      endReason: reason,
    }
    saveRecord(record)

    status.value = 'ended'
    return record
  }

  function resetSim() {
    status.value = 'idle'
    balance.value = initialCapital.value
    positions.value = []
    tradeHistory.value = []
    loans.value = []
    peakValue.value = initialCapital.value
    maxDrawdown.value = 0
    newsFeed.value = []
    publishedNewsIds.value = new Set()
    simStartRealTime.value = ''
    simStartSimTime.value = ''
    // 回到时间线起点（倒数第 7 天），否则走到终点后 dayOffset 卡在 durationDays 上，
    // startSim 的越界守卫会直接 return false，"再来一局"点了没反应
    isTimeMachine.value = false
    dayOffset.value = Math.max(0, currentTimeline.value.durationDays - 7)
    dayProgress.value = 0.5
    lastNormalDayOffset.value = dayOffset.value
  }

  function reachEnd() {
    dayOffset.value = currentTimeline.value.durationDays - 0.001
    dayProgress.value = 0.999
    recalcPositions()
    return endSim('reach_end')
  }

  // ========== 时间推进 ==========
  let animationFrameId: number | null = null
  let lastTickTime = 0

  function tick(deltaMs: number) {
    if (status.value !== 'running') return

    // 计算推进多少天：speed 表示 1 秒现实 = speed 天
    const daysDelta = (deltaMs / 1000) * speed.value * 0.1 // 调慢一点，speed=1 时约 10秒=1天
    dayOffset.value += daysDelta

    // 更新 dayProgress
    const dayFrac = dayOffset.value - Math.floor(dayOffset.value)
    dayProgress.value = dayFrac
    dayOffset.value = Math.floor(dayOffset.value) + dayFrac

    // 重新计算持仓
    recalcPositions()

    // 检查新闻
    checkNews()

    // 更新峰值和回撤
    if (netValue.value > peakValue.value) {
      peakValue.value = netValue.value
    }
    const dd = ((peakValue.value - netValue.value) / peakValue.value) * 100
    if (dd > maxDrawdown.value) {
      maxDrawdown.value = dd
    }

    // 爆仓检测
    if (netValue.value <= initialCapital.value * 0.1) {
      const record = endSim('margin_call')
      if (record) {
        autoSettlement.value = record
      }
      return
    }

    // 时间线走完
    if (dayOffset.value >= currentTimeline.value.durationDays) {
      dayOffset.value = currentTimeline.value.durationDays
      const record = endSim('timeline_end')
      if (record) {
        autoSettlement.value = record
      }
    }
  }

  function recalcPositions() {
    for (const pos of positions.value) {
      pos.currentPrice = prices.value[pos.pair] || pos.openPrice
      pos.floatingPnL = calcFloatingPnl(pos.direction, pos.amount, pos.openPrice, pos.currentPrice, pos.pair)
    }
  }

  // 模拟循环（由组件调用启动）
  function startLoop() {
    if (animationFrameId !== null) return
    lastTickTime = performance.now()

    const loop = (now: number) => {
      const delta = now - lastTickTime
      lastTickTime = now
      tick(delta)
      if (status.value === 'running') {
        animationFrameId = requestAnimationFrame(loop)
      } else {
        animationFrameId = null
      }
    }
    animationFrameId = requestAnimationFrame(loop)
  }

  function stopLoop() {
    if (animationFrameId !== null) {
      cancelAnimationFrame(animationFrameId)
      animationFrameId = null
    }
  }

  // ========== 交易 ==========
  function openPosition(pair: string, direction: 'buy' | 'sell', amount: number): boolean {
    if (status.value !== 'running') return false
    if (amount <= 0) return false

    const price = prices.value[pair]
    if (!price) return false

    // 计算所需保证金（简化：全额保证金）
    const cost = amount

    if (cost > balance.value) {
      return false // 余额不足
    }

    const position: IFxPosition = {
      id: uid('pos_'),
      pair,
      direction,
      amount,
      openPrice: price,
      currentPrice: price,
      floatingPnL: 0,
      openTime: simTime.value.toISOString(),
    }

    balance.value -= cost
    positions.value.push(position)
    currentPair.value = pair
    return true
  }

  function closePosition(positionId: string, silent = false): boolean {
    const idx = positions.value.findIndex(p => p.id === positionId)
    if (idx === -1) return false

    const pos = positions.value[idx]
    // 用当前时刻价格平仓，避免使用上一帧 recalcPositions 留下的滞后价格
    const closePrice = prices.value[pos.pair] ?? pos.currentPrice
    const finalPnl = calcFloatingPnl(pos.direction, pos.amount, pos.openPrice, closePrice, pos.pair)

    // 归还本金 + 盈亏
    balance.value += pos.amount + finalPnl

    const history: IFxTradeHistory = {
      id: uid('trade_'),
      pair: pos.pair,
      direction: pos.direction,
      amount: pos.amount,
      openPrice: pos.openPrice,
      closePrice: closePrice,
      pnl: finalPnl,
      openTime: pos.openTime,
      closeTime: simTime.value.toISOString(),
    }
    tradeHistory.value.push(history)
    positions.value.splice(idx, 1)

    return true
  }

  function closeAllPositions(): boolean {
    if (positions.value.length === 0) return false
    const ids = positions.value.map(p => p.id)
    for (const id of ids) {
      closePosition(id)
    }
    return true
  }

  function allInBuy(pair: string): boolean {
    if (status.value !== 'running') return false
    if (balance.value <= 0) return false
    return openPosition(pair, 'buy', balance.value)
  }

  function allInSell(): boolean {
    return closeAllPositions()
  }

  // ========== 贷款 ==========
  function takeLoan(amount: number): boolean {
    if (status.value !== 'running') return false
    if (amount <= 0) return false

    const rate = 0.08
    const totalDue = amount * (1 + rate)

    const loan: IFxLoan = {
      id: uid('loan_'),
      principal: amount,
      rate,
      totalDue,
      borrowTime: simTime.value.toISOString(),
    }
    loans.value.push(loan)
    balance.value += amount
    return true
  }

  // ========== 初始化 ==========
  function init() {
    // 从 storage 恢复战报
    simRecords.value = storage.get<IFxSimRecord[]>(RECORDS_KEY, [])
    const pref = storage.get<{ track?: string; volume?: number }>(MUSIC_PREF_KEY, {})
    currentTrackId.value = pref.track ?? currentTrackId.value
    musicVolume.value = typeof pref.volume === 'number' ? pref.volume : musicVolume.value
    // 音量要同步给音频引擎（此时还没播放，只记下增益）
    fxMusic.setVolume(musicVolume.value)
  }

  return {
    // state
    allTimelines,
    currentTimelineId,
    dayOffset,
    dayProgress,
    status,
    speed,
    initialCapital,
    isTimeMachine,
    lastNormalDayOffset,
    simStartRealTime,
    simStartSimTime,
    balance,
    positions,
    tradeHistory,
    loans,
    peakValue,
    maxDrawdown,
    newsFeed,
    currentTrackId,
    musicVolume,
    isMusicPlaying,
    musicSupported,
    simRecords,
    vibeTip,
    autoSettlement,
    currentPair,
    // computed
    currentTimeline,
    simTime,
    timelineProgress,
    prices,
    floatingPnL,
    realizedPnL,
    totalLoanPrincipal,
    totalLoanDue,
    netValue,
    totalReturn,
    winRate,
    // methods
    getSparkline,
    switchTimeline,
    goToTimeMachine,
    exitTimeMachine,
    startSim,
    pauseSim,
    resumeSim,
    endSim,
    resetSim,
    reachEnd,
    startLoop,
    stopLoop,
    tick,
    recalcPositions,
    openPosition,
    closePosition,
    closeAllPositions,
    allInBuy,
    allInSell,
    takeLoan,
    setTrack,
    setVolume,
    toggleMusic,
    stopMusic,
    init,
    checkNews,
    clearVibeTip,
    clearAutoSettlement,
  }
})
