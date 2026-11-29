export const defaultRates = Object.freeze({ PKR: 280, INR: 95 })
export const currencies = ['USD', 'PKR', 'INR']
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

export function displayAmount(cents, currency = 'USD', rate = 1) {
  const amount = Math.round(Number(cents) * rate) / 100
  const locale =
    currency === 'INR' ? 'en-IN' : currency === 'PKR' ? 'en-PK' : 'en-US'
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    minimumFractionDigits: Number.isInteger(amount) ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(amount)
}
