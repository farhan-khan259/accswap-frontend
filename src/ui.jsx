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
  Facebook,
  Heart,
  Inbox,
  Music2,
  Play,
  Repeat2,
  X,
} from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'
import { getPublicData, publicOnly } from './public-data.js'

export const AppContext = createContext(null)
export const useApp = () => useContext(AppContext)
export async function api(path, options = {}) {
  if (publicOnly) {
    if (options.method && options.method !== 'GET')
      throw new Error('This feature is not available in the public preview.')
    return getPublicData(path)
  }
  const { body, headers, ...rest } = options
  const form = body instanceof FormData
  const response = await fetch('/api' + path, {
    ...rest,
    credentials: 'same-origin',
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
    const requestUrl = new URL(path, window.location.origin)
    const isGet = !rest.method || rest.method === 'GET'
    const legacyFacebookFilter =
      response.status === 400 &&
      requestUrl.pathname === '/listings' &&
      requestUrl.searchParams.get('platform') === 'facebook' &&
      data.error?.includes('Invalid option')
    const sampleRead =
      response.status === 404 &&
      (requestUrl.pathname.startsWith('/listings/') ||
        requestUrl.pathname === '/seller/accswap_examples')
    if (isGet && (legacyFacebookFilter || sampleRead)) {
      const sample = getPublicData(path)
      if (sample) return sample
    }
    throw new Error(data.error || 'Unable to complete the request.')
  }
  return data
}
export const post = (path, body = {}) => api(path, { method: 'POST', body })
export const put = (path, body) => api(path, { method: 'PUT', body })
export function uploadImage(file) {
  const body = new FormData()
  body.append('file', file)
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
export const imagePath = (id) => '/api/media/' + id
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
  ({ youtube: 'YouTube', facebook: 'Facebook', tiktok: 'TikTok' })[value] ??
  value
export const toAuth = (path) => '/auth?next=' + encodeURIComponent(path)
export const hrefFor = (item) => '/listing/' + item._id

export function Logo({ name = 'Accswap', media }) {
  return (
    <Link className="brand" to="/" aria-label={name + ' home'}>
      <span className="brand-mark">
        {media ? (
          <img src={imagePath(media)} alt="" />
        ) : (
          <Repeat2 size={21} strokeWidth={2.8} />
        )}
      </span>
      <span>{name}</span>
    </Link>
  )
}
export function PlatformIcon({ platform, size = 15 }) {
  if (platform === 'youtube') return <Play size={size} fill="currentColor" />
  if (platform === 'facebook') return <Facebook size={size} />
  return <Music2 size={size} />
}
export function Chip({ value }) {
  return <span className={'chip chip-' + value}>{friendly(value)}</span>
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
export function Modal({ title, children, onClose }) {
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
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-label={title}
        tabIndex={-1}
      >
        <div className="modal-title">
          <h2>{title}</h2>
          <button className="icon-button" onClick={onClose} aria-label="Close">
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
export function ListingCard({ item }) {
  const formatMoney = useMoney()
  const { user, favorites, toggleSave } = useApp()
  const loc = useLocation()
  const photo = item.cover ? imagePath(item.cover) : item.featureImage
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
            <span>
              {item.platform === 'youtube' ? 'Subscribers' : 'Followers'}
            </span>
          </div>
          <div>
            <strong>{item.audienceCountry || item.language || 'English'}</strong>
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
export function FormActions({ children, back, onBack, busy }) {
  return (
    <div className="form-actions">
      {back && (
        <Button variant="outline" type="button" onClick={onBack}>
          Back
        </Button>
      )}
      <Button disabled={busy} type="submit">
        {busy ? 'Saving…' : children}
        <ArrowRight size={16} />
      </Button>
    </div>
  )
}
