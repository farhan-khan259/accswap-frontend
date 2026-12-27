import React, { useEffect, useRef, useState } from 'react'
import {
  Activity,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  ChartNoAxesCombined,
  CircleDollarSign,
  ClipboardList,
  Flag,
  Gavel,
  Headphones,
  LayoutDashboard,
  LockKeyhole,
  LogOut,
  Mail,
  ImagePlus,
  MessageSquare,
  Search,
  Settings2,
  Send,
  ShieldCheck,
  UsersRound,
  Wallet,
  X,
} from 'lucide-react'
import {
  Link,
  Navigate,
  NavLink,
  useLocation,
  useNavigate,
  useParams,
  useSearchParams,
} from 'react-router-dom'
import {
  ActionLink,
  api,
  Button,
  Chip,
  Data,
  Empty,
  ErrorBox,
  Field,
  Loading,
  Modal,
  PageHead,
  Pagination,
  PlatformIcon,
  TransferCountdown,
  centsInput,
  field,
  friendly,
  formatMoney,
  imagePath,
  isStaff,
  labelPlatform,
  LogoMark,
  params,
  post,
  put,
  time,
  uploadImage,
  useApp,
  useData,
  Avatar,
} from './ui.jsx'

const sections = [
  ['overview', 'Overview', LayoutDashboard],
  ['listings', 'Listings', ClipboardList],
  ['users', 'Users & identity', UsersRound],
  ['deals', 'Deals & disputes', Gavel],
  ['account-details', 'Account details', LockKeyhole],
  ['payments', 'Deposits', CreditIcon],
  ['payouts', 'Withdrawals', Wallet],
  ['messages', 'Support messages', MessageSquare],
  ['tickets', 'Support tickets', Headphones],
  ['reports', 'Listing reports', Flag],
  ['settings', 'Site settings', Settings2],
  ['audit', 'Audit log', Activity],
]
function CreditIcon(props) {
  return <CircleDollarSign {...props} />
}
const finance = ['payments', 'payouts', 'settings', 'audit', 'account-details']
const statuses = {
  users: ['pending', 'verified', 'rejected'],
  listings: [
    'draft',
    'pending',
    'live',
    'rejected',
    'hidden',
    'reserved',
    'sold',
  ],
  deals: [
    'funded',
    'transferring',
    'confirmed',
    'account_secured',
    'payment_sent',
    'payment_received',
    'seven_day_hold',
    'disputed',
    'complete',
    'refunded',
  ],
  payments: ['draft', 'pending', 'review', 'paid', 'rejected'],
  payouts: ['pending', 'paid', 'rejected'],
  tickets: ['open', 'approved', 'rejected', 'resolved'],
  reports: ['open', 'resolved'],
}
export function AdminLogin() {
  const { user, loading, setUser, site } = useApp()
  const location = useLocation()
  const navigate = useNavigate()
  const returnTo = location.state?.from
  const destination =
    typeof returnTo === 'string' &&
    (returnTo === '/admin' || returnTo.startsWith('/admin/')) &&
    returnTo !== '/admin/login'
      ? returnTo
      : '/admin'
  const [form, setForm] = useState({ email: '', password: '' })
  const [state, setState] = useState({
    busy: false,
    error: location.state?.error || '',
  })
  async function submit(event) {
    event.preventDefault()
    setState({ busy: true, error: '' })
    try {
      const account = await post('/auth/admin/login', form)
      setUser(account)
      navigate(destination, { replace: true })
    } catch (error) {
      setState({ busy: false, error: error.message })
    }
  }
  if (loading)
    return (
      <main id="main" className="admin-login-page">
        <Loading />
      </main>
    )
  if (isStaff(user)) return <Navigate to="/admin" replace />
  return (
    <div className="admin-login-page">
      <header className="admin-login-header">
        <Link className="admin-shell-brand" to="/">
          <LogoMark className="staff-mark" />
          <span>{site.siteName} <small>Admin</small></span>
        </Link>
        <Link className="text-link" to="/">
          Back to website
        </Link>
      </header>
      <main id="main" className="admin-login-main">
        <section className="panel admin-login-card">
          <div className="admin-login-heading">
            <LogoMark className="staff-mark" />
            <div>
              <h1>Admin sign in</h1>
              <p>Sign in with an authorized admin or moderator account.</p>
            </div>
          </div>
          <form className="stack" onSubmit={submit}>
            <ErrorBox text={state.error} />
            <Field label="Email">
              <span className="auth-input">
                <Mail size={17} aria-hidden="true" />
                <input
                  type="email"
                  required
                  autoComplete="username"
                  placeholder="you@example.com"
                  value={form.email}
                  onChange={field(setForm, 'email')}
                />
              </span>
            </Field>
            <Field label="Password">
              <span className="auth-input">
                <LockKeyhole size={17} aria-hidden="true" />
                <input
                  type="password"
                  required
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  value={form.password}
                  onChange={field(setForm, 'password')}
                />
              </span>
            </Field>
            <Button type="submit" disabled={state.busy}>
              {state.busy ? 'Signing in…' : 'Sign in to admin'}{' '}
              <ArrowRight size={17} />
            </Button>
          </form>
        </section>
      </main>
    </div>
  )
}
export function Admin() {
  const { section = 'overview' } = useParams()
  const { user, site, setUser, toast } = useApp()
  const navigate = useNavigate()
  const [unreadMessages, setUnreadMessages] = useState(0)
  useEffect(() => {
    let active = true
    const load = () => api('/admin/messages').then((rows) => {
      if (active) setUnreadMessages(rows.reduce((total, row) => total + (row.unreadCount || 0), 0))
    }).catch(() => {})
    load()
    const timer = setInterval(load, 3000)
    window.addEventListener('accswap:admin-chat-read', load)
    return () => {
      active = false
      clearInterval(timer)
      window.removeEventListener('accswap:admin-chat-read', load)
    }
  }, [])
  const items = sections.filter(
    ([slug]) => user.role === 'admin' || !finance.includes(slug),
  )
  const title = items.find(([slug]) => slug === section)?.[1]
  async function logout() {
    try {
      await post('/auth/logout')
      setUser(null)
      navigate('/admin/login', { replace: true })
    } catch (error) {
      toast(error.message)
    }
  }
  return (
    <>
      <header className="admin-shell-header">
        <Link className="admin-shell-brand" to="/admin">
          <LogoMark className="staff-mark" />
          <span>{site.siteName} <small>Admin</small></span>
        </Link>
        <div className="admin-shell-actions">
          <Link className="admin-storefront-link" to="/">
            View website <ArrowUpRight size={15} />
          </Link>
          <span className="admin-shell-user">
            <strong>{user.name}</strong>
            <small>{friendly(user.role)}</small>
          </span>
          <Button variant="outline" onClick={logout}>
            <LogOut size={16} /> Sign out
          </Button>
        </div>
      </header>
      <main id="main" className="wrap route-space workspace-layout admin-layout">
        <aside className="workspace-nav admin-nav">
          <div className="workspace-identity">
            <LogoMark className="staff-mark" />
            <div>
              <strong>{site.siteName} admin</strong>
              <small>{friendly(user.role)} workspace</small>
            </div>
          </div>
          <nav aria-label="Administration">
            {items.map(([slug, label, Icon]) => (
              <NavLink
                key={slug}
                to={'/admin' + (slug === 'overview' ? '' : '/' + slug)}
                end={slug === 'overview'}
              >
                <Icon size={18} />
                {label}
                {slug === 'messages' && unreadMessages > 0 && (
                  <span className="chat-unread-count" aria-label={`${unreadMessages} unread messages`}>
                    {unreadMessages > 99 ? '99+' : unreadMessages}
                  </span>
                )}
              </NavLink>
            ))}
          </nav>
        </aside>
        <div className="workspace-content">
          {!title ? (
            <ErrorBox text="This admin section is unavailable." />
          ) : section === 'overview' ? (
            <Overview />
          ) : section === 'settings' ? (
            <SiteSettings />
          ) : section === 'messages' ? (
            <AdminMessages />
          ) : section === 'account-details' ? (
            <AccountDetails />
          ) : (
            <Records key={section} section={section} title={title} />
          )}
        </div>
      </main>
    </>
  )
}
function AccountDetails() {
  const rows = useData('/admin/account-details')
  const [selected, setSelected] = useState(null)
  const [details, setDetails] = useState(null)
  const [error, setError] = useState('')
  async function show(row) {
    setDetails(null)
    setError('')
    setSelected(row)
    try { setDetails(await api('/admin/account-details/' + row._id)) }
    catch (err) { setError(err.message) }
  }
  return <><PageHead title="Account details" description="Private seller submissions for escrow." /><Data state={rows}>{(items) => items.length ? <div className="stack">{items.map((row) => <div className="panel spacing row-actions" key={row._id}><span>{row.title} · {row.platform} · {time(row.accountDetailsSubmittedAt)}</span><Button onClick={() => show(row)}>View details</Button></div>)}</div> : <Empty title="No account details submitted" />}</Data>{selected && <Modal title={selected.title} onClose={() => { setSelected(null); setDetails(null) }}><ErrorBox text={error} />{details && <dl className="key-values"><div><dt>Account Email / Username</dt><dd className="preserve">{details.username}</dd></div><div><dt>Account Password</dt><dd className="preserve">{details.password}</dd></div><div><dt>2FA / Backup Codes / Recovery Info</dt><dd className="preserve">{details.recovery || '—'}</dd></div></dl>}</Modal>}</>
}
function AdminMessages() {
  const { id } = useParams()
  const [threads, setThreads] = useState({
    loading: true,
    data: null,
    error: '',
  })
  const [query, setQuery] = useState('')
  const rows = threads.data || []
  const visible = rows.filter((row) => {
    const customer = row.people.find(
      (person) => String(person._id) !== String(row.source),
    )
    return [customer?.name, customer?.email, row.lastMessage]
      .filter(Boolean)
      .some((value) => value.toLowerCase().includes(query.toLowerCase()))
  })
  useEffect(() => {
    let active = true
    const load = () =>
      api('/admin/messages')
        .then((data) => {
          if (active) setThreads({ loading: false, data, error: '' })
        })
        .catch((error) => {
          if (active)
            setThreads((previous) => ({
              ...previous,
              loading: false,
              error: error.message,
            }))
        })
    load()
    const timer = setInterval(load, 3000)
    window.addEventListener('accswap:admin-chat-read', load)
    return () => {
      active = false
      clearInterval(timer)
      window.removeEventListener('accswap:admin-chat-read', load)
    }
  }, [])
  return (
    <>
      <PageHead
        title="Support messages"
        description="Read and reply to customer support conversations."
      />
      {threads.loading && !threads.data ? (
        <Loading />
      ) : threads.error && !threads.data ? (
        <ErrorBox text={threads.error} />
      ) : (
        <>
          {threads.error && <ErrorBox text={threads.error} />}
          <div className={'panel chat-layout' + (id ? ' chat-selected' : '')}>
            <aside className="chat-list">
              <label className="searchbox">
                <Search size={17} />
                <input
                  aria-label="Search support messages"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Search conversations"
                />
              </label>
              {!visible.length ? (
                <Empty title="No support conversations" />
              ) : (
                visible.map((row) => {
                  const customer = row.people.find(
                    (person) => String(person._id) !== String(row.source),
                  )
                  return (
                    <Link
                      key={row._id}
                      to={'/admin/messages/' + row._id}
                      className={id === row._id ? 'active' : ''}
                    >
                      <Avatar person={customer} name="U" />
                      <div>
                        <strong>
                          {customer?.name || 'Support conversation'}
                        </strong>
                        <small>{row.lastMessage || 'No messages yet'}</small>
                      </div>
                      {row.unreadCount > 0 && (
                        <span className="chat-unread-count" aria-label={`${row.unreadCount} unread messages`}>
                          {row.unreadCount > 99 ? '99+' : row.unreadCount}
                        </span>
                      )}
                    </Link>
                  )
                })
              )}
            </aside>
            {id ? (
              <AdminSupportThread key={id} id={id} />
            ) : (
              <div className="chat-empty">
                <Empty
                  title="Select a conversation"
                  detail="Choose a customer conversation to review and reply."
                />
              </div>
            )}
          </div>
        </>
      )}
    </>
  )
}
function AdminSupportThread({ id }) {
  const { user } = useApp()
  const thread = useData('/admin/messages/' + id)
  const [rows, setRows] = useState([])
  const [older, setOlder] = useState([])
  const [hasMore, setHasMore] = useState(true)
  const [body, setBody] = useState('')
  const [image, setImage] = useState('')
  const [error, setError] = useState('')
  const [sending, setSending] = useState(false)
  const scroll = useRef(null)
  const latest = useRef('')
  useEffect(() => {
    let active = true
    const load = () =>
      api('/admin/messages/' + id + '/messages')
        .then((data) => {
          if (active) {
            setRows(data)
            setError('')
            window.dispatchEvent(new Event('accswap:admin-chat-read'))
          }
        })
        .catch((err) => {
          if (active) setError(err.message)
        })
    load()
    const timer = setInterval(load, 8000)
    return () => {
      active = false
      clearInterval(timer)
    }
  }, [id])
  useEffect(() => {
    const key = rows.at(-1)?._id
    if (key && key !== latest.current && scroll.current) {
      scroll.current.scrollTop = scroll.current.scrollHeight
      latest.current = key
    }
  }, [rows])
  async function loadOlder() {
    try {
      const next = await api(
        '/admin/messages/' +
          id +
          '/messages?before=' +
          (older[0] || rows[0])._id,
      )
      setOlder([...next, ...older])
      setHasMore(next.length === 50)
    } catch (err) {
      setError(err.message)
    }
  }
  async function attach(event) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    setSending(true)
    setError('')
    try {
      setImage(await uploadImage(file))
    } catch (err) {
      setError(err.message)
    } finally {
      setSending(false)
    }
  }
  async function send(event) {
    event.preventDefault()
    if (!body.trim() && !image) return
    setSending(true)
    setError('')
    try {
      const message = await post('/admin/messages/' + id + '/messages', {
        body,
        image: image || undefined,
      })
      setRows((previous) => [...previous, message])
      setBody('')
      setImage('')
    } catch (err) {
      setError(err.message)
    } finally {
      setSending(false)
    }
  }
  const displayed = [
    ...new Map([...older, ...rows].map((row) => [row._id, row])).values(),
  ]
  return (
    <Data state={thread}>
      {(data) => {
        const customer = data.people.find(
          (person) => String(person._id) !== String(data.source),
        )
        return (
          <section className="thread admin-message-thread">
            <header>
              <Link
                to="/admin/messages"
                aria-label="Back to support messages"
                className="icon-button"
              >
                <ArrowLeft size={19} />
              </Link>
              <div>
                <strong>{customer?.name || data.title}</strong>
                <small>{customer?.email || 'Customer support conversation'}</small>
              </div>
            </header>
            <div className="message-scroll" ref={scroll}>
              {rows.length >= 50 && hasMore && (
                <Button variant="text" onClick={loadOlder}>
                  Load earlier messages
                </Button>
              )}
              {!displayed.length && <Empty title="No messages yet" />}
              {displayed.map((row) => (
                <article
                  key={row._id}
                  className={
                    'bubble' +
                    (String(row.sender) === String(user._id) ? ' mine' : '')
                  }
                >
                  <div>
                    <small>
                      {row.staff
                        ? 'Accswap team'
                        : row.name || customer?.name || 'Customer'}
                    </small>
                    {row.image && (
                      <a
                        href={imagePath(row.image)}
                        target="_blank"
                        rel="noreferrer"
                      >
                        <img src={imagePath(row.image)} alt="Chat attachment" />
                      </a>
                    )}
                    {row.body && <p className="preserve">{row.body}</p>}
                  </div>
                  <small>{time(row.createdAt)}</small>
                </article>
              ))}
            </div>
            <ErrorBox text={error} />
            {image && (
              <div className="attachment">
                <img src={imagePath(image)} alt="Attachment preview" />
                <button
                  aria-label="Remove attachment"
                  onClick={() => setImage('')}
                >
                  <X size={15} />
                </button>
              </div>
            )}
            <form className="composer" onSubmit={send}>
              <label className="icon-button file-button" title="Attach image">
                <ImagePlus size={19} />
                <input
                  className="sr-only"
                  aria-label="Attach image"
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  disabled={sending}
                  onChange={attach}
                />
              </label>
              <input
                aria-label="Message"
                value={body}
                maxLength={1800}
                onChange={(event) => setBody(event.target.value)}
                placeholder="Reply to customer"
              />
              <Button
                aria-label="Send reply"
                type="submit"
                disabled={sending || (!body.trim() && !image)}
              >
                <Send size={17} />
              </Button>
            </form>
          </section>
        )
      }}
    </Data>
  )
}
function Overview() {
  const result = useData('/admin/overview')
  const { user } = useApp()
  return (
    <>
      <PageHead
        title="Admin overview"
        description="Review marketplace activity and handle outstanding work."
        action={
          <ActionLink to="/marketplace" variant="outline">
            View marketplace <ArrowUpRight size={16} />
          </ActionLink>
        }
      />
      <Data state={result}>
        {(row) => (
          <>
            <div className="stat-grid admin-stats">
              {[
                [UsersRound, 'Registered users', row.users, 'users'],
                ...(user.role === 'admin'
                  ? [
                      [
                        ShieldCheck,
                        'Identity checks awaiting review',
                        row.pendingIdentity,
                        'users?status=pending',
                      ],
                    ]
                  : []),
                [ClipboardList, 'Live listings', row.listings, 'listings'],
                [
                  ClipboardList,
                  'Listings awaiting review',
                  row.pending,
                  'listings?status=pending',
                ],
                [Gavel, 'Open disputes', row.disputes, 'deals?status=disputed'],
                [
                  Headphones,
                  'Open tickets',
                  row.tickets,
                  'tickets?status=open',
                ],
                ...(user.role === 'admin'
                  ? [
                      [
                        Wallet,
                        'Pending withdrawals',
                        row.payouts,
                        'payouts?status=pending',
                      ],
                      [
                        ChartNoAxesCombined,
                        'Completed deal volume',
                        formatMoney(row.volume),
                        'deals?status=complete',
                      ],
                      [
                        CircleDollarSign,
                        'Marketplace fees',
                        formatMoney(row.fees),
                        'deals?status=complete',
                      ],
                    ]
                  : []),
              ].map(([Icon, label, value, to]) => (
                <Link key={label} to={'/admin/' + to} className="panel stat">
                  <Icon size={20} />
                  <strong>{value}</strong>
                  <span>{label}</span>
                </Link>
              ))}
            </div>
            <section className="panel spacing section-gap">
              <div className="split">
                <h2>Recent admin activity</h2>
                {user.role === 'admin' && (
                  <ActionLink variant="outline" to="/admin/audit">
                    Audit log
                  </ActionLink>
                )}
              </div>
              {row.recent.length ? (
                <div className="records">
                  {row.recent.map((item) => (
                    <div className="record-row" key={item._id}>
                      <strong>{item.action}</strong>
                      <small>{time(item.createdAt)}</small>
                    </div>
                  ))}
                </div>
              ) : (
                <Empty title="No admin activity yet" />
              )}
            </section>
          </>
        )}
      </Data>
    </>
  )
}
const manualCryptoMethods = new Set([
  'usdt_bep20',
  'usdt_trc20',
  'bitcoin_btc',
])
const manualCryptoLabels = {
  usdt_bep20: 'USDT · BSC (BEP20)',
  usdt_trc20: 'USDT · TRON (TRC20)',
  bitcoin_btc: 'Bitcoin (BTC)',
}

function description(section, row) {
  const ref = row._id.slice(-7).toUpperCase()
  if (section === 'listings')
    return [
      row.title || 'Untitled draft',
      <span className="admin-platform-summary">
        <PlatformIcon platform={row.platform} size={13} />
        {labelPlatform(row.platform)} ·{' '}
        {row.price ? formatMoney(row.price) : 'No price'}
      </span>,
    ]
  if (section === 'users') return [row.name, row.email + ' · @' + row.username]
  if (section === 'deals')
    return [row.title, (row.transactionId != null ? 'Transaction ID #' + row.transactionId + ' · ' : '') + friendly(row.mode) + ' · ' + formatMoney(row.price)]
  if (section === 'payments')
    return [
      (manualCryptoMethods.has(row.method)
        ? row.method === 'bitcoin_btc'
          ? formatMoney(row.amount) + ' · ' + manualCryptoLabels[row.method]
          : (row.amount / 100).toFixed(2) +
            ' · ' +
            manualCryptoLabels[row.method]
        : formatMoney(row.amount) + ' · ' + friendly(row.method)),
      row.account
        ? row.account.name + ' · ' + row.account.email
        : 'Reference ' + ref,
    ]
  if (section === 'payouts')
    return [formatMoney(row.amount) + ' · ' + row.network, row.destination]
  if (section === 'tickets')
    return [
      row.subject,
      emailChangeAddress(row) && row.type === 'email_change'
        ? emailChangeAddress(row) + ' · ' + row.message
        : row.message,
    ]
  if (section === 'reports') return ['Report ' + ref, row.reason]
  return [row.action, 'Actor ' + row.actor + ' · Target ' + row.target]
}
function emailChangeAddress(row) {
  if (row.requestedEmail) return row.requestedEmail
  const matches =
    String(row.message || '').match(
      /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi,
    ) || []
  return matches.length === 1 ? matches[0] : ''
}
function Records({ section, title }) {
  const { user, site, toast } = useApp()
  const [qs, setQs] = useSearchParams()
  const [search, setSearch] = useState(qs.get('q') || '')
  const result = useData('/admin/records/' + section + '?' + qs.toString())
  const [row, setRow] = useState(null),
    [editing, setEditing] = useState(null),
    [action, setAction] = useState(''),
    [message, setMessage] = useState(''),
    [reviewCredit, setReviewCredit] = useState(''),
    [confirm, setConfirm] = useState(false),
    [error, setError] = useState(''),
    [busy, setBusy] = useState(false)
  const [dealClock, setDealClock] = useState(Date.now())
  useEffect(() => {
    if (row?.status !== 'seven_day_hold') return
    setDealClock(Date.now())
    const timer = setInterval(() => setDealClock(Date.now()), 1000)
    return () => clearInterval(timer)
  }, [row?.status, row?.releaseAt])
  const identity = useData(
    section === 'users' &&
      user.role === 'admin' &&
      row?.identityVerification?.status
      ? '/admin/users/' + row._id + '/identity'
      : null,
  )
  const update = (values) =>
    setQs(params({ ...Object.fromEntries(qs), ...values }))
  const reset = (current) => {
    setRow(current)
    setEditing(null)
    setAction('')
    setMessage('')
    setReviewCredit(current?.amount ? (current.amount / 100).toFixed(2) : '')
    setConfirm(false)
    setError('')
  }
  const choose = (key) => {
    setAction(key)
    setMessage(
      key === 'approve_email_change'
        ? 'Your email change request was approved. Verify your new email before signing in again.'
        : key === 'reject_email_change'
          ? 'Your email change request was not approved. Please contact support if you need help.'
          : '',
    )
    setReviewCredit(row?.amount ? (row.amount / 100).toFixed(2) : '')
    setConfirm(false)
    setError('')
  }
  const allowed = () => {
    if (section === 'listings')
      return (
        {
          pending: ['publish', 'reject'],
          live: ['hide', row.featured ? 'unfeature' : 'feature'],
        }[row.status] || []
      )
    if (section === 'users' && user.role === 'admin' && row.role !== 'admin')
      return [
        row.blocked ? 'unblock' : 'block',
        row.role === 'moderator' ? 'user' : 'moderator',
        ...(row.identityVerification?.status === 'pending'
          ? ['approve_kyc', 'reject_kyc']
          : []),
        ...(site.demo &&
        row.kyc !== 'verified' &&
        row.identityVerification?.status !== 'pending'
          ? ['verify_demo']
          : []),
      ]
    if (section === 'deals' && user.role === 'admin')
      return (
        {
          disputed: ['resume', 'refund'],
          confirmed: [...(!row.escrowWorkflow && row.releaseAt && new Date(row.releaseAt) <= new Date() ? ['release'] : []), 'refund'],
          transferring: ['refund'],
          funded: [row.platform === 'youtube' ? 'start_hold' : 'secure', 'refund'],
          account_secured: ['refund'],
          payment_sent: ['refund'],
          payment_received: ['release', 'refund'],
          seven_day_hold: [...(row.releaseAt && new Date(row.releaseAt).getTime() <= dealClock ? ['release'] : []), 'refund'],
        }[row.status] || []
      )
    if (section === 'payouts' && row.status === 'pending')
      return ['paid', 'rejected']
    if (section === 'tickets') {
      if (row.type === 'email_change')
        return ['open', 'resolved'].includes(row.status) &&
          !row.emailChangeDecision
          ? [
              'approve_email_change',
              'reject_email_change',
              ...(row.status === 'open' ? ['reply', 'resolve'] : []),
            ]
          : []
      return ['reply', 'resolve']
    }
    if (section === 'reports' && row.status === 'open') return ['resolve']
    if (section === 'payments' && row.status === 'pending')
      return manualCryptoMethods.has(row.method)
        ? ['approve', 'reject']
        : ['reconcile']
    if (
      section === 'payments' &&
      row.method === 'changenow' &&
      row.status === 'review'
    )
      return ['approve', 'reject']
    return []
  }
  const save = async (e) => {
    e.preventDefault()
    setError('')
    setBusy(true)
    try {
      const payload =
        section === 'payouts'
          ? { status: action, reference: message }
          : section === 'tickets'
                ? action === 'approve_email_change' ||
                  action === 'reject_email_change'
                  ? { action, response: message }
                  : {
                      status: action === 'resolve' ? 'resolved' : 'open',
                      response: message,
                    }
            : section === 'payments'
              ? {
                  action,
                  note: message,
                  ...(row.method === 'changenow' &&
                  row.status === 'review' &&
                  action === 'approve'
                    ? { amount: centsInput(reviewCredit) }
                    : {}),
                }
            : { action, confirmed: confirm, note: message }
      const updated = await post('/admin/' + section + '/' + row._id, payload)
      if (section === 'deals') {
        setRow((current) => ({ ...current, ...updated }))
        setAction('')
        setMessage('')
      } else setRow(null)
      result.reload()
      toast('Admin action saved.')
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }
  async function saveListing(e) {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      const updated = await put('/admin/listings/' + row._id, {
        ...editing,
        price: centsInput(editing.price),
      })
      reset(updated)
      result.reload()
      toast('Listing updated.')
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }
  const actionLabels = {
    publish: 'Verify and publish',
    reject: 'Reject',
    hide: 'Hide listing',
    feature: 'Feature listing',
    unfeature: 'Remove feature',
    block: 'Suspend user',
    unblock: 'Restore access',
    user: 'Remove moderator role',
    moderator: 'Make moderator',
    verify_demo: 'Approve demo KYC',
    approve_kyc: 'Approve identity verification',
    reject_kyc: 'Reject identity verification',
    release: row?.platform === 'youtube' ? 'Complete Deal & Release Funds' : 'Mark Deal Completed',
    secure: 'Mark Account Secured',
    start_hold: 'Start 7-Day Transfer Hold',
    refund: 'Refund wallet',
    resume: 'Resume deal',
    paid: 'Record payout as paid',
    rejected: 'Reject payout',
    reply: 'Reply',
    resolve: 'Resolve',
    approve_email_change: 'Approve email change',
    reject_email_change: 'Reject email change',
    reconcile: 'Check payment status',
    approve: 'Approve deposit',
  }
  const needNote =
    section === 'payouts' ||
    section === 'tickets' ||
    section === 'deals' ||
    ['reject', 'hide', 'reject_kyc'].includes(action) ||
    (section === 'payments' &&
      (action === 'reject' ||
        (row?.method === 'changenow' &&
          row?.status === 'review' &&
          ['approve', 'reject'].includes(action))))
  return (
    <>
      <PageHead
        title={title}
        description={
          {
            listings:
              'Review public proof, confirm transfer eligibility, and manage marketplace visibility.',
            users:
              'Manage account access, moderators, and identity-check status.',
            deals:
              'Review deal history, refund eligible wallet charges, and resolve disputes.',
            payments: 'Inspect payment orders and reconcile pending deposits.',
            payouts:
              'Review withdrawal requests and record confirmed settlements.',
            tickets: 'Respond to support and account requests.',
            reports: 'Review reports submitted by marketplace users.',
            audit: 'See who changed marketplace records and settings.',
          }[section]
        }
      />
      <form
        className="admin-tools"
        onSubmit={(e) => {
          e.preventDefault()
          update({ q: search.trim(), page: '' })
        }}
      >
        <label className="searchbox">
          <Search size={17} />
          <input
            aria-label={'Search ' + title.toLowerCase()}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={'Search ' + title.toLowerCase()}
          />
        </label>
        {statuses[section] && (
          <select
            aria-label="Filter by status"
            value={qs.get('status') || ''}
            onChange={(e) => update({ status: e.target.value, page: '' })}
          >
            <option value="">All statuses</option>
            {statuses[section].map((x) => (
              <option key={x} value={x}>
                {friendly(x)}
              </option>
            ))}
          </select>
        )}
        <Button variant="outline" type="submit">
          Search
        </Button>
      </form>
      <Data state={result}>
        {(data) =>
          data.items.length ? (
            <>
              <div className="panel table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Record</th>
                      <th>Status</th>
                      <th>Created</th>
                      <th>
                        <span className="sr-only">Open</span>
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.items.map((current) => {
                      const [name, detail] = description(section, current)
                      const state =
                        current.status ||
                        (section === 'users'
                          ? current.blocked
                            ? 'blocked'
                            : current.identityVerification?.status ||
                              current.kyc
                          : 'logged')
                      return (
                        <tr key={current._id}>
                          <td>
                            <strong>{name}</strong>
                            {section === 'deals' && (
                              <span className="admin-deal-platform">
                                {current.platform && <PlatformIcon platform={current.platform} size={14} />}
                                {current.platform ? labelPlatform(current.platform) : 'Platform unavailable'}
                              </span>
                            )}
                            <small>{detail}</small>
                          </td>
                          <td>
                            <Chip value={state} />
                          </td>
                          <td>{time(current.createdAt)}</td>
                          <td>
                            <Button
                              variant="outline"
                              onClick={() => reset(current)}
                            >
                              Review <ArrowRight size={14} />
                            </Button>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
              <Pagination {...data} onChange={(page) => update({ page })} />
            </>
          ) : (
            <Empty title="No matching records" />
          )
        }
      </Data>
      {row && (
        <Modal
          title={description(section, row)[0]}
          className={section === 'deals' ? 'admin-deal-modal' : ''}
          onClose={() => setRow(null)}
        >
          <div className="stack">
            <p className="muted preserve">{description(section, row)[1]}</p>
            <dl className="key-values">
              <div>
                <dt>{section === 'deals' && row.platform === 'youtube' ? 'Transaction ID' : 'Record ID'}</dt>
                <dd>{section === 'deals' && row.platform === 'youtube' && row.transactionId != null ? '#' + row.transactionId : row._id}</dd>
              </div>
              {section === 'tickets' &&
                row.type === 'email_change' &&
                emailChangeAddress(row) && (
                  <div>
                    <dt>Requested new email</dt>
                    <dd>{emailChangeAddress(row)}</dd>
                  </div>
                )}
              {section === 'deals' &&
                user.role === 'admin' &&
                (row.accessEmail || row.buyerAccountEmail) && (
                  <div>
                    <dt>{row.platform === 'youtube' ? 'Buyer’s YouTube Manager Email' : 'Buyer’s access email'}</dt>
                    <dd>{row.accessEmail || row.buyerAccountEmail}</dd>
                  </div>
                )}
              {section === 'deals' && row.platform === 'youtube' && <><div><dt>Escrow Mode</dt><dd>Full Escrow (7-Day Brand Account)</dd></div><div><dt>Amount held</dt><dd>{row.funded ? formatMoney((row.funded.credits || 0) + (row.funded.crypto || 0)) + ' (' + formatMoney(row.price) + ' payout + ' + formatMoney(row.fee) + ' fee)' : 'Unavailable'}</dd></div></>}
              {[
                'status',
                'role',
                'kyc',
                'verification',
                'country',
                'fee',
                'releaseAt',
                'settlement',
                'reviewNote',
                'network',
                'reviewedAt',
                'response',
              ]
                .filter((k) => row[k] !== undefined && row[k] !== '')
                .map((k) => (
                  <div key={k}>
                    <dt>{friendly(k)}</dt>
                    <dd>
                      {k === 'fee'
                        ? formatMoney(row[k]) + (section === 'deals' && row.platform !== 'youtube' ? ' (Escrow Fee Only)' : '')
                        : ['releaseAt', 'reviewedAt'].includes(k)
                          ? time(row[k])
                          : String(row[k])}
                    </dd>
                  </div>
                ))}
            </dl>
            {section === 'deals' && row.platform === 'youtube' && row.status === 'seven_day_hold' && <TransferCountdown releaseAt={row.releaseAt} />}
            {section === 'deals' && row.buyer && (
              <p><Link className="text-link" to={'/seller/' + row.buyer} target="_blank">View buyer’s Accswap profile <ArrowUpRight size={14} /></Link></p>
            )}
            {section === 'users' && (
              <p><Link className="text-link" to={'/seller/' + row._id} target="_blank">View Accswap profile <ArrowUpRight size={14} /></Link></p>
            )}
            {section === 'deals' && row.facebookProfileLink && user.role === 'admin' && (
              <p><a className="text-link" href={row.facebookProfileLink} target="_blank" rel="noreferrer">Open buyer’s Facebook profile <ArrowUpRight size={14} /></a></p>
            )}
            {section === 'listings' && row.url && (
              <>
                <div className="notice">
                  Ownership proof: <strong>{row.proof || '—'}</strong>
                </div>
                <div className="row-actions">
                  <a
                    className="text-link"
                    href={row.url}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Open profile <ArrowUpRight size={15} />
                  </a>
                  <Link className="text-link" to={'/listing/' + row._id}>
                    View full listing
                  </Link>
                </div>
              </>
            )}
            {section === 'reports' && (
              <Link className="text-link" to={'/listing/' + row.listing}>
                Open reported listing
              </Link>
            )}
            {section === 'payments' && row.account && (
              <dl className="key-values">
                <div>
                  <dt>Account</dt>
                  <dd>
                    {row.account.name} · @{row.account.username}
                    <br />
                    {row.account.email}
                  </dd>
                </div>
              </dl>
            )}
            {section === 'payments' && row.method === 'changenow' && (
              <dl className="key-values">
                <div>
                  <dt>ChangeNOW exchange</dt>
                  <dd>{row.changeNowId || 'No exchange ID returned'}</dd>
                </div>
                <div>
                  <dt>Quoted deposit</dt>
                  <dd>
                    {row.changeNowPayinAmount || '—'} {row.asset || ''} ·{' '}
                    {row.network || '—'}
                  </dd>
                </div>
                <div>
                  <dt>Wallet credit and 2% platform fee</dt>
                  <dd>
                    {formatMoney(row.amount)} +{' '}
                    {formatMoney(row.changeNowFee || 0)} ={' '}
                    {formatMoney(row.amount + (row.changeNowFee || 0))}
                  </dd>
                </div>
                <div>
                  <dt>Expected USDT output</dt>
                  <dd>
                    {row.changeNowExpectedToAmount || '—'} USDT ·{' '}
                    {row.changeNowToNetwork || 'BSC'}
                  </dd>
                </div>
                <div>
                  <dt>Provider status / observed input</dt>
                  <dd>
                    {row.changeNowProviderStatus || '—'} ·{' '}
                    {row.changeNowReceivedAmount || '—'} {row.asset || ''}
                  </dd>
                </div>
                <div>
                  <dt>Observed USDT output</dt>
                  <dd>{row.changeNowReceivedToAmount || '—'} USDT</dd>
                </div>
                <div>
                  <dt>Pay-in address</dt>
                  <dd>{row.changeNowPayinAddress || '—'}</dd>
                </div>
                <div>
                  <dt>Payout address</dt>
                  <dd>{row.changeNowPayoutAddress || '—'}</dd>
                </div>
                {row.changeNowPayinHash && (
                  <div>
                    <dt>Pay-in transaction</dt>
                    <dd>{row.changeNowPayinHash}</dd>
                  </div>
                )}
                {row.changeNowPayoutHash && (
                  <div>
                    <dt>Pay-out transaction</dt>
                    <dd>{row.changeNowPayoutHash}</dd>
                  </div>
                )}
              </dl>
            )}
            {section === 'payments' && row.proof && (
              <div className="identity-document-grid">
                <a
                  href={imagePath(row.proof)}
                  target="_blank"
                  rel="noreferrer"
                >
                  <img src={imagePath(row.proof)} alt="Payment receipt" />
                  <span>Payment screenshot</span>
                </a>
              </div>
            )}
            {section === 'users' &&
              user.role === 'admin' &&
              row.identityVerification?.status && (
                <Data state={identity}>
                  {({ submission, history }) => (
                    <section className="identity-review">
                      <h3>Identity review and proof</h3>
                      <dl className="key-values">
                        <div>
                          <dt>Document type</dt>
                          <dd>{friendly(submission.documentType)}</dd>
                        </div>
                        <div>
                          <dt>Status</dt>
                          <dd>{friendly(submission.status)}</dd>
                        </div>
                        <div>
                          <dt>Submitted</dt>
                          <dd>{time(submission.submittedAt)}</dd>
                        </div>
                        {submission.reviewedAt && (
                          <div>
                            <dt>Reviewed</dt>
                            <dd>{time(submission.reviewedAt)}</dd>
                          </div>
                        )}
                        {submission.reviewNote && (
                          <div>
                            <dt>Review note</dt>
                            <dd>{submission.reviewNote}</dd>
                          </div>
                        )}
                      </dl>
                      {submission.status === 'pending' && (
                        <>
                          <dl className="key-values">
                            <div>
                              <dt>Legal name</dt>
                              <dd>{submission.legalName}</dd>
                            </div>
                            <div>
                              <dt>Document number</dt>
                              <dd>{submission.documentNumber}</dd>
                            </div>
                            <div>
                              <dt>Address</dt>
                              <dd>{submission.address}</dd>
                            </div>
                          </dl>
                          <div className="identity-document-grid">
                            {[
                              ['Front side', submission.front],
                              ['Back side', submission.back],
                            ].map(([label, image]) => (
                              <a
                                href={imagePath(image)}
                                target="_blank"
                                rel="noreferrer"
                                key={label}
                              >
                                <img src={imagePath(image)} alt={label} />
                                <span>{label}</span>
                              </a>
                            ))}
                          </div>
                        </>
                      )}
                      {submission.video && (
                        <div className="identity-video-proof">
                          <h4>Current video proof</h4>
                          <video
                            src={imagePath(submission.video)}
                            controls
                            preload="metadata"
                          />
                        </div>
                      )}
                      {history.map((entry, index) => (
                        <div className="identity-video-proof" key={index}>
                          <h4>
                            Previous {friendly(entry.status)} submission ·{' '}
                            {time(entry.submittedAt)}
                          </h4>
                          {entry.reviewNote && <p>{entry.reviewNote}</p>}
                          <video
                            src={imagePath(entry.video)}
                            controls
                            preload="metadata"
                          />
                        </div>
                      ))}
                    </section>
                  )}
                </Data>
              )}
            {section === 'deals' && (
              <>
                {row.platform === 'youtube' && row.status === 'funded' && <p>Ask the seller to add the escrow agent as owner, then add the buyer’s manager email before starting the hold.</p>}
                {row.platform === 'youtube' && row.status === 'seven_day_hold' && <p>After the hold ends, promote the buyer to primary owner and remove the seller and agent before releasing funds.</p>}
                {row.platform !== 'youtube' && row.status === 'payment_received' && <p>Hand over the account before completing the deal. No seller wallet payout will be made.</p>}
                <div className="timeline">
                  {row.timeline?.map((entry, i) => (
                    <div key={i}>
                      <span />
                      <div>
                        <strong>{entry.status === 'seven_day_hold' ? '7-Day Hold Started' : friendly(entry.status)}</strong>
                        <small>{time(entry.at)}</small>
                        {entry.note && <p>{entry.note}</p>}
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}
            {section === 'listings' &&
              ['pending', 'live', 'rejected', 'hidden'].includes(
                row.status,
              ) && (
                <Button
                  variant="outline"
                  onClick={() => {
                    choose('')
                    setEditing(
                      editing
                        ? null
                        : {
                            title: row.title,
                            description: row.description || '',
                            category: row.category,
                            price: row.price / 100,
                          },
                    )
                  }}
                >
                  {editing ? 'Close edit form' : 'Edit listing details'}
                </Button>
              )}
            {editing && (
              <form className="stack admin-confirm" onSubmit={saveListing}>
                <ErrorBox text={error} />
                <Field label="Listing title">
                  <input
                    required
                    maxLength={90}
                    value={editing.title}
                    onChange={field(setEditing, 'title')}
                  />
                </Field>
                <Field label="Category">
                  <select
                    required
                    value={editing.category}
                    onChange={field(setEditing, 'category')}
                  >
                    {site.categories.map((category) => (
                      <option key={category}>{category}</option>
                    ))}
                  </select>
                </Field>
                <Field label="Price (USD)">
                  <input
                    required
                    type="number"
                    min="1"
                    step=".01"
                    value={editing.price}
                    onChange={field(setEditing, 'price')}
                  />
                </Field>
                <Field label="Description">
                  <textarea
                    rows={4}
                    maxLength={3500}
                    value={editing.description}
                    onChange={field(setEditing, 'description')}
                  />
                </Field>
                <Button type="submit" disabled={busy}>
                  Save listing details
                </Button>
              </form>
            )}
            <div className={section === 'deals' ? 'admin-deal-actions' : 'row-actions'}>
              {section === 'deals' && row.platform !== 'youtube' && row.status !== 'payment_received' && !['complete', 'refunded'].includes(row.status) && <><Button className="deal-release-button" disabled>Mark Deal Completed</Button><p className="admin-deal-action-hint">Available after the seller confirms payment. No wallet payout.</p></>}
              {allowed().map((key) => (
                <React.Fragment key={key}><Button
                  key={key}
                  variant={action === key || key === 'secure' || key === 'start_hold' ? 'primary' : 'outline'}
                  className={key === 'release' ? 'deal-release-button' : undefined}
                  onClick={() => {
                    setEditing(null)
                    choose(key)
                  }}
                >
                  {key === 'secure' && <LockKeyhole size={16} />}
                  {section === 'payments' && key === 'reject'
                    ? 'Reject deposit'
                    : actionLabels[key]}
                </Button>{key === 'start_hold' && <p className="admin-deal-action-hint">Click to start the 7-day brand account waiting period.</p>}{key === 'start_hold' && <><Button className="deal-release-button" disabled><LockKeyhole size={16} /> Complete Deal &amp; Release Funds</Button><p className="admin-deal-action-hint">Unlocks after the 7-day hold · Releases {formatMoney(row.price)} to the seller.</p></>}{key === 'release' && row.platform !== 'youtube' && <p className="admin-deal-action-hint">Closes deal &amp; marks listing as sold. No wallet payout.</p>}{key === 'release' && row.platform === 'youtube' && <p className="admin-deal-action-hint">After transferring ownership, releases {formatMoney(row.price)} to the seller’s wallet.</p>}</React.Fragment>
              ))}
              {section === 'deals' && row.platform === 'youtube' && row.status === 'seven_day_hold' && (!row.releaseAt || new Date(row.releaseAt).getTime() > dealClock) && <><Button className="deal-release-button" disabled><LockKeyhole size={16} /> Complete Deal &amp; Release Funds</Button><p className="admin-deal-action-hint">Unlocks after the 7-day waiting period · Releases {formatMoney(row.price)} to the seller’s wallet.</p></>}
            </div>
            {section === 'deals' && <DealTranscript id={row._id} />}
            {action && (
              <form className="stack admin-confirm" onSubmit={save}>
                <ErrorBox text={error} />
                {section === 'deals' && action === 'refund' && <div className="notice">{row.funded ? `Refund ${formatMoney((row.funded.credits || 0) + (row.funded.crypto || 0))} to the buyer’s wallet: ${formatMoney(row.funded.credits || 0)} service credits and ${formatMoney(row.funded.crypto || 0)} crypto balance. The deal will close and the listing will be restored if eligible.` : 'The buyer’s original wallet funding will be returned and the deal will close.'}{row.platform !== 'youtube' && ' Any payment made directly between buyer and seller is not returned by Accswap.'}</div>}
                {action === 'publish' && (
                  <label className="check">
                    <input
                      required
                      type="checkbox"
                      checked={confirm}
                      onChange={(e) => setConfirm(e.target.checked)}
                    />{' '}
                    I checked the public ownership code and confirmed that this
                    listing has an authorized transfer process.
                  </label>
                )}
                {needNote && (
                  <Field
                    label={
                      section === 'payouts'
                        ? action === 'paid'
                          ? 'External payment receipt or transaction reference'
                          : 'Rejection reason'
                        : section === 'tickets'
                          ? action === 'approve_email_change'
                            ? 'Approval message to user'
                            : action === 'reject_email_change'
                              ? 'Rejection message to user'
                              : 'Message to user'
                          : section === 'payments' &&
                              row.method === 'changenow' &&
                              row.status === 'review'
                            ? 'Review decision note'
                            : 'Reason'
                    }
                  >
                    <textarea
                      required
                      minLength={section === 'tickets' ? 3 : 5}
                      maxLength={
                        section === 'tickets'
                          ? 2000
                          : section === 'payouts'
                            ? 240
                            : 650
                      }
                      rows={3}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                    />
                  </Field>
                )}
                {section === 'payments' &&
                  row.method === 'changenow' &&
                  row.status === 'review' &&
                  action === 'approve' && (
                    <Field
                      label="Wallet credit to approve (USD)"
                      hint="The verified amount cannot exceed the originally requested wallet credit."
                    >
                      <input
                        required
                        type="number"
                        min="0.01"
                        max={(row.amount / 100).toFixed(2)}
                        step=".01"
                        value={reviewCredit}
                        onChange={(e) => setReviewCredit(e.target.value)}
                      />
                    </Field>
                  )}
                <Button type="submit" disabled={busy}>
                  {busy
                    ? 'Saving…'
                    : 'Confirm ' + actionLabels[action].toLowerCase()}
                </Button>
              </form>
            )}
          </div>
        </Modal>
      )}
    </>
  )
}
function DealTranscript({ id }) {
  const [open, setOpen] = useState(false)
  const rows = useData(open ? '/admin/deals/' + id + '/messages' : null)
  const [reply, setReply] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  async function send(e) {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      await post('/admin/deals/' + id + '/messages', { body: reply })
      setReply('')
      rows.reload()
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }
  return (
    <>
      <Button variant="outline" onClick={() => setOpen(!open)}>
        {open ? 'Hide deal messages' : 'Review deal messages'}
      </Button>
      {open && (
        <>
          <Data state={rows}>
            {(items) =>
              items.length ? (
                <div className="transcript">
                  {items.map((item) => (
                    <article key={item._id}>
                      <strong>{item.name}</strong>
                      <small>{time(item.createdAt)}</small>
                      <p className="preserve">{item.body}</p>
                      {item.image && (
                        <a
                          href={(import.meta.env.VITE_API_URL || '').replace(/\/$/, '') + '/api/media/' + item.image}
                          target="_blank"
                          rel="noreferrer"
                        >
                          Open attachment
                        </a>
                      )}
                    </article>
                  ))}
                </div>
              ) : (
                <p>No deal messages.</p>
              )
            }
          </Data>
          <form className="stack" onSubmit={send}>
            <ErrorBox text={error} />
            <Field label="Message to buyer and seller">
              <textarea
                required
                maxLength={1800}
                value={reply}
                onChange={(e) => setReply(e.target.value)}
              />
            </Field>
            <Button type="submit" disabled={busy}>
              Send as Accswap team
            </Button>
          </form>
        </>
      )}
    </>
  )
}
function SiteSettings() {
  const { site, refreshSite, toast } = useApp()
  const [form, setForm] = useState(() => ({
    ...site,
    heroImage: site.heroImage || null,
    categoriesText: site.categories.join(', '),
    minimum: site.fees.minimum / 100,
    pin: site.pinPrice / 100,
    reseller: site.resellerPrice / 100,
  }))
  const [error, setError] = useState(''),
    [busy, setBusy] = useState(false)
  const change = (key) => field(setForm, key)
  const save = async (e) => {
    e.preventDefault()
    setError('')
    setBusy(true)
    try {
      const payload = {
        ...form,
        logo: null,
        categories: [
          ...new Set(
            form.categoriesText
              .split(',')
              .map((value) => value.trim())
              .filter(Boolean),
          ),
        ],
        fees: { ...form.fees, minimum: centsInput(form.minimum) },
        pinPrice: centsInput(form.pin),
        resellerPrice: centsInput(form.reseller),
        holdDays: Number(form.holdDays),
      }
      await put('/admin/settings', payload)
      await refreshSite()
      toast('Website settings published.')
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }
  return (
    <>
      <PageHead
        title="Site settings"
        description="Manage brand identity, marketplace content, fees, and payment availability."
      />
      <form className="stack" onSubmit={save}>
        <ErrorBox text={error} />

        <section className="panel spacing stack">
          <h2>Brand and homepage</h2>
          <div className="form-grid">
            {[
              ['siteName', 'Brand name'],
              ['headline', 'Homepage headline'],
              ['tagline', 'Homepage description'],
              ['announcement', 'Announcement bar'],
            ].map(([key, label]) => (
              <Field
                key={key}
                label={label}
                wide={key === 'tagline' || key === 'announcement'}
              >
                <input
                  required={key !== 'announcement'}
                  value={form[key] || ''}
                  onChange={change(key)}
                />
              </Field>
            ))}
            <p className="wide muted">
              The Accswap logo and blue, black and white site palette are fixed
              for a consistent look across every page.
            </p>
            {[
              ['heroImage', 'Homepage image'],
            ].map(([key, label]) => (
              <div className="stack" key={key}>
                <Field label={label}>
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    disabled={busy}
                    onChange={async (e) => {
                      const file = e.target.files[0]
                      if (!file) return
                      setBusy(true)
                      setError('')
                      try {
                        const value = await uploadImage(file)
                        setForm((p) => ({ ...p, [key]: value }))
                      } catch (err) {
                        setError(err.message)
                      } finally {
                        setBusy(false)
                      }
                    }}
                  />
                </Field>
                {form[key] && (
                  <div className="row-actions">
                    <img
                      className="brand-preview"
                      src={imagePath(form[key])}
                      alt={label + ' preview'}
                    />
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setForm((p) => ({ ...p, [key]: null }))}
                    >
                      Use default image
                    </Button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
        <section className="panel spacing stack">
          <h2>Listings and deal rules</h2>
          <Field
            label="Listing categories"
            hint="Separate category names with commas."
          >
            <input
              value={form.categoriesText}
              onChange={change('categoriesText')}
              required
            />
          </Field>
          <div className="row-actions">
            {['youtube', 'facebook', 'tiktok', 'instagram'].map((value) => (
              <label key={value} className="check">
                <input
                  type="checkbox"
                  checked={
                    value === 'facebook' ||
                    form.enabledPlatforms.includes(value)
                  }
                  disabled={value === 'facebook'}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      enabledPlatforms: e.target.checked
                        ? [...p.enabledPlatforms, value]
                        : p.enabledPlatforms.filter((x) => x !== value),
                    }))
                  }
                />
                <PlatformIcon platform={value} />
                {labelPlatform(value)}
              </label>
            ))}
          </div>
          <div className="form-grid">
            {['standard', 'verified', 'premium'].map((tier) => (
              <Field
                key={tier}
                label={friendly(tier) + ' fee (%)'}
              >
                <input
                  type="number"
                  required
                  min="0"
                  max="30"
                  step=".01"
                  value={form.fees[tier]}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      fees: { ...p.fees, [tier]: Number(e.target.value) },
                    }))
                  }
                />
              </Field>
            ))}
            {[
              ['minimum', 'Minimum fee (USD)', 1],
              ['holdDays', 'YouTube review window (days)', 7],
              ['pin', 'Two-week pin price (USD; 1 month is double)', 1],
              ['reseller', 'Premium price per month (USD)', 1],
            ].map(([key, label, min]) => (
              <Field key={key} label={label}>
                <input
                  required
                  type="number"
                  min={min}
                  max={key === 'holdDays' ? 30 : 1000000}
                  step={key === 'holdDays' ? 1 : '.01'}
                  value={form[key]}
                  onChange={change(key)}
                />
              </Field>
            ))}
          </div>
        </section>
        <section className="panel spacing stack">
          <h2>Payments and support</h2>
          <div className="row-actions">
            <label className="check">
              <input
                type="checkbox"
                checked={form.enableHeleket || false}
                onChange={change('enableHeleket')}
              />
              Enable Heleket crypto invoices
            </label>
            <label className="check">
              <input
                type="checkbox"
                checked={form.enableChangeNow || false}
                onChange={change('enableChangeNow')}
              />
              Enable ChangeNOW Crypto Pay
            </label>
          </div>
          <p className="muted">
            Heleket invoices require HELEKET_MERCHANT_ID and HELEKET_API_KEY
            in the backend environment; the API key must never be added to
            frontend settings. ChangeNOW uses fixed-rate quotes and documented
            status polling; its API key and USDT-on-BSC receiving address stay
            in the backend environment.
          </p>
          {form.enableHeleket &&
            !site.demo &&
            !site.methods?.heleket && (
              <div className="notice">
                Heleket deposits are not active. Configure the merchant ID,
                rotated API key, and public HTTPS API_ORIGIN in the backend
                environment, then restart the backend.
              </div>
            )}
          {form.enableChangeNow &&
            !site.demo &&
            !site.methods?.changenow && (
              <div className="notice">
                ChangeNOW Crypto Pay is not active. Configure
                CHANGENOW_API_KEY and CHANGENOW_PAYOUT_ADDRESS in the backend
                environment, then restart the backend.
              </div>
            )}
          <div className="form-grid">
            <Field label="Support email">
              <input
                type="email"
                required
                value={form.supportEmail || ''}
                onChange={change('supportEmail')}
              />
            </Field>
            <Field label="Support WhatsApp">
              <input
                type="tel"
                value={form.supportWhatsapp || ''}
                onChange={change('supportWhatsapp')}
              />
            </Field>
            <Field label="Telegram support username">
              <input
                value={form.supportTelegram || ''}
                onChange={change('supportTelegram')}
                placeholder="Username without @"
                maxLength={32}
                pattern="[A-Za-z0-9_]{5,32}"
              />
            </Field>
          </div>
        </section>
        <section className="panel spacing stack">
          <h2>Policies and FAQs</h2>
          {[
            ['terms', 'Terms'],
            ['privacy', 'Privacy policy'],
            ['refundPolicy', 'Refund policy'],
          ].map(([key, label]) => (
            <Field key={key} label={label}>
              <textarea
                rows={4}
                required
                maxLength={4000}
                value={form[key] || ''}
                onChange={change(key)}
              />
            </Field>
          ))}
          {form.faqs.map((item, index) => (
            <div className="faq-edit stack" key={index}>
              <Field label={'Question ' + (index + 1)}>
                <input
                  required
                  value={item.question}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      faqs: p.faqs.map((faq, i) =>
                        i === index
                          ? { ...faq, question: e.target.value }
                          : faq,
                      ),
                    }))
                  }
                />
              </Field>
              <Field label="Answer">
                <textarea
                  required
                  value={item.answer}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      faqs: p.faqs.map((faq, i) =>
                        i === index ? { ...faq, answer: e.target.value } : faq,
                      ),
                    }))
                  }
                />
              </Field>
              <Button
                variant="outline"
                type="button"
                onClick={() =>
                  setForm((p) => ({
                    ...p,
                    faqs: p.faqs.filter((_faq, i) => i !== index),
                  }))
                }
              >
                Remove question
              </Button>
            </div>
          ))}
          <Button
            variant="outline"
            type="button"
            disabled={form.faqs.length >= 15}
            onClick={() =>
              setForm((p) => ({
                ...p,
                faqs: [...p.faqs, { question: '', answer: '' }],
              }))
            }
          >
            Add FAQ
          </Button>
        </section>
        <Button type="submit" disabled={busy}>
          {busy ? 'Publishing…' : 'Publish settings'} <ArrowRight size={16} />
        </Button>
      </form>
    </>
  )
}
