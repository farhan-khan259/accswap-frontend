import { displayAmount } from './preferences.js'
import React, {
  createContext,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
} from 'react'
import {
  ArrowLeft,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  CircleAlert,
  Clock,
  Crown,
  Heart,
  Inbox,
  Pin,
  ShieldCheck,
  X,
} from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'
import { publicOnly } from './public-data.js'

export const AppContext = createContext(null)
export const useApp = () => useContext(AppContext)
export const apiBase =
  (import.meta.env.VITE_API_URL || '').replace(/\/$/, '') + '/api'
export async function api(path, options = {}) {
  const { body, headers, ...rest } = options
  const form = body instanceof FormData
  const response = await fetch(apiBase + path, {
    ...rest,
    credentials: 'include',
    headers: {
      ...(body !== undefined && !form
        ? { 'Content-Type': 'application/json' }
        : {}),
      ...headers,
    },
    body: form ? body : body === undefined ? undefined : JSON.stringify(body),
  })
  const type = response.headers.get('content-type') || ''
  if (!type.includes('application/json'))
    throw new Error('Accswap’s server is unavailable. Please try again.')
  const data = await response.json()
  if (!response.ok) {
    throw new Error(data.error || 'Unable to complete the request.')
  }
  return data
}
export const post = (path, body = {}) => api(path, { method: 'POST', body })
export const put = (path, body) => api(path, { method: 'PUT', body })
export function uploadImage(file, purpose = 'general') {
  const body = new FormData()
  body.append('file', file)
  if (purpose !== 'general') body.append('purpose', purpose)
  return post('/media', body).then((row) => row._id)
}
export function useData(path) {
  const [state, setState] = useState({ loading: true, data: null, error: '' })
  const [version, refresh] = useState(0)
  useEffect(() => {
    if (!path) {
      setState({ loading: false, data: null, error: '' })
      return
    }
    const ctrl = new AbortController()
    setState({ loading: true, data: null, error: '' })
    api(path, { signal: ctrl.signal })
      .then((data) => setState({ loading: false, data, error: '' }))
      .catch((error) => {
        if (!ctrl.signal.aborted)
          setState({ loading: false, data: null, error: error.message })
      })
    return () => ctrl.abort()
  }, [path, version])
  return {
    ...state,
    reload: () => refresh((value) => value + 1),
    setData: (data) => setState({ data, loading: false, error: '' }),
  }
}
export const formatMoney = (value = 0) => displayAmount(value)
export function useMoney() {
  const { currency, rate } = useApp()
  return (value = 0) => displayAmount(value, currency, rate)
}
export const compact = (value = 0) =>
  new Intl.NumberFormat('en', {
    notation: 'compact',
    maximumFractionDigits: 1,
  }).format(value)
function lastActiveLabel(value) {
  if (!value) return null
  const timestamp = new Date(value).getTime()
  if (!Number.isFinite(timestamp)) return null
  const minutes = Math.floor(Math.max(0, Date.now() - timestamp) / 60000)
  if (minutes < 1) return 'Active just now'
  if (minutes < 60)
    return `Active ${minutes} ${minutes === 1 ? 'minute' : 'minutes'} ago`
  const hours = Math.floor(minutes / 60)
  if (hours < 24)
    return `Active ${hours} ${hours === 1 ? 'hour' : 'hours'} ago`
  const days = Math.floor(hours / 24)
  if (days < 30) return `Active ${days} ${days === 1 ? 'day' : 'days'} ago`
  const months = Math.floor(days / 30)
  if (months < 12)
    return `Active ${months} ${months === 1 ? 'month' : 'months'} ago`
  const years = Math.floor(months / 12)
  return `Active ${years} ${years === 1 ? 'year' : 'years'} ago`
}
export function PresenceBadge({ person, compact = false }) {
  const label = person?.online ? 'Online' : lastActiveLabel(person?.lastSeenAt)
  if (!label) return null
  return (
    <span className={'presence-badge' + (compact ? ' compact' : '') + (!person?.online ? ' offline' : '')}>
      <span className="presence-dot" aria-hidden="true" />
      {label}
    </span>
  )
}
export function Avatar({ person, name = '', size = '', className = '' }) {
  const presence = person?.online ? 'Online' : lastActiveLabel(person?.lastSeenAt)
  return (
    <span
      className={'avatar-wrap' + (size ? ' ' + size : '') + (className ? ' ' + className : '')}
    >
      <span className={'avatar' + (size === 'large' ? ' large' : '')}>
        {person?.avatar ? (
          <img src={imagePath(person.avatar)} alt="" />
        ) : (
          (person?.name || name || '?')[0]
        )}
      </span>
      <span
        className={'avatar-presence-dot' + (person?.online ? ' online' : '')}
        aria-label={presence || undefined}
        title={presence || undefined}
      />
    </span>
  )
}
export const friendly = (value) =>
  String(value || '')
    .replaceAll('_', ' ')
    .replace(/^./, (c) => c.toUpperCase())
export const time = (value) =>
  value
    ? new Date(value).toLocaleString(undefined, {
        dateStyle: 'medium',
        timeStyle: 'short',
      })
    : '—'
export const imagePath = (id) => apiBase + '/media/' + id
export const centsInput = (value) => Math.round(Number(value || 0) * 100)
export const field = (setter, key) => (event) =>
  setter((current) => ({
    ...current,
    [key]:
      event.target.type === 'checkbox'
        ? event.target.checked
        : event.target.value,
  }))
export const params = (values) =>
  new URLSearchParams(
    Object.fromEntries(
      Object.entries(values).filter(
        ([, v]) => v !== '' && v !== null && v !== undefined,
      ),
    ),
  ).toString()
export const isStaff = (user) => ['admin', 'moderator'].includes(user?.role)
export const labelPlatform = (value) =>
  ({
    youtube: 'YouTube',
    facebook: 'Facebook',
    instagram: 'Instagram',
    tiktok: 'TikTok',
  })[value] ?? value
export const toAuth = (path) => '/auth?next=' + encodeURIComponent(path)
export const hrefFor = (item) => '/listing/' + item._id

export function LogoMark({ className = 'brand-mark' }) {
  return (
    <span className={className}>
      <img src="/images/accswap-icon.png?v=4" alt="" />
    </span>
  )
}
export function Logo({ name = 'Accswap' }) {
  return (
    <Link className="brand" to="/" aria-label={name + ' home'}>
      <LogoMark />
      <span>{name}</span>
    </Link>
  )
}
export function PlatformIcon({ platform, size = 15 }) {
  const instagramGradientId = useId().replaceAll(':', '')
  const icon = {
    youtube: (
      <>
        <rect x="1" y="4" width="22" height="16" rx="5" fill="#FF0000" />
        <path d="m10 8 6.5 4-6.5 4z" fill="#fff" />
      </>
    ),
    facebook: (
      <>
        <path
          fill="#1877F2"
          d="M24 12.073C24 5.405 18.627 0 12 0S0 5.405 0 12.073c0 6.019 4.388 11.002 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953h-1.513c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.075 24 18.092 24 12.073z"
        />
        <path
          fill="#fff"
          d="M16.667 16.073 17.2 12.6h-3.325v-2.25c0-.949.465-1.874 1.956-1.874h1.513V5.523s-1.374-.235-2.686-.235c-2.741 0-4.533 1.662-4.533 4.669v2.642H7.078v3.47h3.047v7.858a12.1 12.1 0 0 0 3.75 0v-7.854z"
        />
      </>
    ),
    instagram: (
      <>
        <defs>
          <linearGradient
            id={instagramGradientId}
            x1="2"
            y1="22"
            x2="22"
            y2="2"
            gradientUnits="userSpaceOnUse"
          >
            <stop stopColor="#FEDA75" />
            <stop offset=".35" stopColor="#FA7E1E" />
            <stop offset=".62" stopColor="#D62976" />
            <stop offset=".82" stopColor="#962FBF" />
            <stop offset="1" stopColor="#4F5BD5" />
          </linearGradient>
        </defs>
        <rect
          x="3"
          y="3"
          width="18"
          height="18"
          rx="5"
          stroke={`url(#${instagramGradientId})`}
          strokeWidth="2"
        />
        <circle
          cx="12"
          cy="12"
          r="4"
          stroke={`url(#${instagramGradientId})`}
          strokeWidth="2"
        />
        <circle
          cx="17.5"
          cy="6.5"
          r="1.25"
          fill={`url(#${instagramGradientId})`}
        />
      </>
    ),
    tiktok: (
      <>
        <path
          fill="#25F4EE"
          d="M12.525.02h3.91c.08 1.53.63 3.01 1.62 4.15 1.02 1.18 2.48 1.92 4 2.12v4.03a11.5 11.5 0 0 1-5.68-1.98v8.39c-.07 1.35-.52 2.69-1.31 3.79-1.27 1.8-3.47 2.98-5.67 3.02a7.1 7.1 0 0 1-3.84-.99 7.1 7.1 0 0 1-3.36-5.39c-.02-.5-.03-1 .01-1.5.17-1.83 1.07-3.57 2.48-4.75a7.2 7.2 0 0 1 5.92-1.64c.02 1.48-.04 2.96-.04 4.44-1.23-.4-2.69-.29-3.68.53-.72.56-1.13 1.51-1.02 2.42.09.91.65 1.76 1.46 2.19.68.37 1.5.46 2.26.25.88-.24 1.64-.88 2.01-1.72.13-.29.2-.61.21-.92.04-4.38.02-8.76.02-13.14V.02z"
          transform="translate(-1.2 1)"
        />
        <path
          fill="#FE2C55"
          d="M12.525.02h3.91c.08 1.53.63 3.01 1.62 4.15 1.02 1.18 2.48 1.92 4 2.12v4.03a11.5 11.5 0 0 1-5.68-1.98v8.39c-.07 1.35-.52 2.69-1.31 3.79-1.27 1.8-3.47 2.98-5.67 3.02a7.1 7.1 0 0 1-3.84-.99 7.1 7.1 0 0 1-3.36-5.39c-.02-.5-.03-1 .01-1.5.17-1.83 1.07-3.57 2.48-4.75a7.2 7.2 0 0 1 5.92-1.64c.02 1.48-.04 2.96-.04 4.44-1.23-.4-2.69-.29-3.68.53-.72.56-1.13 1.51-1.02 2.42.09.91.65 1.76 1.46 2.19.68.37 1.5.46 2.26.25.88-.24 1.64-.88 2.01-1.72.13-.29.2-.61.21-.92.04-4.38.02-8.76.02-13.14V.02z"
          transform="translate(1.2 -1)"
        />
        <path
          fill="#111"
          d="M12.525.02h3.91c.08 1.53.63 3.01 1.62 4.15 1.02 1.18 2.48 1.92 4 2.12v4.03a11.5 11.5 0 0 1-5.68-1.98v8.39c-.07 1.35-.52 2.69-1.31 3.79-1.27 1.8-3.47 2.98-5.67 3.02a7.1 7.1 0 0 1-3.84-.99 7.1 7.1 0 0 1-3.36-5.39c-.02-.5-.03-1 .01-1.5.17-1.83 1.07-3.57 2.48-4.75a7.2 7.2 0 0 1 5.92-1.64c.02 1.48-.04 2.96-.04 4.44-1.23-.4-2.69-.29-3.68.53-.72.56-1.13 1.51-1.02 2.42.09.91.65 1.76 1.46 2.19.68.37 1.5.46 2.26.25.88-.24 1.64-.88 2.01-1.72.13-.29.2-.61.21-.92.04-4.38.02-8.76.02-13.14V.02z"
        />
      </>
    ),
  }[platform]
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      focusable="false"
      style={{ flex: '0 0 auto' }}
    >
      {icon || <circle cx="12" cy="12" r="10" fill="currentColor" />}
    </svg>
  )
}
export function Chip({ value }) {
  return (
    <span className={'chip chip-' + value}>
      {value === 'premium' && <Crown size={12} fill="currentColor" />}
      {friendly(value)}
    </span>
  )
}
export function TransferCountdown({ releaseAt }) {
  const [now, setNow] = useState(Date.now())
  useEffect(() => {
    setNow(Date.now())
    const timer = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(timer)
  }, [releaseAt])
  const end = new Date(releaseAt).getTime()
  if (!releaseAt || !Number.isFinite(end)) return null
  const seconds = Math.max(0, Math.ceil((end - now) / 1000))
  const values = [Math.floor(seconds / 86400), Math.floor(seconds % 86400 / 3600), Math.floor(seconds % 3600 / 60), seconds % 60]
  return <section className="transfer-countdown" aria-label="7-day waiting period">
    <h2>7-day waiting period</h2>
    <div className="transfer-countdown-heading"><span><Clock size={22} /></span><p>{seconds ? 'Primary ownership can be transferred in' : 'Waiting period complete. The escrow agent can complete the ownership transfer.'}</p></div>
    <div className="transfer-countdown-grid">{values.map((value, index) => <div key={index}><strong>{String(value).padStart(2, '0')}</strong><span>{['days', 'hours', 'minutes', 'seconds'][index]}</span></div>)}</div>
  </section>
}
export function Button({
  children,
  variant = 'primary',
  className = '',
  ...props
}) {
  return (
    <button className={'btn btn-' + variant + ' ' + className} {...props}>
      {children}
    </button>
  )
}
export function ActionLink({ children, to, variant = 'primary' }) {
  return (
    <Link className={'btn btn-' + variant} to={to}>
      {children}
    </Link>
  )
}
export function Field({ label, hint, children, wide = false }) {
  const hintId = useId()
  const control =
    hint &&
    React.isValidElement(children) &&
    ['input', 'select', 'textarea'].includes(children.type)
      ? React.cloneElement(children, { 'aria-describedby': hintId })
      : children
  return (
    <div className={'field' + (wide ? ' wide' : '')}>
      <label className="field-label">
        <span>{label}</span>
        {control}
      </label>
      {hint && <small id={hintId}>{hint}</small>}
    </div>
  )
}
export function ErrorBox({ text }) {
  return text ? (
    <div className="notice error" role="alert">
      <CircleAlert size={17} />
      <span>{text}</span>
    </div>
  ) : null
}
export function ContactSafetyNotice({ onDismiss }) {
  return (
    <aside
      className="safety-notice"
      role="note"
      aria-label="Marketplace safety notice"
    >
      <span className="safety-notice-icon">
        <ShieldCheck size={23} />
      </span>
      <p>
        <strong>Sharing personal contacts is forbidden!</strong> You may be
        banned for that. Always use built-in{' '}
        <Link to="/escrow-services">escrow</Link> for your safety to make a
        deal.
      </p>
      <button
        className="safety-notice-dismiss"
        type="button"
        aria-label="Dismiss safety notice"
        onClick={onDismiss}
      >
        <X size={18} />
      </button>
    </aside>
  )
}
export function Loading() {
  return (
    <div className="empty" role="status">
      <span className="loader" />
      Loading…
    </div>
  )
}
export function Empty({ title = 'Nothing here yet', detail, action }) {
  return (
    <div className="empty">
      <div className="empty-icon">
        <Inbox size={24} />
      </div>
      <strong>{title}</strong>
      {detail && <p>{detail}</p>}
      {action}
    </div>
  )
}
export function Data({ state, children }) {
  return state.loading ? (
    <Loading />
  ) : state.error ? (
    <ErrorBox text={state.error} />
  ) : state.data === null ? null : (
    children(state.data)
  )
}
export function PageHead({ title, description, action }) {
  return (
    <div className="page-head">
      <div>
        <h1>{title}</h1>
        {description && <p>{description}</p>}
      </div>
      {action}
    </div>
  )
}
export function Back({ to, children = 'Back' }) {
  return (
    <Link className="back" to={to}>
      <ArrowLeft size={16} />
      {children}
    </Link>
  )
}
export function Modal({ title, children, onClose, className = '' }) {
  const close = useRef(onClose)
  close.current = onClose
  useEffect(() => {
    const previous = document.activeElement
    const panel = document.getElementById('modal-panel')
    panel?.focus()
    const key = (event) => {
      if (event.key === 'Escape') close.current()
      if (event.key !== 'Tab' || !panel) return
      const nodes = [
        ...panel.querySelectorAll(
          'button:not([disabled]), a[href], input:not([disabled]),select,textarea,[tabindex="0"]',
        ),
      ]
      if (!nodes.length) {
        event.preventDefault()
        return
      }
      const first = nodes[0],
        last = nodes.at(-1)
      if (event.shiftKey && [first, panel].includes(document.activeElement)) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }
    document.addEventListener('keydown', key)
    document.body.classList.add('modal-open')
    return () => {
      document.removeEventListener('keydown', key)
      document.body.classList.remove('modal-open')
      previous?.focus()
    }
  }, [])
  return (
    <div
      className="overlay"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div
        id="modal-panel"
        className={'modal' + (className ? ' ' + className : '')}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        tabIndex={-1}
      >
        <div className="modal-title">
          <h2>{title}</h2>
          <button
            type="button"
            className="icon-button"
            onClick={onClose}
            aria-label="Close"
          >
            <X size={20} />
          </button>
        </div>
        {children}
      </div>
    </div>
  )
}
export function Pagination({ page, pageSize, total, onChange }) {
  const count = Math.max(1, Math.ceil(total / pageSize))
  if (count < 2) return null
  return (
    <div className="pagination">
      <Button
        variant="outline"
        disabled={page <= 1}
        onClick={() => onChange(page - 1)}
      >
        <ChevronLeft size={16} /> Previous
      </Button>
      <span>
        Page {page} of {count}
      </span>
      <Button
        variant="outline"
        disabled={page >= count}
        onClick={() => onChange(page + 1)}
      >
        Next <ChevronRight size={16} />
      </Button>
    </div>
  )
}
function languageCode(value) {
  const name = String(value || 'English').trim()
  const codes = {
    arabic: 'AR',
    bengali: 'BN',
    chinese: 'ZH',
    english: 'EN',
    french: 'FR',
    german: 'DE',
    hindi: 'HI',
    indonesian: 'ID',
    italian: 'IT',
    japanese: 'JA',
    korean: 'KO',
    persian: 'FA',
    portuguese: 'PT',
    punjabi: 'PA',
    russian: 'RU',
    spanish: 'ES',
    turkish: 'TR',
    urdu: 'UR',
  }
  return (
    codes[name.toLowerCase()] ||
    (/^[a-z]{2}$/i.test(name) ? name.toUpperCase() : name.slice(0, 2).toUpperCase())
  )
}
export function ListingCard({ item }) {
  const formatMoney = useMoney()
  const { user, favorites, toggleSave } = useApp()
  const loc = useLocation()
  const photo = item.cover ? imagePath(item.cover) : item.featureImage
  const pinned = item.pinnedUntil && new Date(item.pinnedUntil).getTime() > Date.now()
  return (
    <article className="listing-card">
      <div className={'listing-media media-' + item.platform}>
        <Link to={hrefFor(item)} aria-label={item.title}>
          {photo ? (
            <img src={photo} alt="" loading="lazy" />
          ) : (
            <span className="image-monogram">
              {item.title?.slice(0, 2).toUpperCase()}
            </span>
          )}
        </Link>
        <span className="platform-tag">
          <PlatformIcon platform={item.platform} />
          {labelPlatform(item.platform)}
        </span>
        {pinned && <span className="listing-pin-badge" aria-label="Pinned listing" title="Pinned listing"><Pin size={14} /></span>}
        <div className="listing-image-title">
          <strong>{item.title}</strong>
        </div>
        <div className="listing-card-tags">
          {item.category && <span>{item.category}</span>}
          {item.monetization && (
            <span className="listing-monetized">
              {friendly(item.monetization)}
            </span>
          )}
        </div>
      </div>
      <div className="listing-content">
        <div className="listing-data">
          <div>
            <strong>{compact(item.audience)}</strong>
            <span>{item.platform === 'youtube' ? 'Subscribers' : 'Followers'}</span>
          </div>
          <div>
            <strong>{languageCode(item.language)}</strong>
            <span>Language</span>
          </div>
        </div>
        <div className="listing-bottom">
          <Link className="listing-buy-button" to={hrefFor(item)}>
            <span>Buy {formatMoney(item.price)}</span>
          </Link>
          {item.status !== 'sold' &&
            (user ? (
              <button
                className={
                  'listing-favourite' +
                  (favorites.includes(item._id) ? ' saved' : '')
                }
                onClick={() => toggleSave(item._id)}
                aria-label={
                  favorites.includes(item._id)
                    ? 'Remove from wishlist'
                    : 'Add to wishlist'
                }
              >
                <Heart size={18} />
              </button>
            ) : publicOnly ? (
              <button
                type="button"
                className="listing-favourite"
                aria-label="Wishlist unavailable in preview"
                disabled
              >
                <Heart size={18} />
              </button>
            ) : (
              <Link
                to={toAuth(loc.pathname + loc.search)}
                className="listing-favourite"
                aria-label="Sign in to save listing"
              >
                <Heart size={18} />
              </Link>
            ))}
        </div>
      </div>
    </article>
  )
}
export function Cards({ items, view = 'grid' }) {
  return items.length ? (
    <div className={'cards' + (view === 'list' ? ' card-list' : '')}>
      {items.map((item) => (
        <ListingCard item={item} key={item._id} />
      ))}
    </div>
  ) : (
    <Empty
      title="No listings match"
      detail="Try changing your filters or browse another platform."
    />
  )
}
export function FormActions({ children, back, onBack, busy, disabled = false }) {
  return (
    <div className="form-actions">
      {back && (
        <Button variant="outline" type="button" onClick={onBack}>
          Back
        </Button>
      )}
      <Button disabled={busy || disabled} type="submit">
        {busy ? 'Saving…' : children}
        <ArrowRight size={16} />
      </Button>
    </div>
  )
}
