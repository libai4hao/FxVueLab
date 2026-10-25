// EXPORTS: IGoldPrice, MOCK_GOLD_PRICES
export interface IGoldPrice {
  id: string
  name: string
  price: number
  change: number
  changePercent: number
  open: number
  high: number
  low: number
  unit: string
}

export const MOCK_GOLD_PRICES: IGoldPrice[] = [
  {
    id: '1',
    name: '国际现货黄金',
    price: 2345.68,
    change: 12.35,
    changePercent: 0.53,
    open: 2333.33,
    high: 2352.10,
    low: 2328.50,
    unit: 'USD/盎司',
  },
  {
    id: '2',
    name: '人民币计价金价',
    price: 568.25,
    change: 3.42,
    changePercent: 0.61,
    open: 564.83,
    high: 570.10,
    low: 562.90,
    unit: '元/克',
  },
  {
    id: '3',
    name: '黄金T+D',
    price: 569.80,
    change: -1.25,
    changePercent: -0.22,
    open: 571.05,
    high: 573.50,
    low: 567.20,
    unit: '元/克',
  },
]