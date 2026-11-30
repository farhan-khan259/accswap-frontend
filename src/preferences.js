export const defaultRates = Object.freeze({ USD: 1 })
export const currencies = ['USD']
export const themes = ['light', 'dark', 'system']

export function readPreference(name, values, fallback) {
  try {
    const value = localStorage.getItem('accswap.' + name)
    return values.includes(value) ? value : fallback
  } catch {
    return fallback
  }
}

export function savePreference(name, value) {
  try {
    localStorage.setItem('accswap.' + name, value)
  } catch {}
}

export function displayAmount(cents) {
  const amount = Math.round(Number(cents)) / 100
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: Number.isInteger(amount) ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(amount)
}
