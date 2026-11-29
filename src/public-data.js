export const publicOnly =
  import.meta.env.VITE_PUBLIC_ONLY === 'true' ||
  (import.meta.env.PROD && import.meta.env.VITE_PUBLIC_ONLY !== 'false')

export const publicSite = {
  siteName: 'Accswap',
  headline: 'Find a channel worth building on.',
  tagline:
    'Browse example YouTube, Facebook, and TikTok listings and learn about Accswap. Accounts and transactions are not enabled in this preview.',
  enabledPlatforms: ['youtube', 'facebook', 'tiktok'],
  categories: [
    'Education',
    'Entertainment',
    'Food',
    'Finance',
    'Gaming',
    'Lifestyle',
    'Music',
    'Outdoors',
    'Technology',
  ],
  fees: { standard: 5, verified: 4, reseller: 3, minimum: 100 },
  holdDays: 7,
  faqs: [
    {
      question: 'How do I buy a channel?',
      answer:
        'Browse public listings and compare channel details. Buying and messaging will be available when the marketplace launches.',
    },
    {
      question: 'How are listings reviewed?',
      answer:
        'Listings go through an ownership review before they can be published.',
    },
    {
      question: 'Can I create an account?',
      answer:
        'Account and marketplace features are not available in this frontend preview.',
    },
  ],
  methods: {},
  displayRates: { PKR: 280, INR: 95 },
  primaryColor: '#2563eb',
  accentColor: '#dbeafe',
  logo: null,
  heroImage: null,
  announcement: '',
  refundPolicy:
    'Marketplace transactions are not available in this frontend preview.',
  terms:
    'This site is a public frontend preview. Listings are examples and cannot be purchased.',
  privacy:
    'This frontend preview does not provide account or transaction features.',
  supportEmail: '',
  supportWhatsapp: '',
  supportTelegram: '',
}

const seller = {
  _id: 'accswap_examples',
  name: 'Accswap Examples',
  username: 'accswap_examples',
  bio: 'Example creator listings for the Accswap frontend preview.',
  kyc: 'unverified',
  tier: 'standard',
}

const examples = [
  {
    title: 'Trailcraft Stories',
    platform: 'youtube',
    category: 'Outdoors',
    audience: 84200,
    views: 4600000,
    videos: 148,
    price: 180000,
    revenue: 42000,
    monetization: 'monetized',
    channelAge: 48,
  },
  {
    title: 'Studio Circuit',
    platform: 'youtube',
    category: 'Technology',
    audience: 56800,
    views: 3200000,
    videos: 96,
    price: 129000,
    revenue: 27500,
    monetization: 'monetized',
    channelAge: 36,
  },
  {
    title: 'The Good Plate',
    platform: 'tiktok',
    category: 'Food',
    audience: 126000,
    views: 6500000,
    videos: 204,
    price: 95000,
    revenue: 18000,
    monetization: 'monetized',
    channelAge: 24,
  },
  {
    title: 'Respawn Room',
    platform: 'youtube',
    category: 'Gaming',
    audience: 31800,
    views: 1400000,
    videos: 124,
    price: 72000,
    revenue: 12600,
    monetization: 'monetized',
    channelAge: 30,
  },
  {
    title: 'City After Hours',
    platform: 'tiktok',
    category: 'Lifestyle',
    audience: 47500,
    views: 2100000,
    videos: 86,
    price: 64000,
    revenue: 9000,
    monetization: 'eligible',
    channelAge: 18,
  },
  {
    title: 'Clay & Form',
    platform: 'youtube',
    category: 'Lifestyle',
    audience: 19500,
    views: 760000,
    videos: 61,
    price: 48000,
    revenue: 6200,
    monetization: 'monetized',
    channelAge: 15,
  },
  {
    title: 'Weekend Trail Journal',
    platform: 'facebook',
    category: 'Outdoors',
    audience: 26300,
    views: 760000,
    videos: 82,
    price: 52000,
    revenue: 4800,
    monetization: 'eligible',
    channelAge: 20,
    featureImage: '/images/sample-1.webp',
  },
].map((item, index) => ({
  ...item,
  _id: String(index + 1).padStart(24, '0'),
  owner: seller._id,
  description:
    'Example listing for the Accswap public frontend preview. All figures are sample data; ownership and performance have not been verified.',
  featureImage: item.featureImage || '/images/sample-' + (index + 1) + '.webp',
  demoOnly: true,
  status: 'live',
  createdAt: new Date(Date.UTC(2026, 0, 6 - index)).toISOString(),
  verifiedAt: null,
  listingViews: 0,
  negotiable: index % 2 === 1,
  warning: false,
  copyright: false,
  strike: false,
  screenshots: [],
  language: 'English',
  audienceCountry: 'US',
  featured: index === 0,
}))

function filterListings(search) {
  let rows = [...examples]
  const q = search.get('q')?.trim().toLowerCase()
  const status = search.get('status') === 'sold' ? 'sold' : 'live'
  if (status === 'sold') rows = []
  if (search.has('platform'))
    rows = rows.filter((row) => row.platform === search.get('platform'))
  if (q) rows = rows.filter((row) => row.title.toLowerCase().includes(q))
  if (search.has('category'))
    rows = rows.filter((row) => row.category === search.get('category'))
  if (search.has('monetization'))
    rows = rows.filter((row) => row.monetization === search.get('monetization'))
  if (search.get('verifiedOnly') === '1') rows = []
  if (search.has('minAge'))
    rows = rows.filter((row) => row.channelAge >= Number(search.get('minAge')))
  if (search.has('country'))
    rows = rows.filter(
      (row) => row.audienceCountry === search.get('country').toUpperCase(),
    )
  if (search.has('language'))
    rows = rows.filter(
      (row) => row.language.toLowerCase() === search.get('language').toLowerCase(),
    )
  for (const [field, key] of [
    ['price', 'min'],
    ['audience', 'minAudience'],
    ['revenue', 'minRevenue'],
  ]) {
    if (search.has(key))
      rows = rows.filter((row) => row[field] >= Number(search.get(key)))
  }
  for (const [field, key] of [
    ['price', 'max'],
    ['audience', 'maxAudience'],
    ['revenue', 'maxRevenue'],
  ]) {
    if (search.has(key))
      rows = rows.filter((row) => row[field] <= Number(search.get(key)))
  }
  const sort = search.get('sort')
  if (sort === 'price_asc') rows.sort((a, b) => a.price - b.price)
  if (sort === 'price_desc') rows.sort((a, b) => b.price - a.price)
  if (sort === 'audience') rows.sort((a, b) => b.audience - a.audience)
  const total = rows.length
  const page = Math.max(1, Number(search.get('page')) || 1)
  return {
    items: rows.slice((page - 1) * 12, page * 12),
    total,
    page,
    pageSize: 12,
  }
}

export function getPublicData(path) {
  const url = new URL(path, window.location.origin)
  if (url.pathname === '/listings') return filterListings(url.searchParams)
  if (url.pathname === '/market-overview')
    return {
      available: examples.length,
      sold: 0,
      rating: 0,
      reviewsCount: 0,
      reviews: [],
    }
  const listingMatch = url.pathname.match(/^\/listings\/([^/]+)$/)
  if (listingMatch) {
    const row = examples.find((item) => item._id === listingMatch[1])
    return row ? { ...row, seller, dealModes: ['fastest', 'safest'] } : null
  }
  const sellerMatch = url.pathname.match(/^\/seller\/([^/]+)$/)
  if (sellerMatch && sellerMatch[1] === seller._id)
    return {
      seller,
      items: examples,
      stats: { completed: 0, volume: 0 },
      reviews: [],
    }
  if (url.pathname === '/top-sellers') return []
  return null
}
