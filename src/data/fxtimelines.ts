// EXPORTS: IFxTimeline, IFxNewsItem, MOCK_FX_TIMELINES
export interface IFxNewsItem {
  id: string
  dayOffset: number
  title: string
  summary: string
  source: string
  impact: 'bullish' | 'bearish' | 'neutral'
}

export interface IFxTimeline {
  id: string
  name: string
  description: string
  marketStatus: string
  durationDays: number
  volatility: number
  trend: number
  startDate: string
  endDate: string
  keyNews: IFxNewsItem[]
}

export const MOCK_FX_TIMELINES: IFxTimeline[] = [
  {
    id: '1',
    name: '当前时间线',
    description: '当前市场中性震荡，汇率波动平缓，适合新手练习',
    marketStatus: '中性',
    durationDays: 365,
    volatility: 0.005,
    trend: 0,
    startDate: '2025-10-24',
    endDate: '2026-10-24',
    keyNews: [
      { id: 'n1', dayOffset: 30, title: '美联储维持利率不变', summary: '符合市场预期，美元小幅波动', source: '路透社', impact: 'neutral' },
      { id: 'n2', dayOffset: 90, title: '美国CPI超预期', summary: '通胀回升引发加息担忧', source: '彭博社', impact: 'bullish' },
      { id: 'n3', dayOffset: 180, title: '欧央行降息', summary: '欧元走弱，美元指数走强', source: '华尔街见闻', impact: 'bearish' },
      { id: 'n4', dayOffset: 270, title: '全球经济放缓', summary: '避险情绪升温，日元走强', source: '金融时报', impact: 'neutral' },
      { id: 'n5', dayOffset: 330, title: '年末资金回流', summary: '美元季节性走强', source: '财新', impact: 'bullish' },
    ],
  },
  {
    id: '2',
    name: 'FX战士',
    description: '2008金融危机时期，市场高波动偏空，风险极高',
    marketStatus: '高波动',
    durationDays: 540,
    volatility: 0.02,
    trend: -0.3,
    startDate: '2007-03-01',
    endDate: '2008-08-22',
    keyNews: [
      { id: 'n1', dayOffset: 60, title: '次贷危机爆发', summary: '美国次级抵押贷款市场崩溃', source: '华尔街日报', impact: 'bearish' },
      { id: 'n2', dayOffset: 180, title: '贝尔斯登被收购', summary: '美联储紧急救助，市场恐慌加剧', source: '路透社', impact: 'bearish' },
      { id: 'n3', dayOffset: 300, title: '雷曼兄弟破产', summary: '史上最大破产案，全球金融海啸', source: '彭博社', impact: 'bearish' },
      { id: 'n4', dayOffset: 400, title: 'TARP救助计划', summary: '美国政府7000亿救市，市场短暂反弹', source: '金融时报', impact: 'bullish' },
      { id: 'n5', dayOffset: 500, title: '全球央行联手降息', summary: '多国同步降息应对危机', source: '财新', impact: 'neutral' },
    ],
  },
  {
    id: '3',
    name: '趋势猎手',
    description: '2014-2015美元牛市趋势行情，趋势明确',
    marketStatus: '趋势',
    durationDays: 600,
    volatility: 0.008,
    trend: 0.6,
    startDate: '2013-06-01',
    endDate: '2015-01-22',
    keyNews: [
      { id: 'n1', dayOffset: 100, title: '美联储缩减QE', summary: '开始退出量化宽松，美元走强', source: '华尔街见闻', impact: 'bullish' },
      { id: 'n2', dayOffset: 250, title: '欧央行推出负利率', summary: '欧元区进入负利率时代', source: '路透社', impact: 'bullish' },
      { id: 'n3', dayOffset: 380, title: '油价暴跌', summary: '原油价格腰斩，加元走弱', source: '彭博社', impact: 'neutral' },
      { id: 'n4', dayOffset: 480, title: '瑞士央行取消汇率上限', summary: '瑞郎暴涨，市场巨震', source: '金融时报', impact: 'bearish' },
      { id: 'n5', dayOffset: 560, title: '欧央行QE落地', summary: '大规模购债计划启动，欧元承压', source: '财新', impact: 'bullish' },
    ],
  },
  {
    id: '4',
    name: '波动之王',
    description: '2020疫情极端波动时期，市场巨震，VIX爆表',
    marketStatus: '极端波动',
    durationDays: 450,
    volatility: 0.03,
    trend: -0.1,
    startDate: '2019-11-01',
    endDate: '2021-01-24',
    keyNews: [
      { id: 'n1', dayOffset: 90, title: '新冠疫情全球爆发', summary: '多国封城，全球金融市场恐慌性抛售', source: '路透社', impact: 'bearish' },
      { id: 'n2', dayOffset: 130, title: '美联储紧急降息至零', summary: '推出无限QE，美元流动性危机缓解', source: '华尔街见闻', impact: 'neutral' },
      { id: 'n3', dayOffset: 180, title: '原油期货跌至负值', summary: 'WTI原油5月合约结算价-37.63美元，史上首次', source: '彭博社', impact: 'bearish' },
      { id: 'n4', dayOffset: 280, title: '疫苗研发突破', summary: '辉瑞疫苗有效率超90%，风险资产大涨', source: '金融时报', impact: 'bullish' },
      { id: 'n5', dayOffset: 400, title: '民主党胜选+蓝色浪潮', summary: '大规模财政刺激预期升温，美元走弱', source: '财新', impact: 'bearish' },
    ],
  },
  {
    id: '5',
    name: '后疫情复苏',
    description: '2021-2022加息周期波动，通胀与紧缩博弈',
    marketStatus: '加息周期',
    durationDays: 720,
    volatility: 0.012,
    trend: 0.4,
    startDate: '2021-01-01',
    endDate: '2022-12-22',
    keyNews: [
      { id: 'n1', dayOffset: 100, title: '美国通胀开始走高', summary: 'CPI突破4%，市场开始担忧加息', source: '彭博社', impact: 'bullish' },
      { id: 'n2', dayOffset: 220, title: '美联储Taper信号', summary: '暗示将缩减购债规模，美元走强', source: '华尔街见闻', impact: 'bullish' },
      { id: 'n3', dayOffset: 350, title: '首次加息落地', summary: '美联储启动本轮加息周期，加息25bp', source: '路透社', impact: 'bullish' },
      { id: 'n4', dayOffset: 480, title: '一次性加息75bp', summary: '通胀爆表，美联储超预期大幅加息', source: '金融时报', impact: 'bullish' },
      { id: 'n5', dayOffset: 650, title: '加息见顶预期升温', summary: 'CPI连续回落，市场押注加息尾声', source: '财新', impact: 'bearish' },
    ],
  },
]