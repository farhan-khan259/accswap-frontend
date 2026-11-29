try {
  const saved = localStorage.getItem('accswap.theme')
  const system = window.matchMedia('(prefers-color-scheme: dark)')
  document.documentElement.dataset.theme = ['light', 'dark'].includes(saved)
    ? saved
    : system.matches
      ? 'dark'
      : 'light'
} catch {}
