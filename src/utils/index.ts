import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatNumber(n: number, digits = 2): string {
  return n.toLocaleString('en-US', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  })
}

export function formatCurrency(n: number, symbol = '$', digits = 2): string {
  return symbol + formatNumber(n, digits)
}

export function formatPercent(n: number, digits = 2): string {
  const sign = n > 0 ? '+' : ''
  return sign + n.toFixed(digits) + '%'
}

export function formatDateCN(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date
  return `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日`
}

export function formatDateTimeCN(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date
  const hh = String(d.getHours()).padStart(2, '0')
  const mm = String(d.getMinutes()).padStart(2, '0')
  return `${formatDateCN(d)} ${hh}:${mm}`
}

export function formatDateTimeISO(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`
}

// localStorage 封装（按应用名前缀隔离）
const APP_PREFIX = 'guzr_'

export const storage = {
  get<T>(key: string, fallback: T): T {
    try {
      const raw = localStorage.getItem(APP_PREFIX + key)
      if (raw === null) return fallback
      return JSON.parse(raw) as T
    } catch {
      return fallback
    }
  },
  set(key: string, value: unknown) {
    try {
      localStorage.setItem(APP_PREFIX + key, JSON.stringify(value))
    } catch {
      // ignore
    }
  },
  remove(key: string) {
    try {
      localStorage.removeItem(APP_PREFIX + key)
    } catch {
      // ignore
    }
  },
}

// 生成随机 ID
export function uid(prefix = ''): string {
  return prefix + Math.random().toString(36).slice(2, 10) + Date.now().toString(36)
}
