// EXPORTS: IExchangeRate, MOCK_EXCHANGE_RATES
export interface IExchangeRate {
  id: string
  pair: string
  base: string
  quote: string
  rate: number
  change: number
  changePercent: number
  trend: 'up' | 'down'
}

export const MOCK_EXCHANGE_RATES: IExchangeRate[] = [
  {
    id: '1',
    pair: 'EUR/USD',
    base: 'EUR',
    quote: 'USD',
    rate: 1.0876,
    change: 0.0045,
    changePercent: 0.42,
    trend: 'up',
  },
  {
    id: '2',
    pair: 'USD/JPY',
    base: 'USD',
    quote: 'JPY',
    rate: 149.52,
    change: -0.38,
    changePercent: -0.25,
    trend: 'down',
  },
  {
    id: '3',
    pair: 'GBP/USD',
    base: 'GBP',
    quote: 'USD',
    rate: 1.2734,
    change: 0.0089,
    changePercent: 0.70,
    trend: 'up',
  },
  {
    id: '4',
    pair: 'USD/HKD',
    base: 'USD',
    quote: 'HKD',
    rate: 7.8123,
    change: 0.0012,
    changePercent: 0.02,
    trend: 'up',
  },
  {
    id: '5',
    pair: 'USD/CNY',
    base: 'USD',
    quote: 'CNY',
    rate: 7.2456,
    change: -0.0123,
    changePercent: -0.17,
    trend: 'down',
  },
  {
    id: '6',
    pair: 'AUD/USD',
    base: 'AUD',
    quote: 'USD',
    rate: 0.6612,
    change: 0.0034,
    changePercent: 0.52,
    trend: 'up',
  },
  {
    id: '7',
    pair: 'USD/CAD',
    base: 'USD',
    quote: 'CAD',
    rate: 1.3625,
    change: -0.0045,
    changePercent: -0.33,
    trend: 'down',
  },
  {
    id: '8',
    pair: 'EUR/JPY',
    base: 'EUR',
    quote: 'JPY',
    rate: 162.58,
    change: 1.25,
    changePercent: 0.77,
    trend: 'up',
  },
]