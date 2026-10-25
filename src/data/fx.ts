// FX 持仓单
export interface IFxPosition {
  id: string
  pair: string
  direction: 'buy' | 'sell'
  amount: number
  openPrice: number
  currentPrice: number
  floatingPnL: number
  openTime: string
}

// 交易历史记录
export interface IFxTradeHistory {
  id: string
  pair: string
  direction: 'buy' | 'sell'
  amount: number
  openPrice: number
  closePrice: number
  pnl: number
  openTime: string
  closeTime: string
}

// 贷款记录
export interface IFxLoan {
  id: string
  principal: number
  rate: number
  totalDue: number
  borrowTime: string
}

// 战报记录
export interface IFxSimRecord {
  id: string
  timeline: string
  startSimTime: string
  endSimTime: string
  startRealTime: string
  endRealTime: string
  initialCapital: number
  finalValue: number
  totalReturn: number
  totalPnL: number
  tradeCount: number
  winRate: number
  maxDrawdown: number
  endReason: 'manual' | 'margin_call' | 'timeline_end' | 'reach_end'
}

// 音乐曲目
export interface IFxMusicTrack {
  id: string
  name: string
  mood: string
}

// 货币对基准汇率（用于价格生成的起始点）
export const FX_BASE_RATES: Record<string, number> = {
  'EUR/USD': 1.0876,
  'USD/JPY': 149.52,
  'GBP/USD': 1.2734,
  'USD/HKD': 7.8123,
  'USD/CNY': 7.2456,
  'AUD/USD': 0.6612,
  'USD/CAD': 1.3625,
  'EUR/JPY': 162.58,
}

// 可用货币对列表
export const FX_PAIRS = [
  'EUR/USD',
  'USD/JPY',
  'GBP/USD',
  'USD/HKD',
  'USD/CNY',
  'AUD/USD',
  'USD/CAD',
]

// 音乐曲目列表
export const FX_MUSIC_TRACKS: IFxMusicTrack[] = [
  { id: 'deepspace', name: '深空氛围', mood: 'ambient' },
  { id: 'neon', name: '霓虹战场', mood: 'electronic' },
  { id: 'quiet', name: '静谧时光', mood: 'chill' },
  { id: 'heartbeat', name: '心跳加速', mood: 'drum' },
  { id: 'lofi', name: '午后Lofi', mood: 'lofi' },
]

// 时间线对应默认音乐
export const TIMELINE_DEFAULT_MUSIC: Record<string, string> = {
  '1': 'quiet',
  '2': 'neon',
  '3': 'deepspace',
  '4': 'heartbeat',
  '5': 'lofi',
}

// 倍速选项
export const SPEED_OPTIONS = [
  { value: 1, label: '1x' },
  { value: 2, label: '2x' },
  { value: 5, label: '5x' },
  { value: 10, label: '10x' },
  { value: 30, label: '30x' },
  { value: 60, label: '60x' },
  { value: 365, label: '一眼一年' },
  { value: 1000, label: '一眼万年' },
]

// 时光机快捷节点
export const TIME_MACHINE_PRESETS = [
  { days: 7, label: '7天前' },
  { days: 15, label: '15天前' },
  { days: 30, label: '1个月前' },
  { days: 90, label: '3个月前' },
  { days: 180, label: '半年前' },
  { days: 365, label: '1年前' },
  { days: 1825, label: '5年前' },
  { days: 3650, label: '10年前' },
]
