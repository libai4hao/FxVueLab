// EXPORTS: IWeatherForecastDay, IWeatherCity, MOCK_WEATHER_CITIES
export interface IWeatherForecastDay {
  id: string
  date: string
  condition: string
  icon: string
  highTemp: number
  lowTemp: number
}

export interface IWeatherCity {
  id: string
  name: string
  temperature: number
  condition: string
  icon: string
  summary: string
  humidity: number
  windSpeed: number
  windDirection: string
  feelsLike: number
  aqi: number
  aqiLevel: string
  forecast: IWeatherForecastDay[]
}

export const MOCK_WEATHER_CITIES: IWeatherCity[] = [
  {
    id: 'shanghai',
    name: '上海',
    temperature: 26,
    condition: '多云',
    icon: 'cloud',
    summary: '多云转晴，适宜出行',
    humidity: 65,
    windSpeed: 12,
    windDirection: '东南风',
    feelsLike: 28,
    aqi: 72,
    aqiLevel: '良',
    forecast: [
      { id: 'd1', date: '今天', condition: '多云', icon: 'cloud', highTemp: 28, lowTemp: 20 },
      { id: 'd2', date: '明天', condition: '晴', icon: 'sun', highTemp: 30, lowTemp: 21 },
      { id: 'd3', date: '周三', condition: '小雨', icon: 'rain', highTemp: 25, lowTemp: 19 },
      { id: 'd4', date: '周四', condition: '阴', icon: 'cloud', highTemp: 24, lowTemp: 18 },
      { id: 'd5', date: '周五', condition: '晴', icon: 'sun', highTemp: 27, lowTemp: 20 },
    ],
  },
  {
    id: 'beijing',
    name: '北京',
    temperature: 35,
    condition: '晴',
    icon: 'sun',
    summary: '持续高温，注意防暑',
    humidity: 40,
    windSpeed: 8,
    windDirection: '西北风',
    feelsLike: 38,
    aqi: 120,
    aqiLevel: '轻度污染',
    forecast: [
      { id: 'd1', date: '今天', condition: '晴', icon: 'sun', highTemp: 36, lowTemp: 24 },
      { id: 'd2', date: '明天', condition: '晴', icon: 'sun', highTemp: 35, lowTemp: 23 },
      { id: 'd3', date: '周三', condition: '多云', icon: 'cloud', highTemp: 33, lowTemp: 22 },
      { id: 'd4', date: '周四', condition: '雷阵雨', icon: 'rain', highTemp: 29, lowTemp: 21 },
      { id: 'd5', date: '周五', condition: '晴', icon: 'sun', highTemp: 32, lowTemp: 22 },
    ],
  },
  {
    id: 'guangzhou',
    name: '广州',
    temperature: 32,
    condition: '雷阵雨',
    icon: 'rain',
    summary: '午后雷阵雨，出门带伞',
    humidity: 85,
    windSpeed: 15,
    windDirection: '南风',
    feelsLike: 36,
    aqi: 45,
    aqiLevel: '优',
    forecast: [
      { id: 'd1', date: '今天', condition: '雷阵雨', icon: 'rain', highTemp: 33, lowTemp: 26 },
      { id: 'd2', date: '明天', condition: '中雨', icon: 'rain', highTemp: 30, lowTemp: 25 },
      { id: 'd3', date: '周三', condition: '多云', icon: 'cloud', highTemp: 32, lowTemp: 26 },
      { id: 'd4', date: '周四', condition: '晴', icon: 'sun', highTemp: 34, lowTemp: 27 },
      { id: 'd5', date: '周五', condition: '多云', icon: 'cloud', highTemp: 33, lowTemp: 26 },
    ],
  },
  {
    id: 'shenzhen',
    name: '深圳',
    temperature: 30,
    condition: '多云',
    icon: 'cloud',
    summary: '多云转晴，湿度较高',
    humidity: 78,
    windSpeed: 10,
    windDirection: '东风',
    feelsLike: 34,
    aqi: 58,
    aqiLevel: '良',
    forecast: [
      { id: 'd1', date: '今天', condition: '多云', icon: 'cloud', highTemp: 31, lowTemp: 25 },
      { id: 'd2', date: '明天', condition: '晴', icon: 'sun', highTemp: 32, lowTemp: 26 },
      { id: 'd3', date: '周三', condition: '阵雨', icon: 'rain', highTemp: 29, lowTemp: 24 },
      { id: 'd4', date: '周四', condition: '阴', icon: 'cloud', highTemp: 28, lowTemp: 23 },
      { id: 'd5', date: '周五', condition: '晴', icon: 'sun', highTemp: 30, lowTemp: 24 },
    ],
  },
  {
    id: 'hangzhou',
    name: '杭州',
    temperature: 24,
    condition: '阴',
    icon: 'cloud',
    summary: '阴天有雾，能见度较低',
    humidity: 82,
    windSpeed: 6,
    windDirection: '东北风',
    feelsLike: 25,
    aqi: 95,
    aqiLevel: '良',
    forecast: [
      { id: 'd1', date: '今天', condition: '阴', icon: 'cloud', highTemp: 25, lowTemp: 18 },
      { id: 'd2', date: '明天', condition: '小雨', icon: 'rain', highTemp: 23, lowTemp: 17 },
      { id: 'd3', date: '周三', condition: '多云', icon: 'cloud', highTemp: 24, lowTemp: 17 },
      { id: 'd4', date: '周四', condition: '晴', icon: 'sun', highTemp: 26, lowTemp: 18 },
      { id: 'd5', date: '周五', condition: '晴', icon: 'sun', highTemp: 27, lowTemp: 19 },
    ],
  },
  {
    id: 'chengdu',
    name: '成都',
    temperature: 18,
    condition: '小雨',
    icon: 'rain',
    summary: '阴冷有小雨，注意保暖',
    humidity: 90,
    windSpeed: 8,
    windDirection: '北风',
    feelsLike: 15,
    aqi: 68,
    aqiLevel: '良',
    forecast: [
      { id: 'd1', date: '今天', condition: '小雨', icon: 'rain', highTemp: 19, lowTemp: 13 },
      { id: 'd2', date: '明天', condition: '阴', icon: 'cloud', highTemp: 18, lowTemp: 12 },
      { id: 'd3', date: '周三', condition: '多云', icon: 'cloud', highTemp: 20, lowTemp: 13 },
      { id: 'd4', date: '周四', condition: '晴', icon: 'sun', highTemp: 22, lowTemp: 14 },
      { id: 'd5', date: '周五', condition: '多云', icon: 'cloud', highTemp: 21, lowTemp: 14 },
    ],
  },
]