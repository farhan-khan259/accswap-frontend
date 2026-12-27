import { collections } from './catalog.js'
import React, { useEffect, useState } from 'react'
import {
  ArrowDownUp,
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  CalendarDays,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Flag,
  Headphones,
  LockKeyhole,
  MessageCircle,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Star,
  TrendingUp,
  UsersRound,
  Wallet,
} from 'lucide-react'
import {
  Link,
  useLocation,
  useNavigate,
  useParams,
  useSearchParams,
} from 'react-router-dom'
import {
  ActionLink,
  Back,
  Button,
  Cards,
  Chip,
  Data,
  ErrorBox,
  Field,
  Modal,
  PageHead,
  Pagination,
  Logo,
  PlatformIcon,
  compact,
  friendly,
  useMoney,
  imagePath,
  labelPlatform,
  params,
  post,
  time,
  toAuth,
  useApp,
  useData,
  centsInput,
  PresenceBadge,
  Avatar,
} from './ui.jsx'
import { publicOnly } from './public-data.js'

const trustpilotReviews = [
  {
    name: 'Chris M.',
    initials: 'C',
    country: 'US',
    reviewCount: 4,
    date: 'June 1, 2026',
    title: 'Bought a YouTube account safely',
    body: 'I purchased a YouTube account on AccSwap and the whole process was smooth. The escrow service kept it secure and communication was clear throughout. Happy with the purchase!',
  },
  {
    name: 'Natalie K.',
    initials: 'N',
    country: 'UK',
    reviewCount: 2,
    date: 'May 31, 2026',
    title: 'Great experience selling my account',
    body: 'I sold my channel on AccSwap and received payment quickly after the transfer. The team was professional and kept me updated at every step. Would definitely use again.',
  },
  {
    name: 'Tom R.',
    initials: 'T',
    country: 'GB',
    reviewCount: 1,
    date: 'May 30, 2026',
    title: 'Reliable escrow service',
    body: 'The escrow service on AccSwap gives peace of mind for both buyers and sellers. The process was simple, secure and well explained.',
  },
  {
    name: 'Linda P.',
    initials: 'L',
    country: 'IT',
    reviewCount: 1,
    date: 'May 28, 2026',
    title: 'Easy to use marketplace',
    body: 'The AccSwap website is clean and easy to navigate. I found the account I needed quickly and the transaction went smoothly.',
  },
  {
    name: 'Mark D.',
    initials: 'M',
    country: 'CA',
    reviewCount: 3,
    date: 'May 27, 2026',
    title: 'Helpful customer support',
    body: 'The support team was very responsive and guided me through the account transfer. They answered all my questions and made the process stress-free.',
  },
  {
    name: 'Brian S.',
    initials: 'B',
    country: 'US',
    reviewCount: 2,
    date: 'May 26, 2026',
    title: 'Smooth YouTube channel purchase',
    body: 'I bought a YouTube channel through AccSwap and everything was well organized. I received clear instructions for payment and ownership transfer. Very satisfied.',
  },
  {
    name: 'Emma L.',
    initials: 'E',
    country: 'AU',
    reviewCount: 1,
    date: 'May 24, 2026',
    title: 'Professional service',
    body: 'Good communication and a straightforward transaction process. The overall experience was professional and convenient.',
  },
  {
    name: 'Ryan T.',
    initials: 'R',
    country: 'SG',
    reviewCount: 1,
    date: 'May 22, 2026',
    title: 'Convenient crypto payments',
    body: 'The USDT payment option on AccSwap made the transaction easy. The payment instructions were clear and everything worked as expected.',
  },
  {
    name: 'Jason W.',
    initials: 'J',
    country: 'DE',
    reviewCount: 2,
    date: 'May 20, 2026',
    title: 'Great experience as a seller',
    body: 'Listing my account on AccSwap was simple and the escrow process made it feel secure for both sides. Payment was released quickly after the transfer.',
  },
  {
    name: 'Sophie M.',
    initials: 'S',
    country: 'FR',
    reviewCount: 2,
    date: 'May 18, 2026',
    title: 'Reliable marketplace experience',
    body: 'AccSwap offers a convenient way to buy and sell digital accounts. I especially appreciated the clear transaction steps and responsive support.',
  },
]

export function Home() {
  const { site } = useApp()
  const results = useData('/listings')
  const overview = useData('/market-overview')
  const [advancedSearch, setAdvancedSearch] = useState({
    q: '',
    category: '',
    monetization: '',
    verifiedOnly: '',
    minAudience: '',
    maxAudience: '',
    min: '',
    max: '',
    minRevenue: '',
    maxRevenue: '',
  })
  const [searchMode, setSearchMode] = useState('monetization')
  const [searchPlatform, setSearchPlatform] = useState('all')
  const navigate = useNavigate()
  useEffect(() => {
    if (
      searchPlatform !== 'all' &&
      !site.enabledPlatforms.includes(searchPlatform)
    )
      setSearchPlatform('all')
  }, [searchPlatform, site.enabledPlatforms])
  const searchNetworkNames = ['youtube', 'instagram', 'facebook', 'tiktok']
    .filter((value) => site.enabledPlatforms.includes(value))
    .map(labelPlatform)
  const allSearchTarget =
    searchNetworkNames.length > 1
      ? searchNetworkNames.slice(0, -1).join(', ') +
        ' & ' +
        searchNetworkNames.at(-1)
      : searchNetworkNames[0] || 'creator'
  const updateAdvancedSearch = (key, value) =>
    setAdvancedSearch((previous) => ({ ...previous, [key]: value }))
  const submitAdvancedSearch = (event) => {
    event.preventDefault()
    navigate(
      (searchPlatform === 'all'
        ? '/marketplace'
        : '/marketplace/' + searchPlatform) +
        '?' +
        params({
          q: advancedSearch.q.trim(),
          category: advancedSearch.category,
          monetization: advancedSearch.monetization,
          verifiedOnly: advancedSearch.verifiedOnly,
          minAudience: advancedSearch.minAudience,
          maxAudience: advancedSearch.maxAudience,
          min: advancedSearch.min,
          max: advancedSearch.max,
          minRevenue: advancedSearch.minRevenue,
          maxRevenue: advancedSearch.maxRevenue,
        }),
    )
  }
  return (
    <>
      <section className="hero advanced-hero">
        <div className="wrap advanced-hero-content">
          <form className="advanced-search-card" onSubmit={submitAdvancedSearch}>
            <div className="advanced-search-brand">
              <Logo name={site.siteName} />
            </div>
            <p className="advanced-search-tagline">
              Quick &amp; secure accounts marketplace
            </p>

            <label className="advanced-channel-search">
              <Search size={22} />
              <input
                aria-label="Search social media accounts"
                value={advancedSearch.q}
                onChange={(event) =>
                  updateAdvancedSearch('q', event.target.value)
                }
                placeholder={`Search ${allSearchTarget} accounts...`}
              />
            </label>

            <label className="advanced-topic">
              <select
                aria-label="Search platform"
                value={searchPlatform}
                onChange={(event) => setSearchPlatform(event.target.value)}
              >
                <option value="all">All platforms</option>
                {site.enabledPlatforms.map((value) => (
                  <option key={value} value={value}>
                    {labelPlatform(value)}
                  </option>
                ))}
              </select>
              <ChevronDown size={18} />
            </label>

            <label className="advanced-topic">
              <select
                aria-label="Listing category"
                value={advancedSearch.category}
                onChange={(event) =>
                  updateAdvancedSearch('category', event.target.value)
                }
              >
                <option value="">Select a topic</option>
                {site.categories.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
              <ChevronDown size={18} />
            </label>

            <div className="advanced-search-tabs" role="tablist">
              <button
                type="button"
                role="tab"
                aria-selected={searchMode === 'monetization'}
                className={searchMode === 'monetization' ? 'active' : ''}
                onClick={() => setSearchMode('monetization')}
              >
                Monetization
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={searchMode === 'verified'}
                className={searchMode === 'verified' ? 'active' : ''}
                onClick={() => setSearchMode('verified')}
              >
                Seller&apos;s identity verified
              </button>
            </div>

            {searchMode === 'monetization' ? (
              <label className="advanced-monetization">
                <span>Monetization</span>
                <select
                  aria-label="Monetization status"
                  value={advancedSearch.monetization}
                  onChange={(event) =>
                    updateAdvancedSearch('monetization', event.target.value)
                  }
                >
                  <option value="">Any status</option>
                  {['monetized', 'eligible', 'not_monetized', 'rejected'].map(
                    (status) => (
                      <option key={status} value={status}>
                        {friendly(status)}
                      </option>
                    ),
                  )}
                </select>
              </label>
            ) : (
              <label className="advanced-verified">
                <span>Seller&apos;s identity verified</span>
                <select
                  aria-label="Verified seller"
                  value={advancedSearch.verifiedOnly}
                  onChange={(event) =>
                    updateAdvancedSearch('verifiedOnly', event.target.value)
                  }
                >
                  <option value="">Any seller</option>
                  <option value="1">Verified only</option>
                </select>
              </label>
            )}

            <div className="advanced-range-grid">
              {[
                [
                  searchPlatform === 'youtube'
                    ? 'Number of subscribers'
                    : searchPlatform === 'all'
                      ? 'Number of subscribers / followers'
                      : 'Number of followers',
                  'minAudience',
                  'maxAudience',
                ],
                ['Price', 'min', 'max'],
                ['Income', 'minRevenue', 'maxRevenue'],
              ].map(([label, lowKey, highKey]) => (
                <div className="advanced-range-row" key={label}>
                  <span>{label}:</span>
                  <div>
                    <input
                      type="number"
                      min="0"
                      aria-label={`${label} minimum`}
                      placeholder="from"
                      value={advancedSearch[lowKey]}
                      onChange={(event) =>
                        updateAdvancedSearch(lowKey, event.target.value)
                      }
                    />
                    <input
                      type="number"
                      min="0"
                      aria-label={`${label} maximum`}
                      placeholder="to"
                      value={advancedSearch[highKey]}
                      onChange={(event) =>
                        updateAdvancedSearch(highKey, event.target.value)
                      }
                    />
                  </div>
                </div>
              ))}
            </div>

            <Button type="submit" className="advanced-search-submit">
              Search
            </Button>
          </form>
        </div>
      </section>
      <section className="wrap home-list">
        <div className="section-heading">
          <div>
            <div className="eyebrow">BROWSE CREATOR ACCOUNTS</div>
            <h2>Explore the marketplace</h2>
          </div>
          <ActionLink variant="outline" to="/marketplace">
            View marketplace <ArrowUpRight size={16} />
          </ActionLink>
        </div>
        <div className="platform-pills">
          <Link className="selected" to="/marketplace">
            All platforms
          </Link>
          {site.enabledPlatforms.map((value) => (
            <Link key={value} to={'/marketplace/' + value}>
              <PlatformIcon platform={value} />
              {labelPlatform(value)}
            </Link>
          ))}
        </div>
        <Data state={results}>
          {(data) => <Cards items={data.items.slice(0, 6)} />}
        </Data>
      </section>
      <section className="wrap stack section-gap">
        <div className="section-heading">
          <div>
            <h2>
              {publicOnly
                ? 'Marketplace preview'
                : 'Reviews and completed deals'}
            </h2>
            <p>
              {publicOnly
                ? 'These example listings are sample data, not offers for sale.'
                : 'Feedback comes from buyers who completed an Accswap deal.'}
            </p>
          </div>
          <ActionLink variant="outline" to="/top-sellers">
            Top sellers <ArrowUpRight size={16} />
          </ActionLink>
        </div>
        <Data state={overview}>
          {(data) => {
            const visibleReviews = data.reviews.filter(
              (review) =>
                review.listing !== 'Hells Kitchen' &&
                review.comment !== 'Best Seller',
            )

            return (
              <>
              <div className="stat-grid">
                <div className="panel stat">
                  <strong>{data.available}</strong>
                  <span>{publicOnly ? 'Example listings' : 'Active listings'}</span>
                </div>
                <div className="panel stat">
                  <strong>{data.sold}</strong>
                  <span>Completed deals</span>
                </div>
                <div className="panel stat">
                  <strong>
                    {visibleReviews.length
                      ? data.rating.toFixed(1) + '/5'
                      : '—'}
                  </strong>
                  <span>{visibleReviews.length} buyer reviews</span>
                </div>
              </div>
              {visibleReviews.length > 0 && (
                <div className="reference-grid">
                  {visibleReviews.map((review) => (
                    <article className="panel spacing stack" key={review._id}>
                      <strong>
                        {review.rating}/5 · {review.listing}
                      </strong>
                      <p>{review.comment}</p>
                    </article>
                  ))}
                </div>
              )}
              </>
            )
          }}
        </Data>
      </section>
      <section className="wrap stack home-list">
        <div className="section-heading">
          <div>
            <h2>
              {publicOnly ? 'Explore Accswap' : 'Buy, sell, or plan your deal'}
            </h2>
            <p>
              {publicOnly
                ? 'Browse the example catalog and read the public marketplace guides.'
                : 'Compare platform listings and learn how the handoff works before you commit.'}
            </p>
          </div>
        </div>
        <div className="reference-grid">
          {[
            [
              'Find a creator account',
              'Compare audience size, age, monetization and price. Use the platform filters to narrow your shortlist.',
              '/marketplace',
            ],
            [
              'Estimate your fee',
              'See the standard, verified and Premium rates. Use the calculator to compare the listing price with the minimum fee.',
              '/escrow-fee',
            ],
            [
              'Learn how a deal closes',
              'Check the Fastest deal path, the review window, and when a dispute can be opened.',
              '/how-it-works',
            ],
          ].map(([title, description, to]) => (
            <article className="panel spacing stack" key={to}>
              <h3>{title}</h3>
              <p>{description}</p>
              <Link className="text-link" to={to}>
                Open guide <ArrowRight size={15} />
              </Link>
            </article>
          ))}
        </div>
      </section>
      {!publicOnly && (
        <section className="wrap home-cta">
          <div>
            <h2>Ready to list your creator account?</h2>
            <p>Add your account details and submit them for ownership review.</p>
          </div>
          <ActionLink variant="mint" to="/sell">
            Create a listing <ArrowRight size={17} />
          </ActionLink>
        </section>
      )}
      <section className="wrap faq home-faq">
        <h2>Common questions</h2>
        {site.faqs.map((item) => (
          <details key={item.question}>
            <summary>
              {item.question}
              <ChevronDown size={18} />
            </summary>
            <p>{item.answer}</p>
          </details>
        ))}
      </section>
      <section className="wrap trustpilot-section">
        <header className="trustpilot-header">
          <h2>Customer reviews</h2>
          <p>Thanks for trusting AccSwap. Here are some of our reviews.</p>
          <div className="trustpilot-wordmark">
            <span aria-hidden="true">★</span>
            <strong>Trustpilot</strong>
          </div>
          <div className="trustpilot-stars" aria-label="Five-star reviews">
            {Array.from({ length: 5 }, (_, index) => (
              <span key={index} aria-hidden="true">
                ★
              </span>
            ))}
          </div>
        </header>
        <div className="trustpilot-review-grid">
          {trustpilotReviews.map((review, index) => (
            <article className="trustpilot-review-card" key={review.name}>
              <div className="trustpilot-review-top">
                <span
                  className="trustpilot-avatar"
                  style={{ '--review-hue': `${(index * 43 + 205) % 360}deg` }}
                  aria-hidden="true"
                >
                  {review.initials}
                </span>
                <div className="trustpilot-reviewer">
                  <strong>{review.name}</strong>
                  <small>
                    {review.country} · {review.reviewCount}{' '}
                    {review.reviewCount === 1 ? 'review' : 'reviews'}
                  </small>
                </div>
                <time>{review.date}</time>
              </div>
              <div
                className="trustpilot-review-stars"
                aria-label="5 out of 5 stars"
              >
                {Array.from({ length: 5 }, (_, star) => (
                  <span key={star} aria-hidden="true">
                    ★
                  </span>
                ))}
              </div>
              <h3>{review.title}</h3>
              <p>{review.body}</p>
              <div className="trustpilot-review-meta">
                <span>{review.date}</span>
                <span>Unprompted review</span>
              </div>
            </article>
          ))}
        </div>
      </section>
    </>
  )
}
const blankFilters = {
  q: '',
  category: '',
  monetization: '',
  min: '',
  max: '',
  minAudience: '',
  maxAudience: '',
  minRevenue: '',
  maxRevenue: '',
  language: '',
  country: '',
  verifiedOnly: '',
}
const cashFilters = new Set(['min', 'max', 'minRevenue', 'maxRevenue'])
export function Marketplace({ platform: fixedPlatform, sold = false }) {
  const { platform, collection } = useParams()
  const network = fixedPlatform || platform
  const preset = collection && collections[collection]
  const [search, setSearch] = useSearchParams()
  const [filters, setFilters] = useState(false)
  const [draft, setDraft] = useState(() =>
    Object.fromEntries(
      Object.keys(blankFilters).map((key) => [key, search.get(key) || '']),
    ),
  )
  const { site, currency, rate } = useApp()
  const query = Object.fromEntries(search.entries())
  for (const key of cashFilters)
    if (query[key]) query[key] = centsInput(query[key])
  const result = useData(
    '/listings?' +
      params({
        ...query,
        ...preset?.filters,
        platform: network,
        status: sold ? 'sold' : query.status,
      }),
  )
  const view = search.get('view') === 'list' ? 'list' : 'grid'
  const syncFilters = () =>
    setDraft(
      Object.fromEntries(
        Object.keys(blankFilters).map((key) => {
          const value = search.get(key) || ''
          return [
            key,
            value && cashFilters.has(key)
              ? String(Math.round(Number(value) * rate * 100) / 100)
              : value,
          ]
        }),
      ),
    )
  useEffect(syncFilters, [search, rate])
  const update = (values, resetPage = true) =>
    setSearch(
      params({
        ...Object.fromEntries(search),
        ...values,
        ...(resetPage ? { page: '' } : {}),
      }),
    )
  const pair = (low, high, label) => (
    <Field label={label}>
      <div className="field-pair">
        {[low, high].map((key, i) => (
          <input
            key={key}
            aria-label={label + (i ? ' maximum' : ' minimum')}
            type="number"
            min="0"
            step={cashFilters.has(key) ? '.01' : 1}
            placeholder={i ? 'Max' : 'Min'}
            value={draft[key]}
            onChange={(e) => setDraft({ ...draft, [key]: e.target.value })}
          />
        ))}
      </div>
    </Field>
  )
  if (
    (collection && !preset) ||
    (network &&
      !['youtube', 'facebook', 'tiktok', 'instagram'].includes(network))
  )
    return (
      <div className="wrap route-space">
        <PageHead title="Marketplace collection not found" />
        <ActionLink to="/marketplace">Browse marketplace</ActionLink>
      </div>
    )
  return (
    <div className="wrap route-space">
      <PageHead
        title={
          sold
          ? 'Sold listings'
            : preset
              ? preset.label + ' YouTube channels'
              : network
                ? labelPlatform(network) + ' marketplace'
                : 'Explore the marketplace'
        }
        description={
          preset?.summary ||
          (sold
            ? 'Browse listings marked sold after completed deals.'
            : publicOnly
              ? 'Browse example listings by platform, audience, category or price.'
              : 'Find your next creator account by platform, audience, category or price.')
        }
        action={
          !publicOnly && (
            <ActionLink to="/sell" variant="outline">
              Create listing <ArrowUpRight size={16} />
            </ActionLink>
          )
        }
      />
      {network === 'youtube' && (
        <nav className="platform-pills" aria-label="YouTube collections">
          {Object.entries(collections).map(([slug, item]) => (
            <Link
              key={slug}
              to={'/youtube-channels/' + slug}
              className={collection === slug ? 'selected' : ''}
            >
              {item.label}
            </Link>
          ))}
        </nav>
      )}
      <div className="market-tools">
        <div className="platform-pills">
          <Link
            className={!network ? 'selected' : ''}
            to={'/marketplace?' + search}
          >
            All platforms
          </Link>
          {site.enabledPlatforms.map((value) => (
            <Link
              key={value}
              className={network === value ? 'selected' : ''}
              to={'/marketplace/' + value + '?' + search}
            >
              <PlatformIcon platform={value} />
              {labelPlatform(value)}
            </Link>
          ))}
        </div>
        <div className="market-sort">
          <label className="sort">
            <ArrowDownUp size={16} />
            <select
              aria-label="Sort listings"
              value={search.get('sort') || 'latest'}
              onChange={(e) => update({ sort: e.target.value })}
            >
              <option value="latest">Newest first</option>
              <option value="price_asc">Lowest price</option>
              <option value="price_desc">Highest price</option>
              <option value="audience">Largest audience</option>
            </select>
          </label>
          <select
            aria-label="Listing view"
            value={view}
            onChange={(e) => update({ view: e.target.value }, false)}
          >
            <option value="grid">Grid</option>
            <option value="list">List</option>
          </select>
          <Button
            variant="outline"
            className="filter-toggle"
            onClick={() => setFilters(!filters)}
            aria-expanded={filters}
          >
            <SlidersHorizontal size={17} /> Filters
          </Button>
        </div>
      </div>
      <div className="market-layout">
        <form
          className={'panel filters' + (filters ? ' filters-open' : '')}
          onSubmit={(e) => {
            e.preventDefault()
            update(
              Object.fromEntries(
                Object.entries(draft).map(([key, value]) => [
                  key,
                  value && cashFilters.has(key)
                    ? String(Math.round((Number(value) / rate) * 100) / 100)
                    : value,
                ]),
              ),
            )
            setFilters(false)
          }}
        >
          <h2>
            <SlidersHorizontal size={18} /> Filters
          </h2>
          <Field label="Search">
            <input
              type="search"
              value={draft.q}
              onChange={(e) => setDraft({ ...draft, q: e.target.value })}
              placeholder="Listing title"
            />
          </Field>
          <Field label="Category">
            <select
              value={draft.category}
              onChange={(e) => setDraft({ ...draft, category: e.target.value })}
            >
              <option value="">All categories</option>
              {site.categories.map((value) => (
                <option key={value}>{value}</option>
              ))}
            </select>
          </Field>
          <Field label="Monetization">
            <select
              value={draft.monetization}
              onChange={(e) =>
                setDraft({ ...draft, monetization: e.target.value })
              }
            >
              <option value="">Any status</option>
              {['monetized', 'eligible', 'not_monetized', 'rejected'].map(
                (m) => (
                  <option key={m} value={m}>
                    {friendly(m)}
                  </option>
                ),
              )}
            </select>
          </Field>
          {pair('min', 'max', 'Price (' + currency + ')')}
          {pair('minAudience', 'maxAudience', 'Subscribers / followers')}
          {pair(
            'minRevenue',
            'maxRevenue',
            'Monthly revenue (' + currency + ')',
          )}
          <Field label="Content language">
            <input
              maxLength={30}
              value={draft.language}
              onChange={(e) => setDraft({ ...draft, language: e.target.value })}
              placeholder="Any language"
            />
          </Field>
          <Field label="Audience country code">
            <input
              maxLength={2}
              value={draft.country}
              onChange={(e) =>
                setDraft({ ...draft, country: e.target.value.toUpperCase() })
              }
              placeholder="Any country"
            />
          </Field>
          <label className="check">
            <input
              type="checkbox"
              checked={
                draft.verifiedOnly === '1' ||
                preset?.filters.verifiedOnly === '1'
              }
              disabled={preset?.filters.verifiedOnly === '1'}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  verifiedOnly: e.target.checked ? '1' : '',
                })
              }
            />{' '}
            Verified sellers
          </label>
          <Button type="submit">Apply filters</Button>
          <Button
            type="button"
            variant="text"
            onClick={() => {
              setDraft(blankFilters)
              update(blankFilters)
            }}
          >
            Clear filters
          </Button>
        </form>
        <div>
          <Data state={result}>
            {(data) => (
              <>
                <div className="result-count">
                  <span>
                    {data.total.toLocaleString()}{' '}
                    {data.total === 1 ? 'listing' : 'listings'}
                  </span>
                  <label>
                    <input
                      type="checkbox"
                      checked={sold || search.get('status') === 'sold'}
                      disabled={sold}
                      onChange={(e) =>
                        update({ status: e.target.checked ? 'sold' : '' })
                      }
                    />{' '}
                    Sold listings
                  </label>
                </div>
                <Cards items={data.items} view={view} />
                <Pagination
                  {...data}
                  onChange={(page) => {
                    update({ page }, false)
                    window.scrollTo({ top: 0, behavior: 'smooth' })
                  }}
                />
              </>
            )}
          </Data>
        </div>
      </div>
    </div>
  )
}
function ScreenshotViewer({ screenshots, current, onSelect, onClose }) {
  const index = screenshots.indexOf(current)
  const move = (offset) => onSelect(screenshots[(index + offset + screenshots.length) % screenshots.length])
  useEffect(() => {
    const key = (event) => {
      if (screenshots.length < 2) return
      if (event.key === 'ArrowLeft') { event.preventDefault(); move(-1) }
      if (event.key === 'ArrowRight') { event.preventDefault(); move(1) }
    }
    document.addEventListener('keydown', key)
    return () => document.removeEventListener('keydown', key)
  }, [current, screenshots])
  if (index < 0) return null
  return (
    <Modal title={`Listing screenshot ${index + 1} / ${screenshots.length}`} onClose={onClose} className="screenshot-modal">
      <div className="screenshot-viewer">
        <img className="enlarged" src={imagePath(current)} alt={`Listing screenshot ${index + 1} of ${screenshots.length}`} />
        {screenshots.length > 1 && <>
          <button type="button" className="screenshot-arrow previous" aria-label="Previous screenshot" onClick={() => move(-1)}><ChevronLeft size={23} /></button>
          <button type="button" className="screenshot-arrow next" aria-label="Next screenshot" onClick={() => move(1)}><ChevronRight size={23} /></button>
        </>}
      </div>
    </Modal>
  )
}

export function Listing() {
  const formatMoney = useMoney()
  const { id } = useParams()
  const { user, site, favorites, toggleSave, toast } = useApp()
  const data = useData('/listings/' + id)
  const [modal, setModal] = useState('')
  const [status, setStatus] = useState({ busy: false, error: '' })
  const [reason, setReason] = useState('')
  const [mode, setMode] = useState('fastest')
  const [agreed, setAgreed] = useState(false)
  const [accessEmail, setAccessEmail] = useState('')
  const [facebookProfileLink, setFacebookProfileLink] = useState('')
  const [termsAgreed, setTermsAgreed] = useState(false)
  const [countdown, setCountdown] = useState(0)
  const navigate = useNavigate(),
    loc = useLocation()
  useEffect(() => {
    if (modal !== 'purchase-terms' || countdown <= 0) return
    const timer = setInterval(
      () => setCountdown((remaining) => Math.max(0, remaining - 1)),
      1000,
    )
    return () => clearInterval(timer)
  }, [modal, countdown])
  useEffect(() => {
    const pendingId = sessionStorage.getItem('accswap.pendingDealReturnId')
    if (
      new URLSearchParams(loc.search).get('resumeDeal') !== '1' ||
      pendingId !== id
    )
      return
    sessionStorage.removeItem('accswap.pendingDealReturnId')
    setModal('purchase-details')
    setStatus({ busy: false, error: '' })
  }, [id, loc.search])
  const open = (key) => {
    if (!user) return navigate(toAuth(loc.pathname))
    setAgreed(false)
    setTermsAgreed(false)
    setAccessEmail('')
    setFacebookProfileLink('')
    setCountdown(key === 'purchase-terms' ? 7 : 0)
    setReason('')
    setStatus({ busy: false, error: '' })
    setModal(key)
  }
  const submit = async (e, row) => {
    e.preventDefault()
    if (modal === 'purchase-details') {
      setTermsAgreed(false)
      setCountdown(7)
      setStatus({ busy: false, error: '' })
      setModal('purchase-terms')
      return
    }
    if (modal === 'purchase-terms') {
      setStatus({ busy: false, error: '' })
      setModal('purchase-confirm')
      return
    }
    setStatus({ busy: true, error: '' })
    try {
      if (modal === 'contact') {
        const thread = await post('/chat/inquiry/' + id, { agreed })
        navigate('/app/chat/' + thread._id)
      }
      if (modal === 'purchase-confirm') {
        const deal = await post('/deals', {
          listing: id,
          mode,
          expectedPrice: row.price,
          ...(row.platform !== 'facebook' ? { accessEmail } : {}),
          facebookProfileLink:
            row.platform === 'facebook' ? facebookProfileLink.trim() : undefined,
          termsAccepted: termsAgreed,
        })
        navigate('/app/deals/' + deal._id)
      }
      if (modal === 'report') {
        await post('/listings/' + id + '/report', { reason })
        toast('Report sent.')
        setModal('')
      }
    } catch (error) {
      if (error.message?.startsWith('Your wallet balance is insufficient.')) {
        const tier =
          user?.tier === 'premium'
            ? 'premium'
            : user?.kyc === 'verified'
              ? 'verified'
              : 'standard'
        const feeAmount = Math.max(
          site.fees.minimum,
          Math.round((row.price * site.fees[tier]) / 100),
        )
        const listingPrice =
          row.platform === 'youtube' && mode === 'fastest' ? row.price : 0
        const due = feeAmount + listingPrice
        sessionStorage.setItem('accswap.pendingDealReturnId', id)
        sessionStorage.setItem('accswap.pendingDealFee', String(feeAmount))
        sessionStorage.setItem(
          'accswap.pendingDealPrice',
          String(listingPrice),
        )
        navigate(
          '/app/wallet/add-funds?amount=' +
            encodeURIComponent((due / 100).toFixed(2)),
        )
        return
      }
      setStatus({ busy: false, error: error.message })
    }
  }
  if (publicOnly && !data.loading && !data.data)
    return (
      <div className="wrap route-space">
        <Back to="/marketplace">Back to marketplace</Back>
        <PageHead title="Example listing not found" />
        <ActionLink to="/marketplace">Browse examples</ActionLink>
      </div>
    )
  return (
    <div className="wrap route-space">
      <Back to="/marketplace">Back to marketplace</Back>
      <Data state={data}>
        {(row) => {
          const photo = row.cover ? imagePath(row.cover) : row.featureImage
          const own = user?._id === row.owner
          const tier =
            user?.tier === 'premium'
              ? 'premium'
              : user?.kyc === 'verified'
                ? 'verified'
                : 'standard'
          const amount = Math.max(
            site.fees.minimum,
            Math.round((row.price * site.fees[tier]) / 100),
          )
          return (
            <>
              <div className="detail-layout">
                <div>
                  <section className="panel listing-detail">
                    <div className="detail-hero">
                      {photo ? (
                        <img src={photo} alt="" />
                      ) : (
                        <div className="image-monogram">
                          {row.title?.slice(0, 2).toUpperCase()}
                        </div>
                      )}
                    </div>
                    <div className="detail-body">
                      <div className="platform-pills">
                        <span className="selected">
                          <PlatformIcon platform={row.platform} />
                          {labelPlatform(row.platform)}
                        </span>
                        <span>{row.category}</span>
                        <Chip value={row.monetization} />
                      </div>
                      <h1>{row.title || 'Listing draft'}</h1>
                      <p className="preserve">{row.description}</p>
                      <dl className="key-values">
                        <div>
                          <dt>Listing ID</dt>
                          <dd>{row._id}</dd>
                        </div>
                        <div>
                          <dt>Content language</dt>
                          <dd>{row.language || 'Unspecified'}</dd>
                        </div>
                        <div>
                          <dt>Audience country</dt>
                          <dd>{row.audienceCountry || 'Unspecified'}</dd>
                        </div>
                        <div>
                          <dt>
                            {row.createdYear !== undefined
                              ? 'Created in'
                              : row.platform === 'youtube'
                                ? 'Channel age'
                                : 'Account age'}
                          </dt>
                          <dd>
                            {row.createdYear !== undefined
                              ? row.createdYear
                              : row.channelAge === undefined
                                ? 'Unspecified'
                                : row.channelAge + ' months'}
                          </dd>
                        </div>
                      </dl>
                      {row.url && (
                        <a
                          className="text-link"
                          href={row.url}
                          target="_blank"
                          rel="noreferrer"
                        >
                          Open profile <ArrowUpRight size={15} />
                        </a>
                      )}
                    </div>
                  </section>
                  <div className="stat-grid detail-stats">
                    {[
                      [
                        UsersRound,
                        compact(row.audience),
                        row.platform === 'youtube'
                          ? 'Subscribers'
                          : 'Followers',
                      ],
                      [TrendingUp, compact(row.views), 'Total views'],
                      [
                        PlatformIcon,
                        compact(row.videos),
                        row.platform === 'instagram' ? 'Posts & Reels' : 'Videos',
                      ],
                      [Wallet, formatMoney(row.revenue), 'Monthly revenue'],
                    ].map(([Icon, value, label]) => (
                      <div className="panel stat" key={label}>
                        <Icon platform={row.platform} size={20} />
                        <strong>{value}</strong>
                        <span>{label}</span>
                      </div>
                    ))}
                  </div>
                  {row.screenshots?.length > 0 && (
                    <section className="panel spacing">
                      <h2>Listing screenshots</h2>
                      <div className="proof-grid">
                        {row.screenshots.map((asset) => (
                          <button
                            key={asset}
                            className="proof-preview"
                            onClick={() => setModal('image:' + asset)}
                          >
                            <img
                              src={imagePath(asset)}
                              alt="View listing screenshot"
                            />
                          </button>
                        ))}
                      </div>
                    </section>
                  )}
                  <section className="panel spacing">
                    <h2>Monetization and account health</h2>
                    <dl className="key-values">
                      {[
                        ['Monetization', friendly(row.monetization)],
                        ['Platform warning', row.warning ? 'Yes' : 'No'],
                        ['Copyright strike', row.copyright ? 'Yes' : 'No'],
                        [
                          'Community guidelines strike',
                          row.strike ? 'Yes' : 'No',
                        ],
                        ['Listing views', row.listingViews],
                      ].map(([key, value]) => (
                        <div key={key}>
                          <dt>{key}</dt>
                          <dd>{value}</dd>
                        </div>
                      ))}
                    </dl>
                  </section>
                </div>
                <aside>
                  <div className="panel spacing detail-price">
                    <span className="muted">
                      {row.negotiable ? 'Asking price' : 'Fixed price'}
                    </span>
                    <strong className="price">{formatMoney(row.price)}</strong>
                    <Link
                      className="seller-link"
                      to={'/seller/' + row.seller._id}
                    >
                      <Avatar person={row.seller} />
                      <span>
                        <small>Listed by</small>
                        <strong>
                          {row.seller.name}{' '}
                          {row.seller.kyc === 'verified' && (
                            <BadgeCheck size={15} />
                          )}
                        </strong>
                        <PresenceBadge person={row.seller} compact />
                        {row.seller.tier === 'premium' && (
                          <Chip value="premium" />
                        )}
                      </span>
                      <ArrowUpRight size={17} />
                    </Link>
                    {row.demoOnly ? (
                      <div className="notice">
                        Example listing. Checkout and messaging are disabled for
                        demo inventory.
                      </div>
                    ) : own ? (
                      <ActionLink to="/app/listings" variant="outline">
                        Manage my listing
                      </ActionLink>
                    ) : row.status === 'live' ? (
                      <>
                        <Button
                          onClick={() => {
                            setMode(row.dealModes?.[0] || 'fastest')
                            open(row.platform === 'youtube' ? 'purchase-details' : row.platform === 'facebook' ? 'purchase-terms' : 'purchase-confirm')
                          }}
                        >
                          Start a deal <ArrowRight size={17} />
                        </Button>
                        <Button
                          variant="outline"
                          onClick={() => open('contact')}
                        >
                          <MessageCircle size={17} /> Contact seller
                        </Button>
                        <Button
                          variant="text"
                          onClick={() =>
                            user
                              ? toggleSave(id)
                              : navigate(toAuth(loc.pathname))
                          }
                        >
                          {favorites.includes(id)
                            ? 'Remove from wishlist'
                            : 'Save listing'}
                        </Button>
                        <Button variant="text" onClick={() => open('report')}>
                          <Flag size={15} /> Report listing
                        </Button>
                      </>
                    ) : (
                      <Chip value={row.status} />
                    )}
                    {row.verifiedAt && (
                      <div className="verified-text">
                        <ShieldCheck size={17} /> Ownership verified
                      </div>
                    )}
                  </div>
                </aside>
              </div>
              {modal.startsWith('image:') ? (
                <ScreenshotViewer
                  screenshots={row.screenshots || []}
                  current={modal.slice(6)}
                  onSelect={(asset) => setModal('image:' + asset)}
                  onClose={() => setModal('')}
                />
              ) : (
                modal && (
                  <Modal
                    title={
                      {
                        'purchase-details': 'Create a deal',
                        'purchase-terms': 'Please read this carefully!',
                        'purchase-confirm': 'Create a Deal',
                        contact: 'Marketplace chat rules',
                        report: 'Report this listing',
                      }[modal]
                    }
                    className={
                      modal.startsWith('purchase-') ? 'deal-modal' : ''
                    }
                    onClose={() => setModal('')}
                  >
                    <form className="stack" onSubmit={(e) => submit(e, row)}>
                      <ErrorBox text={status.error} />
                      {modal === 'purchase-details' && (
                        <>
                          <p className="deal-intro">
                            Add the email address to use for this account
                            handoff. We’ll show the payment details before you
                            confirm anything.
                          </p>
                          <div className="deal-create-fields">
                            <Field
                              label={
                                row.platform === 'youtube'
                                  ? "Buyer's YouTube Manager Email"
                                  : 'Email address for account access'
                              }
                              hint={row.platform === 'youtube' ? 'The escrow agent will use this email to add you as a channel manager.' : 'The escrow agent will use this email for the account handover.'}
                            >
                              <input
                                required
                                type="email"
                                autoComplete="email"
                                maxLength={254}
                                value={accessEmail}
                                onChange={(event) =>
                                  setAccessEmail(event.target.value)
                                }
                                placeholder={
                                  row.platform === 'youtube'
                                    ? 'you@gmail.com'
                                    : 'you@example.com'
                                }
                              />
                            </Field>
                            <Button type="submit" disabled={status.busy}>
                              Create <ArrowRight size={16} />
                            </Button>
                          </div>
                        </>
                      )}
                      {modal === 'purchase-terms' && (
                        <>
                          <ol className="deal-terms-list">
                            {row.platform === 'youtube' ? (
                              <>
                                <li>
                                  Review the channel and evidence in the
                                  listing. The asset is sold as described and
                                  as-is.
                                </li>
                                <li>
                                  The escrow agent starts a seven-day ownership
                                  transfer hold after adding your manager email.
                                  Raise any issue in the deal room.
                                </li>
                                <li>
                                  Do not upload, edit, delete, or change account
                                  or payout settings during the review period.
                                  Changes may affect refund eligibility.
                                </li>
                                <li>
                                  Use the authorized Google/YouTube handoff.
                                  Never share passwords or recovery codes, and
                                  wait until the deal is complete before
                                  changing monetization settings.
                                </li>
                              </>
                            ) : row.platform === 'facebook' ? (
                              <>
                                <li>
                                  The buyer pays the AccSwap service fee before
                                  the deal is locked.
                                </li>
                                <li>
                                  The seller assigns escrow agent&apos;s Page as
                                  administrator.
                                </li>
                                <li>
                                  The escrow agent verifies access and removes
                                  other administrators, then tells the buyer to
                                  pay the seller.
                                </li>
                                <li>
                                  The buyer pays the seller using the agreed
                                  payment method.
                                </li>
                                <li>
                                  The escrow agent assigns the buyer&apos;s
                                  Facebook profile as the new Page/Group
                                  administrator after seller confirmation.
                                </li>
                              </>
                            ) : (
                              <>
                                <li>
                                  Check the listing details and evidence before
                                  confirming the deal.
                                </li>
                                <li>
                                  Use the platform-authorized handoff and keep
                                  transfer updates in the deal room.
                                </li>
                                <li>
                                  Avoid changing the account while any
                                  applicable inspection period is active.
                                  Changes may affect refund eligibility.
                                </li>
                                <li>
                                  Completion and refunds follow the applicable
                                  Terms and Refund Policy.
                                </li>
                              </>
                            )}
                          </ol>
                          {row.platform === 'facebook' && (
                            <div className="deal-safety-alert" role="alert">
                              <Flag size={18} />
                              <p>
                                For security and dispute resolution, all
                                communication must happen through the platform
                                chat. External communication is not allowed.
                              </p>
                            </div>
                          )}
                          <Link
                            className="text-link"
                            to={
                              row.platform === 'youtube'
                                ? '/how-it-works'
                                : '/escrow-services'
                            }
                          >
                            {row.platform === 'youtube'
                              ? 'How to safely start using your new YouTube channel'
                              : 'Learn about safe account transfers'}
                          </Link>
                          <label className="check deal-consent">
                            <input
                              type="checkbox"
                              checked={termsAgreed}
                              onChange={(event) =>
                                setTermsAgreed(event.target.checked)
                              }
                            />
                            <span>
                              I have read and agree to the{' '}
                              <Link to="/terms">Terms and Conditions</Link> and
                              the <Link to="/refund">Refund Policy</Link>.
                            </span>
                          </label>
                          <Button
                            type="submit"
                            disabled={
                              status.busy || !termsAgreed || countdown > 0
                            }
                          >
                            Continue
                            {countdown > 0 ? ` (${countdown})` : ''}
                            <ArrowRight size={16} />
                          </Button>
                          <button
                            type="button"
                            className="deal-back"
                            onClick={() => setModal('purchase-details')}
                          >
                            Go back
                          </button>
                        </>
                      )}
                      {modal === 'purchase-confirm' && (
                        <>
                          <dl className="key-values">
                            <div>
                              <dt>Channel / Account</dt>
                              <dd>{formatMoney(row.price)}</dd>
                            </div>
                            <div>
                              <dt>Accswap fee</dt>
                              <dd>{formatMoney(amount)}</dd>
                            </div>
                            <div>
                              <dt>Due from wallet</dt>
                              <dd>
                                {formatMoney(
                                  amount +
                                    (mode === 'fastest' &&
                                    row.platform === 'youtube'
                                      ? row.price
                                      : 0),
                                )}
                              </dd>
                            </div>
                          </dl>
                          {row.platform !== 'youtube' && (
                            <p className="muted">
                              Only the AccSwap fee is paid through the wallet.
                              The account/Page price is paid directly to the
                              seller through the deal chat using the agreed
                              payment method.
                            </p>
                          )}
                          {row.platform === 'facebook' && (
                            <section className="facebook-deal-steps">
                              <h3>Transaction steps</h3>
                              <ol>
                                <li>
                                  <strong>
                                    Buyer Pays 6-5-3% Service Fee ($1 minimum)
                                  </strong>
                                  <span>
                                    The buyer pays 6% if unverified, 5% if
                                    identity verified, or 3% with a Premium
                                    badge up front to lock the deal. This deal&apos;s
                                    fee is {formatMoney(amount)}.
                                  </span>
                                </li>
                                <li>
                                  <strong>Seller Assigns Escrow Agent&apos;s Page as Admin</strong>
                                  <span>
                                    The seller assigns the escrow agent&apos;s
                                    Facebook profile as an administrator of the
                                    Page/Group.
                                  </span>
                                </li>
                                <li>
                                  <strong>Escrow Agent Verifies &amp; Removes Other Admins</strong>
                                  <span>
                                    The escrow agent checks everything, removes
                                    the other administrators, and tells the buyer
                                    to pay the seller.
                                  </span>
                                </li>
                                <li>
                                  <strong>Buyer Pays the Seller</strong>
                                  <span>
                                    The buyer pays the seller directly using the
                                    agreed payment method.
                                  </span>
                                </li>
                                <li>
                                  <strong>Buyer Assigned as New Admin</strong>
                                  <span>
                                    After the seller&apos;s confirmation, the escrow
                                    agent assigns the buyer&apos;s Facebook profile
                                    as the Page/Group Administrator.
                                  </span>
                                </li>
                              </ol>
                              <div className="deal-safety-alert" role="alert">
                                <Flag size={18} />
                                <p>
                                  For security and dispute resolution, all
                                  communication must happen through the platform
                                  chat. External communication is not allowed.
                                </p>
                              </div>
                            </section>
                          )}
                          {row.platform === 'instagram' && (
                            <section className="facebook-deal-steps">
                              <h3>Transaction steps</h3>
                              <ol>
                                <li>
                                  <strong>
                                    The buyer pays 6% if unverified, 5% if
                                    verified, or 3% with a Premium Badge
                                  </strong>
                                  <span>
                                    The buyer pays 6% if unverified, 5% if
                                    identity verified, or 3% with a Premium
                                    Badge (minimum $1) up front to lock the deal.
                                    This deal&apos;s fee is {formatMoney(amount)}.
                                  </span>
                                </li>
                                <li>
                                  <strong>Seller Gives Access to Escrow Agent</strong>
                                  <span>
                                    The seller gives the Instagram account login,
                                    email access, and 2FA details to the escrow agent.
                                  </span>
                                </li>
                                <li>
                                  <strong>Escrow Agent Secures Everything</strong>
                                  <span>
                                    The escrow agent updates the password and 2FA,
                                    checks account details, and tells the buyer to pay.
                                  </span>
                                </li>
                                <li>
                                  <strong>Buyer Pays the Seller</strong>
                                  <span>
                                    The buyer pays the seller directly using the
                                    agreed payment method.
                                  </span>
                                </li>
                                <li>
                                  <strong>Buyer Receives Full Access</strong>
                                  <span>
                                    After seller confirmation, the escrow agent hands
                                    over the secured account credentials, password,
                                    and 2FA to the buyer.
                                  </span>
                                </li>
                              </ol>
                              <div className="deal-safety-alert" role="alert">
                                <Flag size={18} />
                                <p>
                                  For security and dispute resolution, all
                                  communication must happen through the platform
                                  chat. External communication is not allowed.
                                </p>
                              </div>
                            </section>
                          )}
                          {row.platform === 'tiktok' && (
                            <section className="facebook-deal-steps">
                              <h3>Transaction steps</h3>
                              <ol>
                                <li>
                                  <strong>
                                    Buyer Pays 6-5-3% Service Fee ($1 minimum)
                                  </strong>
                                  <span>
                                    The buyer pays 6% if unverified, 5% if
                                    identity verified, or 3% with a Premium Badge
                                    up front to lock the deal. This deal&apos;s fee
                                    is {formatMoney(amount)}.
                                  </span>
                                </li>
                                <li>
                                  <strong>Seller Gives Access to Escrow Agent</strong>
                                  <span>
                                    The seller gives the TikTok account login,
                                    email access, and 2FA details to the escrow agent.
                                  </span>
                                </li>
                                <li>
                                  <strong>Escrow Agent Secures Everything</strong>
                                  <span>
                                    The escrow agent changes the password, updates
                                    2FA, checks account details, and tells the buyer
                                    to pay.
                                  </span>
                                </li>
                                <li>
                                  <strong>Buyer Pays the Seller</strong>
                                  <span>
                                    The buyer pays the seller directly using the
                                    agreed payment method.
                                  </span>
                                </li>
                                <li>
                                  <strong>Buyer Receives Full Access</strong>
                                  <span>
                                    After seller confirmation, the escrow agent hands
                                    over the secured TikTok credentials, password,
                                    and 2FA to the buyer.
                                  </span>
                                </li>
                              </ol>
                              <div className="deal-safety-alert" role="alert">
                                <Flag size={18} />
                                <p>
                                  For security and dispute resolution, all
                                  communication must happen through the platform
                                  chat. External communication is not allowed.
                                </p>
                              </div>
                            </section>
                          )}
                          <section className="deal-payment-method">
                            <h3>Select Payment Method</h3>
                            <p>
                              Choose how you will pay the seller. Only one
                              payment method is available.
                            </p>
                            <label className="crypto-payment-option">
                              <input type="radio" checked readOnly />
                              <span>
                                <strong>Crypto</strong>
                                <small>Wallet-funded crypto payment</small>
                              </span>
                            </label>
                          </section>
                          {row.platform === 'facebook' && (
                            <Field
                              label="Provide link to your Facebook profile"
                              hint="Please join the group first if this is a group listing."
                            >
                              <input
                                required
                                type="url"
                                maxLength={2048}
                                value={facebookProfileLink}
                                onChange={(event) =>
                                  setFacebookProfileLink(event.target.value)
                                }
                                placeholder="https://facebook.com/your.profile"
                                pattern="https?:\/\/(www\.)?(facebook\.com|fb\.com)\/.+"
                                title="Enter a valid Facebook or fb.com profile link"
                              />
                              <p className="facebook-link-private">
                                <LockKeyhole size={14} />
                                <span>
                                  This link is private - only you and the escrow
                                  agent can see it. The seller will not see it.
                                </span>
                              </p>
                            </Field>
                          )}
                          <div className="deal-safety-alert deal-protection">
                            <ShieldCheck size={18} />
                            <p>
                              Your transaction is protected by AccSwap secure
                              escrow service.
                            </p>
                          </div>
                          <Link to="/app/wallet" className="text-link">
                            Open wallet <ArrowUpRight size={14} />
                          </Link>
                          {['tiktok', 'instagram'].includes(row.platform) && (
                            <Field label="Your recovery email for handover" hint="Use a fresh email address for account transfer.">
                              <input required type="email" autoComplete="email" maxLength={254} value={accessEmail} onChange={(event) => setAccessEmail(event.target.value)} placeholder="you@example.com" />
                            </Field>
                          )}
                          {['tiktok', 'instagram'].includes(row.platform) && (
                            <label className="check deal-consent">
                              <input type="checkbox" required checked={termsAgreed} onChange={(event) => setTermsAgreed(event.target.checked)} />
                              <span>I have read and agree to the <Link to="/terms" target="_blank">Terms and Conditions</Link> and the <Link to="/refund" target="_blank">Refund Policy</Link>.</span>
                            </label>
                          )}
                          <button
                            type="button"
                            className="deal-back deal-cancel"
                            onClick={() => setModal(['tiktok', 'instagram'].includes(row.platform) ? '' : 'purchase-terms')}
                          >
                            ✕ Cancel &amp; Go Back
                          </button>
                          <Button type="submit" disabled={status.busy}>
                            {status.busy ? 'Working…' : 'Create Deal'}{' '}
                            <ArrowRight size={16} />
                          </Button>
                        </>
                      )}
                      {modal === 'contact' && (
                        <>
                          <p>
                            Keep passwords, recovery codes, personal contact
                            details and payment instructions out of private
                            messages. Use the deal room for transaction updates.
                          </p>
                          <label className="check">
                            <input
                              type="checkbox"
                              checked={agreed}
                              onChange={(e) => setAgreed(e.target.checked)}
                            />{' '}
                            I agree to the marketplace rules.
                          </label>
                        </>
                      )}
                      {modal === 'report' && (
                        <Field label="Tell us what’s wrong">
                          <textarea
                            required
                            minLength={5}
                            maxLength={600}
                            value={reason}
                            onChange={(e) => setReason(e.target.value)}
                          />
                        </Field>
                      )}
                      {modal === 'contact' && (
                        <Button
                          type="submit"
                          disabled={status.busy || !agreed}
                        >
                          {status.busy ? 'Working…' : 'Open chat'}{' '}
                          <ArrowRight size={16} />
                        </Button>
                      )}
                      {modal === 'report' && (
                        <Button type="submit" disabled={status.busy}>
                          {status.busy ? 'Working…' : 'Send report'}{' '}
                          <ArrowRight size={16} />
                        </Button>
                      )}
                    </form>
                  </Modal>
                )
              )}
            </>
          )
        }}
      </Data>
    </div>
  )
}
export function Seller() {
  const { site } = useApp()
  const formatMoney = useMoney()
  const { id } = useParams()
  const [network, setNetwork] = useState('all')
  const [page, setPage] = useState(1)
  const query = new URLSearchParams({ page: String(page) })
  if (network !== 'all') query.set('platform', network)
  const state = useData('/seller/' + id + '?' + query.toString())
  if (publicOnly && !state.loading && !state.data)
    return (
      <div className="wrap route-space">
        <Back to="/marketplace">Back to marketplace</Back>
        <PageHead title="Example seller not found" />
        <ActionLink to="/marketplace">Browse examples</ActionLink>
      </div>
    )
  return (
    <div className="wrap route-space">
      <Back to="/marketplace">Back to marketplace</Back>
      <Data state={state}>
        {(data) => (
          <>
            <div className="seller-public-layout">
              <aside className="seller-sidebar">
                <section className="panel seller-about">
                  <Avatar
                    person={data.seller}
                    size="large"
                    className="seller-public-avatar"
                  />
                  <div className="seller-name">
                    <h1>{data.seller.name}</h1>
                    <span>@{data.seller.username}</span>
                    <PresenceBadge person={data.seller} />
                    {data.seller.tier === 'premium' && (
                      <Chip value="premium" />
                    )}
                  </div>
                  <div className="seller-public-rating">
                    <Star size={17} fill="currentColor" />
                    <strong>
                      {data.reviewSummary.count
                        ? data.reviewSummary.average.toFixed(1)
                        : '—'}
                    </strong>
                    <span>
                      {data.reviewSummary.count
                        ? `${data.reviewSummary.count} ${
                            data.reviewSummary.count === 1 ? 'review' : 'reviews'
                          }`
                        : 'No reviews yet'}
                    </span>
                  </div>
                  <div className="seller-about-meta">
                    <span>
                      {data.seller.kyc === 'verified' ? (
                        <BadgeCheck size={16} />
                      ) : (
                        <ShieldCheck size={16} />
                      )}
                      {data.seller.kyc === 'verified'
                        ? 'Identity verified'
                        : 'Identity not verified'}
                    </span>
                    <span>
                      <CalendarDays size={16} />
                      Member since{' '}
                      {data.seller.joinedAt
                        ? new Date(data.seller.joinedAt).toLocaleDateString(
                            undefined,
                            { month: 'short', year: 'numeric' },
                          )
                        : '—'}
                    </span>
                  </div>
                  <p className="seller-bio">
                    {data.seller.bio || 'This member has not added a bio yet.'}
                  </p>
                  <div className="seller-about-stats">
                    <div>
                      <strong>{data.stats.listings}</strong>
                      <span>Live listings</span>
                    </div>
                    <div>
                      <strong>{data.stats.completed}</strong>
                      <span>Completed deals</span>
                    </div>
                  </div>
                  <section className="seller-deal-history" aria-label="Deals history">
                    <h2>Deals history</h2>
                    <p>
                      Made {data.stats.completed}{' '}
                      {data.stats.completed === 1 ? 'deal' : 'deals'} worth{' '}
                      <strong>{formatMoney(data.stats.volume)}</strong>
                    </p>
                  </section>
                </section>
              </aside>
              <div className="seller-content">
                <div className="seller-content-heading">
                  <div>
                    <h2>Listings</h2>
                    <p>Browse this member’s active listings on Accswap.</p>
                  </div>
                </div>
                <div
                  className="seller-tabs"
                  aria-label="Filter listings by platform"
                >
                  <button
                    type="button"
                    aria-pressed={network === 'all'}
                    className={network === 'all' ? 'selected' : ''}
                    onClick={() => {
                      setNetwork('all')
                      setPage(1)
                    }}
                  >
                    All listings <span>{data.stats.listings}</span>
                  </button>
                  {(site.enabledPlatforms || [])
                    .filter((platform) => data.platformCounts[platform])
                    .map((platform) => (
                      <button
                        type="button"
                        aria-pressed={network === platform}
                        className={network === platform ? 'selected' : ''}
                        key={platform}
                        onClick={() => {
                          setNetwork(platform)
                          setPage(1)
                        }}
                      >
                        <PlatformIcon platform={platform} />
                        {labelPlatform(platform)}
                        <span>{data.platformCounts[platform]}</span>
                      </button>
                    ))}
                </div>
                {data.items.length ? (
                  <Cards items={data.items} />
                ) : (
                  <div className="panel seller-no-listings">
                    {data.stats.listings
                      ? 'No active listings on this platform.'
                      : 'This member has no active listings yet.'}
                  </div>
                )}
                <Pagination
                  page={data.page}
                  pageSize={data.pageSize}
                  total={data.total}
                  onChange={setPage}
                />
                <section className="seller-reviews-section">
                  <div className="seller-reviews-heading">
                    <div>
                      <h2>Buyer reviews</h2>
                      <p>Reviews from completed Accswap deals.</p>
                    </div>
                    <div className="seller-review-total">
                      <Star size={17} fill="currentColor" />
                      <strong>
                        {data.reviewSummary.count
                          ? data.reviewSummary.average.toFixed(1)
                          : '—'}
                      </strong>
                      <span>{data.reviewSummary.count} reviews</span>
                    </div>
                  </div>
                  {data.reviews.length ? (
                    <div className="seller-reviews">
                      {data.reviews.map((review) => (
                        <article className="panel seller-review" key={review._id}>
                          <div className="seller-review-meta">
                            <span
                              className="seller-review-stars"
                              aria-label={`${review.rating} out of 5 stars`}
                            >
                              {Array.from({ length: 5 }, (_, index) => (
                                <Star
                                  key={index}
                                  size={15}
                                  fill={index < review.rating ? 'currentColor' : 'none'}
                                />
                              ))}
                            </span>
                            <time>{time(review.createdAt)}</time>
                          </div>
                          <div className="seller-review-deal">
                            <strong>{review.listing || 'Completed deal'}</strong>
                            {review.amount != null && <span>{formatMoney(review.amount)}</span>}
                          </div>
                          {review.comment && <p>{review.comment}</p>}
                          <small>Verified transaction review</small>
                        </article>
                      ))}
                    </div>
                  ) : (
                    <div className="panel seller-no-reviews">
                      No completed-deal reviews yet.
                    </div>
                  )}
                </section>
              </div>
            </div>
          </>
        )}
      </Data>
    </div>
  )
}
export function Escrow({ kind = 'process' }) {
  const formatMoney = useMoney()
  const { site, currency, rate } = useApp()
  const [price, setPrice] = useState(10000)
  const [process, setProcess] = useState('fastest')
  const [tier, setTier] = useState('standard')
  const result = Math.max(
    site.fees.minimum,
    Math.round((price * site.fees[tier]) / 100),
  )
  return (
    <div className="wrap route-space">
      <div className="info-hero">
        <ShieldCheck size={34} />
        <h1>
          {kind === 'fees'
            ? 'Escrow fee and calculator'
            : kind === 'services'
              ? 'Accswap escrow services'
              : 'How Accswap deals work'}
        </h1>
        <p>
          Compare fees and see what happens between starting a deal and
          completing a transfer.
        </p>
        <ActionLink to="/marketplace" variant="mint">
          Browse marketplace <ArrowRight size={16} />
        </ActionLink>
      </div>
      <div className="section-heading">
        <div>
          <div className="eyebrow">PRICING</div>
          <h2>Marketplace fees</h2>
        </div>
      </div>
      <div className="stat-grid">
        {Object.entries(site.fees)
          .filter(([k]) => k !== 'minimum')
          .map(([key, rate]) => (
            <button
              className={'panel stat rate ' + (tier === key ? 'active' : '')}
              key={key}
              onClick={() => setTier(key)}
            >
              <strong>{rate}%</strong>
              <span>{friendly(key)}</span>
            </button>
          ))}
      </div>
      <div className="two-col section-gap">
        <section className="panel spacing stack">
          <h2>Fee calculator</h2>
          <Field label={'Listing price (' + currency + ')'}>
            <input
              type="number"
              step=".01"
              min="0"
              value={price === null ? '' : Math.round(price * rate) / 100}
              onChange={(e) =>
                setPrice(
                  e.target.value === ''
                    ? null
                    : Math.round((Number(e.target.value) / rate) * 100),
                )
              }
            />
          </Field>
          <Field label="Account tier">
            <select value={tier} onChange={(e) => setTier(e.target.value)}>
              {['standard', 'verified', 'premium'].map((k) => (
                <option key={k} value={k}>
                  {friendly(k)}
                </option>
              ))}
            </select>
          </Field>
          <dl className="key-values">
            <div>
              <dt>Estimated fee</dt>
              <dd>{formatMoney(result)}</dd>
            </div>
            <div>
              <dt>Minimum fee</dt>
              <dd>{formatMoney(site.fees.minimum)}</dd>
            </div>
          </dl>
        </section>
        <section className="panel spacing stack">
          <h2>Deal types</h2>
          <h3>Fastest deal</h3>
          <p>
            The buyer funds the listing price and fee from their wallet. After
            confirmation and admin release, the listing price becomes seller
            earnings.
          </p>
          <p className="notice">
            YouTube deals have a seven-day ownership transfer hold.
          </p>
        </section>
      </div>
      <section className="panel spacing stack section-gap">
        <h2>Deal process</h2>
        <div className="platform-pills">
          <button
            className="selected"
            aria-pressed="true"
            type="button"
          >
            Fastest deal
          </button>
        </div>
        <ol className="guide-steps">
          <li>
            <strong>Agree on the listing.</strong> Check the account health,
            seller identity, and price before starting.
          </li>
          <li>
            <strong>Fund the deal.</strong>{' '}
            Fund the listing price and fee through the wallet.
          </li>
          <li>
            <strong>Complete the transfer review.</strong> Follow the steps and
            timing shown in the deal room.
          </li>
          <li>
            <strong>Confirm the outcome.</strong> Confirm a completed handoff or
            open a dispute from the deal room.
          </li>
        </ol>
        <div className="row-actions">
          <ActionLink to="/escrow-fee" variant="outline">
            Fee calculator
          </ActionLink>
          <ActionLink to="/sold-out-channels" variant="outline">
            Completed listings
          </ActionLink>
        </div>
      </section>
      <section className="panel spacing stack section-gap">
        <h2>Disputes and refunds</h2>
        <p className="preserve">{site.refundPolicy}</p>
        <Link className="text-link" to="/refund">
          Read the refund policy
        </Link>
      </section>
    </div>
  )
}
export function Policy({ kind }) {
  const { site } = useApp()
  const [documentText, setDocumentText] = useState('')
  const [policyError, setPolicyError] = useState('')
  const [reloadKey, setReloadKey] = useState(0)
  const policyFile =
    kind === 'refundPolicy'
      ? '/policies/refund-policy.txt'
      : kind === 'terms'
        ? '/policies/terms-of-service.txt'
        : ''

  useEffect(() => {
    if (!policyFile) {
      setDocumentText(site[kind] || '')
      setPolicyError('')
      return
    }
    let ignore = false
    setDocumentText('')
    setPolicyError('')
    fetch(policyFile)
      .then((response) => {
        if (!response.ok) throw new Error('Policy unavailable')
        return response.text()
      })
      .then((text) => {
        if (!ignore) setDocumentText(text)
      })
      .catch((error) => {
        if (!ignore) setPolicyError(error.message)
      })
    return () => {
      ignore = true
    }
  }, [kind, policyFile, reloadKey, site])

  const page = {
    terms: {
      title: 'Terms of Use',
      description:
        'The terms that apply when you use AccSwap and take part in creator-asset deals.',
      icon: ShieldCheck,
    },
    refundPolicy: {
      title: 'Refund Policy',
      description:
        'Learn when a deal can be cancelled, how eligible refunds are handled, and what happens after completion.',
      icon: Wallet,
    },
    privacy: {
      title: 'Privacy Policy',
      description:
        'Learn how AccSwap handles information when you browse, trade, and use your account.',
      icon: LockKeyhole,
    },
  }[kind]
  const PolicyIcon = page.icon
  const sections = []
  const entries = []
  const bodyLines = []
  let latestSectionNumber = 0
  let introAdded = false
  const flushBody = () => {
    if (!bodyLines.length) return
    entries.push({ type: 'body', lines: bodyLines.splice(0) })
  }
  const lines = documentText
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line && !/^Page \d+ of \d+$/.test(line))
  const effectiveDate = lines.find((line) => /^Effective date\s*\//i.test(line))

  for (const [index, line] of lines.entries()) {
    if (
      /^(AccSwap Terms of Service|AccSwap Refund Policy)$/.test(line) ||
      /^Effective date\s*\//i.test(line)
    ) {
      continue
    }
    const mainHeading = line.match(/^(\d{1,2})\.\s+(.+)$/)
    if (
      mainHeading &&
      Number(mainHeading[1]) === latestSectionNumber + 1 &&
      mainHeading[2].length < 100 &&
      !mainHeading[2].includes(':') &&
      !/[.!?;:]$/.test(mainHeading[2])
    ) {
      flushBody()
      latestSectionNumber = Number(mainHeading[1])
      const section = {
        type: 'section',
        title: line,
        id: `policy-section-${latestSectionNumber}`,
      }
      sections.push(section)
      entries.push(section)
      continue
    }
    const subHeading = line.match(/^(\d{1,2}\.\d{1,2})\s+(.+)$/)
    if (subHeading) {
      flushBody()
      const titleEnd = subHeading[2].search(/\.\s/)
      const title =
        titleEnd > 0 && titleEnd < 100
          ? `${subHeading[1]} ${subHeading[2].slice(0, titleEnd)}`
          : `${subHeading[1]} ${subHeading[2]}`
      entries.push({ type: 'subheading', title })
      if (titleEnd > 0 && titleEnd < 100) {
        bodyLines.push(subHeading[2].slice(titleEnd + 2))
      }
      continue
    }
    if (
      kind === 'terms' &&
      !introAdded &&
      !/[.!?:;]$/.test(line) &&
      line.length < 100
    ) {
      flushBody()
      entries.push({ type: 'section', title: line, id: 'policy-intro' })
      sections.push(entries[entries.length - 1])
      introAdded = true
      continue
    }
    bodyLines.push(line)
  }
  flushBody()

  const renderBody = (body) => {
    const paragraphs = []
    let paragraphLines = []
    let listItems = []
    const joinLines = (values) =>
      values.reduce(
        (text, line) =>
          text ? text + (text.endsWith('-') ? '' : ' ') + line : line,
        '',
      )
    const flushParagraph = () => {
      if (!paragraphLines.length) return
      paragraphs.push({
        type: 'paragraph',
        text: joinLines(paragraphLines.splice(0)),
      })
    }
    const flushList = () => {
      if (!listItems.length) return
      paragraphs.push({ type: 'list', items: listItems.splice(0) })
    }
    for (const line of body) {
      const listItem = line.match(/^\d{1,2}\.\s+(?!\d)(.+)$/)
      if (listItem) {
        flushParagraph()
        listItems.push(listItem[1])
      } else if (listItems.length) {
        const lastIndex = listItems.length - 1
        listItems[lastIndex] += `${listItems[lastIndex].endsWith('-') ? '' : ' '}${line}`
      } else {
        paragraphLines.push(line)
      }
    }
    flushParagraph()
    flushList()
    return paragraphs
  }
  const tabs = [
    { to: '/terms', label: 'Terms of Use', active: kind === 'terms' },
    { to: '/refund', label: 'Refund Policy', active: kind === 'refundPolicy' },
    { to: '/privacy', label: 'Privacy Policy', active: kind === 'privacy' },
  ]
  const loading = Boolean(policyFile) && !documentText && !policyError
  return (
    <div className="policy-page">
      <header className="policy-hero">
        <div className="wrap policy-hero-inner">
          <div className="policy-kicker">
            <PolicyIcon size={16} aria-hidden="true" />
            <span>AccSwap legal center</span>
          </div>
          <h1>{page.title}</h1>
          <p>{page.description}</p>
          <div className="policy-meta">
            <span>
              <CalendarDays size={15} aria-hidden="true" />
              {effectiveDate || 'Current policy'}
            </span>
            <span>Clear, accessible policy information</span>
          </div>
        </div>
      </header>
      <div className="wrap policy-layout">
        <nav className="policy-tabs" aria-label="Legal policies">
          {tabs.map((tab) => (
            <Link
              key={tab.to}
              to={tab.to}
              className={tab.active ? 'active' : ''}
              aria-current={tab.active ? 'page' : undefined}
            >
              {tab.label}
              <ArrowRight size={15} aria-hidden="true" />
            </Link>
          ))}
        </nav>
        {!loading && !policyError && sections.length > 0 && (
          <details className="policy-mobile-toc">
            <summary>On this page <ChevronDown size={16} /></summary>
            <nav aria-label="Contents">
              {sections.map((section) => (
                <a key={section.id} href={`#${section.id}`}>
                  {section.title}
                </a>
              ))}
            </nav>
          </details>
        )}
        <div
          className={`policy-content-layout${sections.length ? '' : ' policy-content-layout-full'}`}
        >
          {!loading && !policyError && sections.length > 0 && (
            <aside className="policy-toc">
              <p>On this page</p>
              <nav aria-label="Contents">
                {sections.map((section) => (
                  <a key={section.id} href={`#${section.id}`}>
                    {section.title}
                  </a>
                ))}
              </nav>
            </aside>
          )}
          <article className="policy-document" aria-label={page.title}>
            {loading ? (
              <p className="policy-state" role="status">Loading policy…</p>
            ) : policyError ? (
              <div className="policy-state policy-state-error" role="alert">
                <strong>We couldn’t load this policy.</strong>
                <span>{policyError}</span>
                <button type="button" onClick={() => setReloadKey((key) => key + 1)}>
                  Try again
                </button>
              </div>
            ) : entries.length ? (
              entries.map((entry, index) => {
                if (entry.type === 'section') {
                  return (
                    <h2 id={entry.id} key={`section-${index}`}>
                      {entry.title}
                    </h2>
                  )
                }
                if (entry.type === 'subheading') {
                  return <h3 key={`subheading-${index}`}>{entry.title}</h3>
                }
                return renderBody(entry.lines).map((part, partIndex) =>
                  part.type === 'list' ? (
                    <ol key={`${index}-${partIndex}`}>
                      {part.items.map((item, itemIndex) => (
                        <li key={itemIndex}>{item}</li>
                      ))}
                    </ol>
                  ) : (
                    <p key={`${index}-${partIndex}`}>{part.text}</p>
                  ),
                )
              })
            ) : (
              <p className="policy-state">No policy content is available yet.</p>
            )}
            {!loading && !policyError && (
              <footer className="policy-document-footer">
                <div>
                  <strong>Need help understanding this policy?</strong>
                  <span>Our support team can help with questions about AccSwap.</span>
                </div>
                <Link to="/contact">Contact support <ArrowRight size={16} /></Link>
              </footer>
            )}
          </article>
        </div>
      </div>
    </div>
  )
}
export function SupportPublic({ title = 'How can we help?' }) {
  const { site } = useApp()
  return (
    <div className="wrap route-space narrow">
      <PageHead
        title={title}
        description="Get help with listings, deals, or your account."
      />
      <div className="panel spacing stack">
        <h2>
          <Headphones size={21} /> Accswap support
        </h2>
        {!publicOnly && (
          <ActionLink to="/app/support">
            Create a support ticket <ArrowRight size={16} />
          </ActionLink>
        )}
        {site.supportEmail && !site.supportEmail.endsWith('@example.com') && (
          <a className="text-link" href={'mailto:' + site.supportEmail}>
            Email support <ArrowUpRight size={16} />
          </a>
        )}
        {site.supportWhatsapp && (
          <a
            className="text-link"
            href={'https://wa.me/' + site.supportWhatsapp.replace(/\D/g, '')}
            target="_blank"
            rel="noreferrer"
          >
            WhatsApp support <ArrowUpRight size={16} />
          </a>
        )}
        {site.supportTelegram && (
          <a
            className="text-link"
            href={'https://t.me/' + site.supportTelegram}
            target="_blank"
            rel="noreferrer"
          >
            Telegram support <ArrowUpRight size={16} />
          </a>
        )}
        {!publicOnly && (
          <ActionLink to="/app/chat" variant="outline">
            Open support chat <MessageCircle size={16} />
          </ActionLink>
        )}
        {publicOnly && (
          <p className="muted">
            Support forms are not available in this frontend preview.
          </p>
        )}
      </div>
      <section className="faq section-gap">
        {site.faqs.map((item) => (
          <details key={item.question}>
            <summary>
              {item.question}
              <ChevronDown size={18} />
            </summary>
            <p>{item.answer}</p>
          </details>
        ))}
      </section>
    </div>
  )
}
