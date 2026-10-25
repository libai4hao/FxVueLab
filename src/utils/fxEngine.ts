import { FX_BASE_RATES } from '@/data/fx'
import type { IFxTimeline } from '@/data/fxtimelines'

/**
 * 基于时间线生成某一天某货币对的价格
 * 算法：基准价 * (1 + 趋势 * 进度 + 波动分量)
 * 波动分量用伪随机数（基于天+货币对种子），保证确定性
 */
export function generatePrice(
  pair: string,
  timeline: IFxTimeline,
  dayOffset: number,
  intraDaySeed = 0,
): number {
  const base = FX_BASE_RATES[pair] ?? 1
  const progress = Math.max(0, Math.min(1, dayOffset / timeline.durationDays))

  // 趋势分量
  const trendComponent = timeline.trend * progress * 0.3

  // 波动分量 - 确定性伪随机（基于 dayOffset + pair + intraDaySeed）
  const volatility = timeline.volatility
  const wave1 = Math.sin(dayOffset * 0.13 + pair.length * 0.7) * volatility * 0.6
  const wave2 = Math.sin(dayOffset * 0.37 + pair.charCodeAt(0) * 0.1) * volatility * 0.3
  const wave3 = Math.sin(dayOffset * 0.7 + intraDaySeed * 0.01) * volatility * 0.1

  // 新闻冲击：查找接近 dayOffset 的新闻，根据 impact 加冲击
  let newsImpact = 0
  for (const news of timeline.keyNews) {
    const dist = Math.abs(dayOffset - news.dayOffset)
    if (dist < 10) {
      const magnitude = (1 - dist / 10) * volatility * 2
      if (news.impact === 'bullish') newsImpact += magnitude
      else if (news.impact === 'bearish') newsImpact -= magnitude
    }
  }

  const totalChange = trendComponent + wave1 + wave2 + wave3 + newsImpact
  const price = base * (1 + totalChange)

  // 保证价格为正数且合理
  return Math.max(0.0001, price)
}

/**
 * 生成迷你走势图数据（给定点数）
 */
export function generateSparklineData(
  pair: string,
  timeline: IFxTimeline,
  endDay: number,
  points = 30,
): number[] {
  const data: number[] = []
  const step = 1 / points
  for (let i = points; i >= 1; i--) {
    const day = endDay - i * step * 7 // 过去7天
    data.push(generatePrice(pair, timeline, Math.max(0, day)))
  }
  return data
}

/**
 * 计算浮动盈亏
 * direction: buy = 做多基础货币，sell = 做空基础货币
 * 盈亏 = (现价 - 开仓价) * 数量 * 方向系数 * (报价货币/USD汇率估算)
 * 简化处理：所有盈亏以 USD 计价，对于非 USD 报价的货币对近似换算
 */
export function calcFloatingPnl(
  direction: 'buy' | 'sell',
  amount: number,
  openPrice: number,
  currentPrice: number,
  pair: string,
): number {
  const dir = direction === 'buy' ? 1 : -1
  const priceDiff = currentPrice - openPrice

  // 判断报价货币是否为 USD
  const quote = pair.split('/')[1]
  if (quote === 'USD') {
    // 直接报价：盈亏 = 价格差 * 数量
    return priceDiff * amount * dir
  } else {
    // 间接报价（如 USD/JPY）：盈亏 = 价格差 * 数量 / 现价 * 方向
    // 简化：按金额的比例计算
    return (priceDiff / openPrice) * amount * dir
  }
}

/**
 * 根据日偏移量和一天内的进度计算模拟时间
 */
export function calcSimTime(
  timeline: IFxTimeline,
  dayOffset: number,
  dayProgress = 0.5,
): Date {
  const start = new Date(timeline.startDate)
  const ms = start.getTime() + dayOffset * 86400000 + dayProgress * 86400000
  return new Date(ms)
}

/**
 * 计算时间线进度百分比
 */
export function calcTimelineProgress(timeline: IFxTimeline, dayOffset: number): number {
  return Math.max(0, Math.min(100, (dayOffset / timeline.durationDays) * 100))
}
