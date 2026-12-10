import QRCode from 'qrcode'
import React, { useEffect, useRef, useState } from 'react'
import {
  ArrowDownLeft,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Bitcoin,
  CreditCard,
  Copy,
  Clock,
  Crown,
  Gavel,
  HandCoins,
  ImagePlus,
  LockKeyhole,
  MessageSquare,
  Search,
  Send,
  Wallet,
  X,
} from 'lucide-react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import {
  ActionLink,
  Back,
  Button,
  Chip,
  ContactSafetyNotice,
  Data,
  Empty,
  ErrorBox,
  Field,
  Loading,
  Modal,
  PageHead,
  api,
  centsInput,
  field,
  friendly,
  useMoney,
  imagePath,
  post,
  time,
  uploadImage,
  useApp,
  useData,
  apiBase,
  PresenceBadge,
  Avatar,
} from './ui.jsx'

const manualCryptoMethods = new Set([
  'usdt_bep20',
  'usdt_trc20',
  'bitcoin_btc',
])
const pendingDealReturn = () => {
  const id = sessionStorage.getItem('accswap.pendingDealReturnId')
  return id && /^[a-f\d]{24}$/i.test(id) ? '/listing/' + id + '?resumeDeal=1' : ''
}
const resumePendingDeal = (navigate) => {
  const destination = pendingDealReturn()
  if (!destination) return false
  sessionStorage.removeItem('accswap.pendingDealFee')
  sessionStorage.removeItem('accswap.pendingDealPrice')
  navigate(destination)
  return true
}
const isManualCryptoMethod = (method) => manualCryptoMethods.has(method)
const paymentMethodLabels = {
  usdt_bep20: 'USDT · BSC (BEP20)',
  usdt_trc20: 'USDT · TRON (TRC20)',
  bitcoin_btc: 'Bitcoin · BTC',
  changenow: 'Crypto Pay',
  heleket: 'Heleket · Crypto',
  card: 'Bank card',
  demo: 'Demo funds',
}
const paymentMethodDetails = {
  usdt_bep20: 'BNB Smart Chain · BEP20',
  usdt_trc20: 'TRON network · TRC20',
  bitcoin_btc: 'Bitcoin network',
  changenow: 'BTC, USDT TRC20, or USDT ERC20 · fixed rate',
  heleket: 'Hosted crypto invoice',
  card: 'Secure card checkout',
  demo: 'Test balance only',
}
const depositWindowSeconds = 30 * 60

function DealChatImage({ row, other }) {
  const [failed, setFailed] = useState(false)
  const src = row.listingImage ? imagePath(row.listingImage) : row.listingFeatureImage
  useEffect(() => setFailed(false), [src])
  if (!src || failed) return <Avatar person={other} name={row.title} />
  return <span className="avatar"><img src={src} alt="" onError={() => setFailed(true)} /></span>
}

export function Chat() {
  const { id } = useParams()
  const { user, site, toast } = useApp()
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('all')
  const [threads, setThreads] = useState({ loading: true, data: [], error: '' })
  useEffect(() => {
    let active = true
    const load = () =>
      api('/chat')
        .then((data) => {
          if (active) setThreads({ loading: false, data, error: '' })
        })
        .catch((error) => {
          if (active)
            setThreads((p) => ({ ...p, loading: false, error: error.message }))
        })
    load()
    const stream = new EventSource(apiBase + '/chat/events/inbox', {
      withCredentials: true,
    })
    stream.onmessage = load
    window.addEventListener('accswap:chat-read', load)
    const timer = setInterval(load, 8000)
    return () => {
      active = false
      clearInterval(timer)
      stream.close()
      window.removeEventListener('accswap:chat-read', load)
    }
  }, [id])
  const support = threads.data.find((row) => row.kind === 'support')
  const hasUnread = (row) => Number(row?.unreadCount) > 0
  const openSupport = () => {
    if (support) return navigate('/app/chat/' + support._id)
    post('/chat/support')
      .then((thread) => navigate('/app/chat/' + thread._id))
      .catch((err) => toast(err.message))
  }
  const list = threads.data.filter((row) => {
    if (row._id === support?._id) return false
    const other = row.people.find((p) => p._id !== user._id)
    const unread = hasUnread(row)
    return (
      (filter === 'all' ||
        (filter === 'unread' && unread) ||
        filter === row.kind ||
        filter === row.dealStage) &&
      [row.title, other?.name, row._id, row.source].some((value) =>
        value?.toLowerCase().includes(query.toLowerCase()),
      )
    )
  })
  return (
    <>
      <PageHead
        title="Messages"
        description="Talk with sellers and follow your deal conversations."
      />
      {site.announcement && (
        <div className="notice section-gap">{site.announcement}</div>
      )}
      <div className="row-actions section-gap">
        <ActionLink variant="outline" to="/marketplace">
          Find a listing
        </ActionLink>
        <Button
          variant="outline"
          onClick={openSupport}
        >
          Message support
        </Button>
      </div>
      <div className={'panel chat-layout' + (id ? ' chat-selected' : '')}>
        <aside className="chat-list">
          <label className="searchbox">
            <Search size={17} />
            <input
              aria-label="Search conversations"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search chats"
            />
          </label>
          <select
            aria-label="Filter conversations"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          >
            <option value="all">All messages</option>
            <option value="unread">Unread messages</option>
            <option value="inquiry">Listing inquiries</option>
            <option value="deal">Deal rooms</option>
            <option value="funded">Funded deals</option>
            <option value="transferring">Transfer review</option>
            <option value="confirmed">Final approval</option>
            <option value="complete">Completed deals</option>
            <option value="disputed">Disputed deals</option>
            <option value="support">Support conversations</option>
          </select>
          {threads.loading && <Loading />}
          <ErrorBox text={threads.error} />
          {!threads.loading && (
            <div className={'chat-row' + (support?._id === id ? ' active' : '')}>
              <span className="chat-profile-link"><Avatar person={support?.people.find((person) => person._id !== user._id)} name="A" /></span>
              <button type="button" className="chat-conversation-link" onClick={openSupport}>
                <strong>Accswap Admin</strong>
                <small>{support?.lastMessage || 'Message support'}</small>
              </button>
              {hasUnread(support) && (
                <span className="chat-unread-count" aria-label={`${support.unreadCount} unread messages`}>
                  {support.unreadCount > 99 ? '99+' : support.unreadCount}
                </span>
              )}
            </div>
          )}
          {!threads.loading && !list.length && filter !== 'all' && (
            <Empty title="No conversations" />
          )}
          {list.map((row) => {
            const other = row.people.find((u) => u._id !== user._id)
            return (
              <div
                key={row._id}
                className={'chat-row' + (row._id === id ? ' active' : '')}
              >
                {row.kind === 'deal' ? (
                  <span className="chat-profile-link"><DealChatImage row={row} other={other} /></span>
                ) : other && row.kind === 'support' ? (
                  <span className="chat-profile-link">
                    <Avatar person={other} />
                  </span>
                ) : other ? (
                  <Link
                    to={'/seller/' + other._id}
                    className="chat-profile-link"
                    aria-label={'Open ' + other.name + ' profile'}
                    title="View profile"
                  >
                    <Avatar person={other} />
                  </Link>
                ) : (
                  <Avatar name="A" />
                )}
                <Link
                  to={'/app/chat/' + row._id}
                  className="chat-conversation-link"
                >
                  <strong>{row.title}</strong>
                  {other && <PresenceBadge person={other} compact />}
                  <small>
                    {row.dealStage && friendly(row.dealStage) + ' · '}
                    {row.lastMessage || other?.name || 'New conversation'}
                  </small>
                </Link>
                {hasUnread(row) && (
                  <span className="chat-unread-count" aria-label={`${row.unreadCount} unread messages`}>
                    {row.unreadCount > 99 ? '99+' : row.unreadCount}
                  </span>
                )}
              </div>
            )
          })}
        </aside>
        {id ? (
          <Thread key={id} id={id} />
        ) : (
          <div className="chat-empty">
            <Empty
              title="Select a conversation"
              detail="Start a chat from an active listing or your deal room."
            />
          </div>
        )}
      </div>
    </>
  )
}
function Thread({ id }) {
  const { user } = useApp()
  const thread = useData('/chat/' + id)
  const [rows, setRows] = useState([])
  const [older, setOlder] = useState([])
  const [hasMore, setHasMore] = useState(true)
  const [showSafetyNotice, setShowSafetyNotice] = useState(true)
  const [body, setBody] = useState(''),
    [image, setImage] = useState(''),
    [error, setError] = useState(''),
    [sending, setSending] = useState(false)
  const scroll = useRef(null)
  const latest = useRef('')
  useEffect(() => {
    const timer = setInterval(() => thread.reload(), 8000)
    return () => clearInterval(timer)
  }, [id])
  useEffect(() => {
    let active = true
    const load = () =>
      api('/chat/' + id + '/messages')
        .then((data) => {
          if (active) {
            setRows(data)
            window.dispatchEvent(new Event('accswap:chat-read'))
          }
        })
        .catch((err) => {
          if (active) setError(err.message)
        })
    load()
    const stream = new EventSource(apiBase + '/chat/' + id + '/events', {
      withCredentials: true,
    })
    stream.onmessage = load
    const timer = setInterval(load, 10000)
    return () => {
      active = false
      clearInterval(timer)
      stream.close()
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
        '/chat/' + id + '/messages?before=' + (older[0] || rows[0])._id,
      )
      setOlder([...next, ...older])
      setHasMore(next.length === 50)
    } catch (err) {
      setError(err.message)
    }
  }
  async function send(e) {
    e.preventDefault()
    if (!body.trim() && !image) return
    setSending(true)
    setError('')
    try {
      const response = await post('/chat/' + id + '/messages', {
        body,
        image: image || undefined,
      })
      setRows((previous) =>
        previous.some((x) => x._id === response._id)
          ? previous
          : [...previous, response],
      )
      setBody('')
      setImage('')
    } catch (err) {
      setError(err.message)
    } finally {
      setSending(false)
    }
  }
  const attach = async (e) => {
    const file = e.target.files[0]
    e.target.value = ''
    if (!file) return
    setSending(true)
    try {
      setImage(await uploadImage(file))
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
      {(data) => (
        <section className="thread">
          <header>
            <Link
              to="/app/chat"
              aria-label="Back to chats"
              className="icon-button"
            >
              <ArrowLeft size={19} />
            </Link>
            <div>
              {data.people
                .filter((row) => row._id !== user._id)
                .map((row) => (
                  <div className="thread-person" key={row._id}>
                    {data.kind === 'support' ? (
                      <span className="thread-profile-name">
                        <strong>{row.name}</strong>
                      </span>
                    ) : (
                      <Link
                        className="thread-profile-name"
                        to={'/seller/' + row._id}
                      >
                        <strong>{row.name}</strong>
                      </Link>
                    )}
                    <small>{data.title}</small>
                    <PresenceBadge person={row} compact />
                  </div>
                ))}
            </div>
            {data.kind === 'deal' && (
              <Link className="text-link" to={'/app/deals/' + data.source}>
                Deal details
              </Link>
            )}
            {data.kind !== 'support' &&
              data.people
                .filter((row) => row._id !== user._id)
                .map((row) => (
                  <Link
                    key={'profile-' + row._id}
                    className="text-link thread-view-profile"
                    to={'/seller/' + row._id}
                  >
                    View profile
                  </Link>
                ))}
          </header>
          {data.kind !== 'support' && showSafetyNotice && (
            <ContactSafetyNotice onDismiss={() => setShowSafetyNotice(false)} />
          )}
          <div className="message-scroll" ref={scroll}>
            {rows.length >= 50 && hasMore && (
              <Button variant="text" onClick={loadOlder}>
                Load earlier messages
              </Button>
            )}
            {!displayed.length && <Empty title="Start the conversation" />}
            {displayed.map((row) => {
              const admin = row.staff
                ? data.people.find((person) => person._id === row.sender)
                : null
              return (
                <article
                  key={row._id}
                  className={
                    'bubble' +
                    (row.sender === user._id && !row.staff ? ' mine' : '') +
                    (row.staff ? ' staff-message' : '')
                  }
                >
                  {row.staff && (
                    <span className="staff-message-avatar" aria-hidden="true">
                      <Gavel size={17} />
                    </span>
                  )}
                  <div>
                    {row.staff && (
                      <small className="staff-message-label">
                        Admin: {admin?.name || 'Accswap'}
                      </small>
                    )}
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
                    {row.staff && (
                      <time className="staff-message-time">
                        {new Date(row.createdAt).toLocaleTimeString(undefined, {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </time>
                    )}
                  </div>
                  {!row.staff && <small>{time(row.createdAt)}</small>}
                </article>
              )
            })}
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
              onChange={(e) => setBody(e.target.value)}
              placeholder="Write a message"
            />
            <Button
              aria-label="Send message"
              type="submit"
              disabled={sending || (!body.trim() && !image)}
            >
              <Send size={17} />
            </Button>
          </form>
        </section>
      )}
    </Data>
  )
}
export function Deals() {
  const formatMoney = useMoney()
  const rows = useData('/deals')
  const { user } = useApp()
  const [filter, setFilter] = useState('all')
  return (
    <>
      <PageHead
        title="My deals"
        description="Follow transfers, disputes, and completed purchases."
      />
      <Data state={rows}>
        {(data) => {
          const closed = data.filter((row) => row.status === 'complete')
          const items = data.filter(
            (row) =>
              filter === 'all' ||
              (filter === 'purchased' && row.buyer === user._id) ||
              (filter === 'sold' && row.seller === user._id) ||
              filter === row.mode,
          )
          return (
            <>
              <div className="stat-grid">
                {[
                  [
                    'Sales',
                    closed.filter((row) => row.seller === user._id).length,
                  ],
                  [
                    'Purchases',
                    closed.filter((row) => row.buyer === user._id).length,
                  ],
                  [
                    'Active',
                    data.filter(
                      (row) => !['complete', 'refunded'].includes(row.status),
                    ).length,
                  ],
                ].map(([key, value]) => (
                  <div className="panel stat" key={key}>
                    <strong>{value}</strong>
                    <span>{key}</span>
                  </div>
                ))}
              </div>
              <div className="platform-pills section-gap">
                {['all', 'purchased', 'sold', 'fastest'].map(
                  (key) => (
                    <button
                      key={key}
                      className={filter === key ? 'selected' : ''}
                      onClick={() => setFilter(key)}
                    >
                      {friendly(key)}
                    </button>
                  ),
                )}
              </div>
              {items.length ? (
                <div className="panel records">
                  {items.map((row) => (
                    <Link to={'/app/deals/' + row._id} key={row._id}>
                      <div>
                        <strong>{row.title}</strong>
                        <small>
                          {friendly(row.mode)} ·{' '}
                          {row.transactionId != null && <>Transaction ID #{row.transactionId} ·{' '}</>}
                          {row.buyer === user._id ? 'Buying' : 'Selling'} ·{' '}
                          {time(row.createdAt)}
                        </small>
                      </div>
                      <Chip value={row.status} />
                      <strong>{formatMoney(row.price)}</strong>
                    </Link>
                  ))}
                </div>
              ) : (
                <Empty
                  title="No matching deals"
                  action={
                    <ActionLink to="/marketplace" variant="outline">
                      Explore marketplace
                    </ActionLink>
                  }
                />
              )}
            </>
          )
        }}
      </Data>
    </>
  )
}
function DealReview({ deal }) {
  const saved = useData('/deals/' + deal + '/review')
  const [rating, setRating] = useState('5')
  const [comment, setComment] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  async function submit(e) {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      saved.setData(
        await post('/deals/' + deal + '/review', {
          rating: Number(rating),
          comment,
        }),
      )
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }
  return (
    <section className="panel spacing stack section-gap">
      <h2>Review your completed deal</h2>
      {saved.error ? (
        <ErrorBox text={saved.error} />
      ) : saved.loading ? (
        <p>Loading review…</p>
      ) : saved.data ? (
        <div className="stack">
          <strong>{saved.data.rating}/5</strong>
          <p>{saved.data.comment}</p>
          <small>Your review is visible on the seller’s profile.</small>
        </div>
      ) : (
        <form className="stack" onSubmit={submit}>
          <ErrorBox text={error} />
          <Field label="Rating">
            <select value={rating} onChange={(e) => setRating(e.target.value)}>
              {[5, 4, 3, 2, 1].map((number) => (
                <option key={number}>{number}</option>
              ))}
            </select>
          </Field>
          <Field label="Review">
            <textarea
              minLength={3}
              maxLength={650}
              required
              value={comment}
              onChange={(e) => setComment(e.target.value)}
            />
          </Field>
          <Button disabled={busy} type="submit">
            Publish review
          </Button>
        </form>
      )}
    </section>
  )
}
export function Deal() {
  const formatMoney = useMoney()
  const { id } = useParams()
  const { user, toast } = useApp()
  const result = useData('/deals/' + id)
  const navigate = useNavigate()
  const [action, setAction] = useState('')
  const [note, setNote] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [credentials, setCredentials] = useState({ username: '', password: '', recovery: '' })
  const [clock, setClock] = useState(Date.now())
  useEffect(() => {
    let active = true
    const refresh = () => api('/deals/' + id).then((row) => {
      if (active) result.setData(row)
    }).catch(() => {})
    const timer = setInterval(refresh, 8000)
    window.addEventListener('focus', refresh)
    return () => { active = false; clearInterval(timer); window.removeEventListener('focus', refresh) }
  }, [id])
  useEffect(() => {
    const timer = setInterval(() => setClock(Date.now()), 1000)
    return () => clearInterval(timer)
  }, [])
  const start = (key) => {
    setError('')
    setNote('')
    setAction(key)
  }
  const submit = async (e) => {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      if (action === 'account-details') {
        await post('/deals/' + id + '/account-details', credentials)
        setCredentials({ username: '', password: '', recovery: '' })
        result.setData({ ...result.data, accountDetailsSubmittedAt: new Date().toISOString() })
        setAction('')
        toast('Account details submitted privately to admin.')
        return
      }
      result.setData(await post('/deals/' + id + '/action', { action, note }))
      setAction('')
      toast('Deal updated.')
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }
  return (
    <>
      <Back to="/app/deals">My deals</Back>
      <Data state={result}>
        {(row) => {
          const buying = row.buyer === user._id
          const direct = ['instagram', 'tiktok', 'facebook'].includes(row.platform)
          const secured = direct && ['account_secured', 'payment_sent'].includes(row.status)
          const remaining = row.releaseAt ? Math.max(0, new Date(row.releaseAt).getTime() - clock) : 0
          const seconds = Math.floor(remaining / 1000)
          return (
            <>
              <PageHead
                title={row.title}
                description={friendly(row.mode) + ' deal · ' + row._id}
                action={<Chip value={row.status} />}
              />
              {secured && <div className="deal-secured-notice section-gap"><LockKeyhole size={21} /><div><strong>✓ Account secured by Escrow Agent</strong><p>{buying ? `Admin has secured the account credentials. ${row.status === 'account_secured' ? `Please transfer the ${formatMoney(row.price)} payment directly to the seller, then click "Mark Payment Sent" below.` : 'Your payment has been marked as sent. The seller will verify and confirm.'}` : `The admin has secured account access. Once you receive the ${formatMoney(row.price)} payment directly from the buyer, click "Confirm Payment Received" below.`}</p></div></div>}
              {row.status === 'seven_day_hold' && <div className="notice section-gap">7-Day Transfer Hold: {remaining ? `${Math.floor(seconds / 86400)}d ${Math.floor(seconds % 86400 / 3600)}h ${Math.floor(seconds % 3600 / 60)}m ${seconds % 60}s remaining` : 'Hold ended. The escrow agent will complete the ownership transfer.'}</div>}
              <div className={'two-col' + (secured ? ' secured-deal-columns' : '')}>
                <section className={'panel spacing' + (secured ? ' secured-payment-summary' : '')}>
                  <h2>Payment summary</h2>
                  <dl className="key-values">
                    <div>
                      <dt>Listing price</dt>
                      <dd>{formatMoney(row.price)}</dd>
                    </div>
                    {!secured && buying && row.accessEmail && (
                      <div>
                        <dt>
                          {row.platform === 'youtube'
                            ? 'Google access email'
                            : 'Recovery email for handover'}
                        </dt>
                        <dd>
                          <a href={'mailto:' + row.accessEmail}>
                            {row.accessEmail}
                          </a>
                        </dd>
                      </div>
                    )}
                    {!secured && row.facebookProfileLink && (
                      <div>
                        <dt>Facebook profile</dt>
                        <dd>
                          <a
                            href={row.facebookProfileLink}
                            target="_blank"
                            rel="noreferrer"
                          >
                            Open profile
                          </a>
                        </dd>
                      </div>
                    )}
                    <div>
                      <dt>{secured && buying ? 'Escrow fee' : 'Marketplace fee'}</dt>
                      <dd>{formatMoney(row.fee)}{secured && buying ? ' (Paid)' : ''}</dd>
                    </div>
                    {secured ? (buying ? <div className="direct-payment-total"><dt>Amount to pay seller directly</dt><dd>{formatMoney(row.price)}</dd></div> : <div><dt>Escrow fee paid</dt><dd>{formatMoney(row.fee)} (Paid by Buyer)</dd></div>) : direct && <div><dt>{buying ? 'Amount to pay seller directly' : 'Payment received directly from buyer'}</dt><dd>{formatMoney(row.price)}</dd></div>}
                    {!secured && <div>
                      <dt>Collected from wallet</dt>
                      <dd>
                        {formatMoney(row.funded.credits + row.funded.crypto)}
                      </dd>
                    </div>}
                    {row.releaseAt && (
                      <div>
                        <dt>Review period ends</dt>
                        <dd>{time(row.releaseAt)}</dd>
                      </div>
                    )}
                  </dl>
                  {row.mode === 'safest' && (
                    <p className="muted">
                      Only the platform fee is collected through the wallet.
                      Support can help document separate seller payment.
                    </p>
                  )}
                </section>
                <section className={'panel spacing stack' + (secured ? ' secured-deal-actions' : '')}>
                  <h2>Deal actions</h2>
                  {!buying && row.status === 'funded' && !row.sellerAcceptedAt && (
                    <div className="stack">
                      <div className="notice">Buyer has funded this deal. Please accept to proceed.</div>
                      <Button onClick={() => start('accept')}>Accept Deal</Button>
                      <Button variant="outline" onClick={() => start('decline')}>Decline Deal</Button>
                    </div>
                  )}
                  {!buying && row.status === 'funded' && row.sellerAcceptedAt && ['tiktok', 'instagram'].includes(row.platform) && (
                    row.accountDetailsSubmittedAt ? <p>Account details submitted to admin.</p> : <Button onClick={() => start('account-details')}>Submit Account Details</Button>
                  )}
                  {secured && buying && row.status === 'account_secured' && <><Button onClick={() => start('payment_sent')}>Mark Payment Sent</Button><p className="deal-action-hint">Click only after you have transferred the {formatMoney(row.price)} payment to the seller. Seller will verify and confirm.</p></>}
                  {secured && !buying && <><Button disabled={row.status !== 'payment_sent'} onClick={() => start('payment_received')}>Confirm Payment Received</Button><p className="deal-action-hint">{row.status === 'payment_sent' ? `Click only after you have received the ${formatMoney(row.price)} payment from the buyer.` : 'Available after the buyer marks payment as sent.'}</p></>}
                  <Button
                    variant="outline"
                    onClick={() =>
                      post('/deals/' + id + '/thread')
                        .then((thread) => navigate('/app/chat/' + thread._id))
                        .catch((err) => toast(err.message))
                    }
                  >
                    {secured ? null : <MessageSquare size={16} />} Open deal conversation
                  </Button>
                  {!row.escrowWorkflow && !buying && row.status === 'funded' && row.sellerAcceptedAt && <Button onClick={() => start('sent')}>Mark Transferred</Button>}
                  {!row.escrowWorkflow && buying && row.status === 'transferring' && <Button disabled={remaining > 0} onClick={() => start('confirm')}>Confirm successful transfer</Button>}
                  {!secured && ['funded', 'transferring', 'confirmed', 'account_secured', 'payment_sent', 'payment_received', 'seven_day_hold'].includes(
                    row.status,
                  ) && (
                    <Button variant="danger" onClick={() => start('dispute')}>
                      Open dispute
                    </Button>
                  )}
                  <Link className="text-link" to={'/listing/' + row.listing}>
                    View listing <ArrowUpRight size={15} />
                  </Link>
                </section>
              </div>
              {secured && <div className="secured-deal-dispute"><Button variant="danger" onClick={() => start('dispute')}>Open dispute</Button></div>}
              <section className="panel spacing section-gap">
                <h2>Deal timeline</h2>
                <div className="timeline">
                  {row.timeline.map((entry, i) => (
                    <div key={i}>
                      <span />
                      <div>
                        <strong>{friendly(entry.status)}</strong>
                        <small>{time(entry.at)}</small>
                        {entry.note && <p className="preserve">{entry.note}</p>}
                      </div>
                    </div>
                  ))}
                </div>
              </section>
              {buying && row.status === 'complete' && <DealReview deal={id} />}
              {action && (
                <Modal
                  title={
                    {
                      accept: 'Accept deal',
                      decline: 'Decline deal',
                      payment_sent: 'Confirm payment sent directly to seller',
                      payment_received: 'Confirm payment received from buyer',
                      sent: 'Confirm transfer started',
                      confirm: 'Confirm successful transfer',
                      dispute: 'Open a dispute',
                      'account-details': 'Submit Account Details',
                    }[action]
                  }
                  onClose={() => { setAction(''); setCredentials({ username: '', password: '', recovery: '' }) }}
                >
                  <form className="stack" onSubmit={submit}>
                    <ErrorBox text={error} />
                    {action === 'decline' && <p>The buyer will be refunded the amount collected from their wallet, and the listing will become available again.</p>}
                    {action === 'account-details' ? <>
                      <p>Share account details privately with the AccSwap admin. The buyer cannot view this submission.</p>
                      <Field label="Account Email / Username"><input required maxLength={254} value={credentials.username} onChange={(e) => setCredentials({ ...credentials, username: e.target.value })} autoComplete="off" /></Field>
                      <Field label="Account Password"><input required type="password" maxLength={512} value={credentials.password} onChange={(e) => setCredentials({ ...credentials, password: e.target.value })} autoComplete="new-password" /></Field>
                      <Field label="2FA / Backup Codes / Recovery Info"><textarea maxLength={4000} value={credentials.recovery} onChange={(e) => setCredentials({ ...credentials, recovery: e.target.value })} /></Field>
                    </> : <Field
                      label={
                        action === 'dispute'
                          ? 'Describe the issue'
                          : 'Add a note (optional)'
                      }
                    >
                      <textarea
                        required={action === 'dispute'}
                        minLength={action === 'dispute' ? 5 : 0}
                        maxLength={900}
                        value={note}
                        onChange={(e) => setNote(e.target.value)}
                      />
                    </Field>}
                    <Button type="submit" disabled={busy}>
                      Confirm action
                    </Button>
                  </form>
                </Modal>
              )}
            </>
          )
        }}
      </Data>
    </>
  )
}
export function WalletPage({ initialAction = '' }) {
  const formatMoney = useMoney()
  const { site, user, toast, refreshUser } = useApp()
  const result = useData('/wallet')
  const navigate = useNavigate()
  const [qs, setQs] = useSearchParams()
  const [receipt, setReceipt] = useState(null)
  const [qr, setQr] = useState('')
  const [depositStep, setDepositStep] = useState(1)
  const [paymentDeadline, setPaymentDeadline] = useState(null)
  const [remainingSeconds, setRemainingSeconds] = useState(
    depositWindowSeconds,
  )
  const [dialog, setDialog] = useState(initialAction),
    [error, setError] = useState(''),
    [busy, setBusy] = useState(false),
    [tab, setTab] = useState('all')
  const [premiumMonths, setPremiumMonths] = useState(2)
  const [form, setForm] = useState({
    amount: '',
    method: '',
    changeNowNetwork: 'TRC20',
    destination: user.selling?.destination || '',
    network: user.selling?.network || 'BEP20',
  })
  const [notice, setNotice] = useState('')
  useEffect(() => {
    const amount = qs.get('amount')
    if (amount && /^\d+(?:\.\d{1,2})?$/.test(amount))
      setForm((current) => ({ ...current, amount }))
  }, [qs])
  const selectedCryptoMethod =
    form.method && result.data?.methods?.[form.method]
      ? form.method
      : Object.keys(result.data?.methods || {}).find(
          (method) => result.data?.methods?.[method],
        )
  const depositAddress =
    result.data?.depositAddresses?.[selectedCryptoMethod] ||
    (selectedCryptoMethod === 'usdt_trc20'
      ? result.data?.depositAddress
      : '')
  useEffect(() => {
    let active = true
    setQr('')
    if (!depositAddress) {
      return () => {
        active = false
      }
    }
    QRCode.toDataURL(depositAddress, { width: 256, margin: 2 })
      .then((value) => {
        if (active) setQr(value)
      })
      .catch(() => {
        if (active) setError('Unable to generate the crypto payment QR code.')
      })
    return () => {
      active = false
    }
  }, [depositAddress])
  useEffect(() => {
    if (!paymentDeadline || depositStep !== 2) return
    const updateCountdown = () =>
      setRemainingSeconds(
        Math.max(0, Math.ceil((paymentDeadline - Date.now()) / 1000)),
      )
    updateCountdown()
    const timer = setInterval(updateCountdown, 1000)
    return () => clearInterval(timer)
  }, [depositStep, paymentDeadline])
  useEffect(() => {
    if (qs.get('payment'))
      setNotice(
        'Returned from checkout. Check the payment status to update your wallet.',
      )
  }, [qs])
  async function check(id) {
    setBusy(true)
    try {
      const row = await post('/wallet/topups/' + id + '/check')
      toast(
        {
          paid: 'Payment verified.',
          review: 'Payment is under admin review.',
          rejected: 'The provider reports this payment as failed or refunded.',
        }[row.status] || 'Payment is still pending.',
      )
      if (row.status === 'paid' && resumePendingDeal(navigate)) return
      result.reload()
      if (qs.has('payment')) setQs({})
    } catch (err) {
      toast(err.message)
    } finally {
      setBusy(false)
    }
  }
  async function submit(e) {
    e.preventDefault()
    const methods = result.data?.methods || {}
    const method =
      form.method && methods[form.method]
        ? form.method
        : Object.keys(methods).find((key) => methods[key])
    if (
      dialog === 'deposit' &&
      depositStep === 1 &&
      isManualCryptoMethod(method)
    ) {
      setError('')
      setPaymentDeadline(Date.now() + depositWindowSeconds * 1000)
      setRemainingSeconds(depositWindowSeconds)
      setDepositStep(2)
      return
    }
    setBusy(true)
    setError('')
    try {
      if (dialog === 'deposit') {
        const amount = centsInput(form.amount)
        if (isManualCryptoMethod(method)) {
          if (!receipt) throw new Error('Upload your payment screenshot.')
          const proof = await uploadImage(receipt, 'deposit')
          await post('/wallet/topups', { method, amount, proof })
          setReceipt(null)
          setDepositStep(1)
          setPaymentDeadline(null)
          setRemainingSeconds(depositWindowSeconds)
          toast('Payment screenshot submitted. Awaiting admin approval.')
        } else {
          const row = await post('/wallet/topups', {
            amount,
            method,
            ...(method === 'changenow'
              ? { network: form.changeNowNetwork }
              : {}),
          })
          if (row.checkoutUrl || method === 'changenow') {
            navigate('/app/wallet/payment/' + row._id)
            return
          }
          await post('/wallet/topups/' + row._id + '/check')
          toast(
            method === 'demo'
              ? 'Demo funds added.'
              : 'Payment submitted successfully.',
          )
        }
      } else if (dialog === 'withdraw') {
        await post('/wallet/withdrawals', {
          amount: centsInput(form.amount),
          destination: form.destination,
          network: form.network,
        })
      } else {
        await post('/wallet/upgrade', {
          kind: 'premium',
          months: premiumMonths,
        })
        await refreshUser()
      }
      if (dialog === 'withdraw') toast('Withdrawal recorded for review.')
      if (dialog === 'premium') toast('Premium badge activated or extended.')
      setDialog('')
      if (initialAction) navigate('/app/wallet', { replace: true })
      else result.reload()
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }
  return (
    <>
      {initialAction && <Back to="/app/wallet">Wallet</Back>}
      <PageHead
        title={
          {
            deposit: 'Add funds',
            withdraw: 'Request withdrawal',
            premium: 'Premium membership',
          }[initialAction] || 'Wallet'
        }
        description={
          initialAction === 'premium'
            ? 'Choose a prepaid Premium term and review its total before purchase.'
            : initialAction === 'deposit'
              ? depositStep === 1
                ? 'Choose an amount and payment method to begin.'
                : 'Send the payment, then attach proof for admin review.'
            : initialAction
            ? 'Review the amount and available payment options.'
            : 'Manage balances, track deposits, and request seller payouts.'
        }
      />
      <Data state={result}>
        {(data) => {
          const { balances, methods } = data
          const configured = Object.values(methods).some(Boolean)
          const premiumPackages = [
            { months: 2, discount: 0 },
            { months: 12, discount: 10 },
            { months: 24, discount: 20 },
          ]
          const premiumTotal = (months, discount) =>
            Math.round(
              (site.resellerPrice * months * (100 - discount)) / 100,
            )
          const depositMethod =
            form.method && methods[form.method]
              ? form.method
              : Object.keys(methods).find((key) => methods[key]) || ''
          const depositMethods = Object.keys(methods).filter(
            (method) => methods[method],
          )
          const countdown =
            String(Math.floor(remainingSeconds / 60)).padStart(2, '0') +
            ':' +
            String(remainingSeconds % 60).padStart(2, '0')
          const history = data.history.filter(
            (row) =>
              tab === 'all' ||
              (tab === 'deposits' && row.kind === 'deposit') ||
              (tab === 'withdrawals' && row.kind.startsWith('withdrawal')) ||
              (tab === 'spending' &&
                !row.kind.startsWith('withdrawal') &&
                row.kind !== 'deposit'),
          )
          const dealReturn = pendingDealReturn()
          const dealFee = Number(
            sessionStorage.getItem('accswap.pendingDealFee') || 0,
          )
          const dealPrice = Number(
            sessionStorage.getItem('accswap.pendingDealPrice') || 0,
          )
          const canResumeDeal =
            dealReturn &&
            Number.isSafeInteger(dealFee) &&
            dealFee > 0 &&
            Number.isSafeInteger(dealPrice) &&
            dealPrice >= 0 &&
            data.balances.crypto >=
              dealPrice +
                Math.max(
                  0,
                  dealFee - Math.min(data.balances.credits, dealFee),
                )
          return (
            <>
              {canResumeDeal && (
                <div className="notice section-gap">
                  Your wallet now has enough funds to continue creating your
                  deal.
                  <div className="row-actions">
                    <Button onClick={() => resumePendingDeal(navigate)}>
                      Return to deal <ArrowRight size={16} />
                    </Button>
                  </div>
                </div>
              )}
              {!initialAction && (
                <>
                  {notice && <div className="notice">{notice}</div>}
                  <div className="stat-grid">
                    {[
                      [CreditCard, 'credits', 'Service credits'],
                      [Wallet, 'crypto', 'Crypto deal balance'],
                      [ArrowDownLeft, 'earnings', 'Withdrawable earnings'],
                    ].map(([Icon, key, label]) => (
                      <div className="panel stat" key={key}>
                        <Icon size={20} />
                        <strong>{formatMoney(balances[key])}</strong>
                        <span>{label}</span>
                      </div>
                    ))}
                  </div>
                  <div className="row-actions section-gap">
                    <Button
                      onClick={() => navigate('/app/wallet/add-funds')}
                    >
                      Add funds <ArrowDownLeft size={16} />
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => navigate('/app/wallet/withdraw')}
                    >
                      Request withdrawal <ArrowUpRight size={16} />
                    </Button>
                    <Button
                      variant="premium"
                      onClick={() => navigate('/app/wallet/premium')}
                    >
                      <Crown size={15} fill="currentColor" />
                      Premium badge
                    </Button>
                  </div>
                  <div className="notice section-gap">
                    {methods.demo
                      ? 'Demo wallet. Balances and withdrawal requests carry no real value.'
                      : 'Use your crypto balance for channel purchases, deal fees, Premium badges, and listing pins. Service credits are applied first to eligible fees and services. Completed sale earnings can be withdrawn after identity verification.'}
                    {!configured &&
                      ' Add funds opens the available payment options; deposits remain unavailable until a method is configured.'}
                  </div>
                  <div className="stat-grid section-gap">
                    <div className="panel stat">
                      <strong>{formatMoney(data.totals.deposits)}</strong>
                      <span>Total deposits</span>
                    </div>
                    <div className="panel stat">
                      <strong>{formatMoney(data.totals.spending)}</strong>
                      <span>Net spending</span>
                    </div>
                  </div>
                  <section className="panel spacing section-gap">
                    <div className="split">
                      <h2>Transaction history</h2>
                      <select
                        aria-label="Filter wallet history"
                        value={tab}
                        onChange={(e) => setTab(e.target.value)}
                      >
                        <option value="all">All activity</option>
                        <option value="deposits">Deposits</option>
                        <option value="spending">Spending and earnings</option>
                        <option value="withdrawals">Withdrawals</option>
                      </select>
                    </div>
                    {history.length ? (
                      <div className="records">
                        {history.map((row) => (
                          <div className="record-row" key={row._id}>
                            <div>
                              <strong>
                                {friendly(
                                  row.kind === 'reseller' ? 'premium' : row.kind,
                                )}
                              </strong>
                              <small>{time(row.createdAt)}</small>
                            </div>
                            <strong>
                              {formatMoney(
                                Object.values(row.changes).reduce(
                                  (a, b) => a + b,
                                  0,
                                ),
                              )}
                            </strong>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <Empty title="No matching wallet activity" />
                    )}
                  </section>
                  {data.topups.length > 0 && (
                    <section className="panel spacing section-gap">
                      <h2>Deposit requests</h2>
                      <div className="records">
                        {data.topups.map((row) => (
                            <div className="record-row" key={row._id}>
                              <div>
                                <strong>
                                  {row.method === 'bitcoin_btc'
                                    ? formatMoney(row.amount)
                                    : isManualCryptoMethod(row.method)
                                      ? (row.amount / 100).toFixed(2) + ' USDT'
                                      : formatMoney(row.amount)}{' '}
                                  · {paymentMethodLabels[row.method] || friendly(row.method)}
                                </strong>
                                <small>{time(row.createdAt)}</small>
                                {row.reviewNote && (
                                  <small>Admin note: {row.reviewNote}</small>
                                )}
                                {row.status === 'pending' &&
                                  isManualCryptoMethod(row.method) && (
                                    <small>Waiting for admin approval.</small>
                                  )}
                                {row.method === 'changenow' && (
                                  <small>
                                    {formatMoney(row.changeNowFee || 0)} 2% fee
                                    · Total payable{' '}
                                    {formatMoney(
                                      row.amount + (row.changeNowFee || 0),
                                    )}
                                  </small>
                                )}
                                {row.status === 'review' && (
                                  <small>
                                    Under admin review
                                    {row.reviewNote ? ': ' + row.reviewNote : '.'}
                                  </small>
                                )}
                              </div>
                              <div className="row-actions">
                                <Chip value={row.status} />
                                {row.method === 'changenow' &&
                                  row.status === 'pending' && (
                                    <Link
                                      className="btn btn-outline"
                                      to={'/app/wallet/payment/' + row._id}
                                    >
                                      Payment instructions
                                    </Link>
                                  )}
                                {row.status === 'pending' &&
                                  !isManualCryptoMethod(row.method) && (
                                    <>
                                      {row.checkoutUrl && (
                                        <a
                                          href={row.checkoutUrl}
                                          target="_blank"
                                          rel="noreferrer"
                                        >
                                          Open checkout
                                        </a>
                                      )}
                                      <Button
                                        variant="outline"
                                        disabled={busy}
                                        onClick={() => check(row._id)}
                                      >
                                        Check status
                                      </Button>
                                    </>
                                  )}
                              </div>
                            </div>
                          ))}
                      </div>
                    </section>
                  )}
                  {data.withdrawals.length > 0 && (
                    <section className="panel spacing section-gap">
                      <h2>Withdrawal requests</h2>
                      <div className="records">
                        {data.withdrawals.map((row) => (
                          <div className="record-row" key={row._id}>
                            <div>
                              <strong>
                                {formatMoney(row.amount)} · {row.network}
                              </strong>
                              <small>{time(row.createdAt)}</small>
                            </div>
                            <Chip value={row.status} />
                          </div>
                        ))}
                      </div>
                    </section>
                  )}
                </>
              )}
              {dialog && (
                <section className="panel spacing stack">
                  <form className="stack" onSubmit={submit}>
                    <ErrorBox text={error} />
                    {dialog === 'deposit' &&
                      isManualCryptoMethod(depositMethod) && (
                        <div className="deposit-stepper" aria-label="Deposit steps">
                          <div
                            className={
                              'deposit-step' +
                              (depositStep === 1 ? ' active' : '')
                            }
                            aria-current={
                              depositStep === 1 ? 'step' : undefined
                            }
                          >
                            <span>1</span>
                            <div>
                              <strong>Choose deposit</strong>
                              <small>Amount and network</small>
                            </div>
                          </div>
                          <div
                            className={
                              'deposit-step' +
                              (depositStep === 2 ? ' active' : '')
                            }
                            aria-current={
                              depositStep === 2 ? 'step' : undefined
                            }
                          >
                            <span>2</span>
                            <div>
                              <strong>Send payment</strong>
                              <small>Address, QR and proof</small>
                            </div>
                          </div>
                        </div>
                      )}
                    {dialog === 'deposit' &&
                      (!isManualCryptoMethod(depositMethod) ||
                        depositStep === 1) && (
                        <div className="deposit-method-field">
                          <span className="field-label">
                            Select Payment Method
                          </span>
                          <div
                            className="deposit-method-grid"
                            role="radiogroup"
                            aria-label="Payment method"
                          >
                            {depositMethods.map((method) => (
                              <label
                                key={method}
                                className={
                                  'deposit-method-option' +
                                  (depositMethod === method ? ' selected' : '')
                                }
                              >
                                <input
                                  type="radio"
                                  name="depositMethod"
                                  required
                                  value={method}
                                  checked={depositMethod === method}
                                  onChange={() =>
                                    setForm((previous) => ({
                                      ...previous,
                                      method,
                                    }))
                                  }
                                />
                                {method === 'heleket' && (
                                  <span
                                    className="deposit-method-icon"
                                    aria-hidden="true"
                                  >
                                    <Bitcoin size={30} strokeWidth={2.2} />
                                  </span>
                                )}
                                {method === 'changenow' && (
                                  <span
                                    className="deposit-method-icon deposit-method-provider-icon"
                                    aria-hidden="true"
                                  >
                                    <img
                                      src="/images/crypto-pay-icon.png"
                                      alt=""
                                    />
                                  </span>
                                )}
                                <span>
                                  <strong>
                                    {method === 'heleket'
                                      ? 'Crypto Payment'
                                      : paymentMethodLabels[method] ||
                                        friendly(method)}
                                  </strong>
                                  <small>
                                    {method === 'heleket'
                                      ? 'USD, USDT, BTC & other crypto coins'
                                      : paymentMethodDetails[method] ||
                                        'Available payment method'}
                                  </small>
                                </span>
                              </label>
                            ))}
                          </div>
                        </div>
                      )}
                    {dialog === 'deposit' &&
                      depositMethod === 'changenow' && (
                        <Field
                          label="Crypto network"
                          hint="The generated payment address only accepts the selected asset and network."
                        >
                          <select
                            required
                            value={form.changeNowNetwork}
                            onChange={field(setForm, 'changeNowNetwork')}
                          >
                            <option value="TRC20">USDT · TRON (TRC20)</option>
                            <option value="ERC20">USDT · Ethereum (ERC20)</option>
                            <option value="BTC">Bitcoin (BTC)</option>
                          </select>
                        </Field>
                      )}
                    {dialog === 'premium' ? (
                      <>
                        <p>
                          Get a gold Premium badge and the{' '}
                          {site.fees.premium}% marketplace fee rate. Plans are{' '}
                          {formatMoney(site.resellerPrice)} per month with a
                          two-month minimum. Membership is prepaid once for
                          the selected term and does not auto-renew. Service
                          credits are used first, then your crypto balance.
                        </p>
                        <div className="premium-benefits">
                          <strong>What's included with Premium:</strong>
                          <ul>
                            <li>Premium badge on your profile and listing cards</li>
                            <li>{site.fees.premium}% marketplace fee rate (instead of standard {site.fees.standard}%)</li>
                          </ul>
                          <strong>Planned features (not yet available):</strong>
                          <ul>
                            <li>Bump listings every 3 days instead of 5</li>
                            <li>10% discount on pinned listings and auto-bumps</li>
                            <li>2× seller rating points multiplier on completed deals</li>
                            <li>Price per 1,000 subscribers displayed on listing cards</li>
                            <li>Price change history and advanced catalog filters</li>
                          </ul>
                        </div>
                        {user.tier === 'premium' && user.premiumUntil && (
                          <div className="notice">
                            Premium is active until {time(user.premiumUntil)}.
                            Your new term will extend from that date.
                          </div>
                        )}
                        <div
                          className="premium-plan-grid"
                          role="group"
                          aria-label="Premium membership duration"
                        >
                          {premiumPackages.map(({ months, discount }) => (
                            <button
                              className="premium-plan"
                              type="button"
                              key={months}
                              aria-pressed={premiumMonths === months}
                              onClick={() => setPremiumMonths(months)}
                            >
                              <strong>{months} months</strong>
                              <strong>
                                {formatMoney(premiumTotal(months, discount))}
                              </strong>
                              <span>
                                {months === 2
                                  ? 'Minimum term'
                                  : months === 12
                                    ? 'Save 10% ($7.20 off)'
                                    : 'Save 20% ($28.80 off)'}
                              </span>
                            </button>
                          ))}
                        </div>
                        {!methods.demo && user.kyc !== 'verified' && (
                          <div className="notice">
                            Verify your identity before purchasing Premium.
                          </div>
                        )}
                      </>
                    ) : (
                      dialog === 'deposit' &&
                      isManualCryptoMethod(depositMethod) &&
                      depositStep === 2
                    ) ? (
                      null
                    ) : (
                      <Field
                        label={
                          dialog === 'deposit' &&
                          depositMethod === 'changenow'
                            ? 'Wallet credit (USD)'
                            : dialog === 'deposit' &&
                              ['usdt_bep20', 'usdt_trc20'].includes(
                                depositMethod,
                              )
                            ? 'Amount in USDT'
                            : dialog === 'deposit' &&
                                depositMethod === 'bitcoin_btc'
                              ? 'Deposit amount (USD equivalent)'
                              : 'Amount (USD)'
                        }
                        hint={
                          dialog === 'deposit' &&
                          depositMethod === 'changenow'
                            ? 'A 2% platform fee is added to the total payable amount. Your requested wallet credit is shown before the fee.'
                            : dialog === 'deposit' &&
                                depositMethod === 'bitcoin_btc'
                              ? 'Enter the USD value of the BTC you plan to send. Admins verify the payment before crediting your wallet.'
                              : undefined
                        }
                      >
                        <input
                          type="number"
                          required
                          min={
                            dialog === 'deposit' &&
                            depositMethod === 'changenow'
                              ? 1
                              : dialog === 'deposit' &&
                                  depositMethod !== 'heleket'
                                ? 2
                                : 1
                          }
                          max="1000000"
                          step=".01"
                          placeholder={
                            dialog === 'deposit'
                              ? ['heleket', 'changenow'].includes(depositMethod)
                                ? 'Min $1'
                                : 'Min $2'
                              : '0.00'
                          }
                          value={form.amount}
                          onChange={field(setForm, 'amount')}
                        />
                      </Field>
                    )}
                    {dialog === 'deposit' &&
                      (!isManualCryptoMethod(depositMethod) ||
                        depositStep === 1) && (
                      <>
                        <div className="row-actions">
                          {[5, 10, 50, 100].map((value) => (
                            <Button
                              key={value}
                              type="button"
                              variant="outline"
                              onClick={() =>
                                setForm((p) => ({ ...p, amount: value }))
                              }
                            >
                              {['usdt_bep20', 'usdt_trc20'].includes(
                                depositMethod,
                              )
                                ? `${value} USDT`
                                : `$${value}`}
                            </Button>
                          ))}
                        </div>
                      </>
                    )}
                    {dialog === 'deposit' &&
                      isManualCryptoMethod(depositMethod) &&
                      depositStep === 2 && (
                        <>
                          <div className="row-actions">
                            <Button
                              type="button"
                              variant="outline"
                              onClick={() => {
                                setDepositStep(1)
                                setReceipt(null)
                                setPaymentDeadline(null)
                                setRemainingSeconds(depositWindowSeconds)
                                setError('')
                              }}
                            >
                              <ArrowLeft size={16} /> Change amount or method
                            </Button>
                          </div>
                          <section className="crypto-payment-card">
                            <div className="crypto-payment-details">
                              <div className="crypto-asset-heading">
                                <span className="crypto-asset-mark">
                                  {depositMethod === 'bitcoin_btc'
                                    ? 'BTC'
                                    : 'USDT'}
                                </span>
                                <div>
                                  <strong>
                                    {depositMethod === 'bitcoin_btc'
                                      ? 'Bitcoin deposit'
                                      : 'USDT deposit'}
                                  </strong>
                                  <small>
                                    {paymentMethodDetails[depositMethod]}
                                  </small>
                                </div>
                              </div>
                              <div className="crypto-exact-amount">
                                <small>
                                  {depositMethod === 'bitcoin_btc'
                                    ? 'Deposit value (USD equivalent)'
                                    : 'Send exactly'}
                                </small>
                                <strong>
                                  {Number(form.amount || 0).toFixed(2)}{' '}
                                  {depositMethod === 'bitcoin_btc' ? 'USD' : 'USDT'}
                                </strong>
                                {depositMethod === 'bitcoin_btc' && (
                                  <small>
                                    Send the equivalent value in BTC.
                                  </small>
                                )}
                              </div>
                              <div className="crypto-address-block">
                                <div className="crypto-address-heading">
                                  <strong>Receiving wallet address</strong>
                                  <small>
                                    Confirm the network before sending.
                                  </small>
                                </div>
                                {depositAddress ? (
                                  <div className="crypto-address-row">
                                    <code>{depositAddress}</code>
                                    <Button
                                      type="button"
                                      variant="outline"
                                      onClick={() => {
                                        if (!navigator.clipboard?.writeText) {
                                          toast(
                                            'Clipboard access is unavailable.',
                                          )
                                          return
                                        }
                                        navigator.clipboard
                                          .writeText(depositAddress)
                                          .then(() =>
                                            toast('Wallet address copied.'),
                                          )
                                          .catch(() =>
                                            toast(
                                              'Unable to copy the wallet address.',
                                            ),
                                          )
                                      }}
                                    >
                                      <Copy size={16} /> Copy address
                                    </Button>
                                  </div>
                                ) : (
                                  <div className="notice error">
                                    The receiving address is unavailable. Please
                                    contact support.
                                  </div>
                                )}
                              </div>
                              <div className="crypto-network-warning">
                                <LockKeyhole size={17} />
                                <span>
                                  Send only{' '}
                                  {depositMethod === 'bitcoin_btc'
                                    ? 'Bitcoin (BTC)'
                                    : `USDT on ${
                                        depositMethod === 'usdt_bep20'
                                          ? 'BSC (BEP20)'
                                          : 'TRON (TRC20)'
                                      }`}
                                  . Incorrect assets or networks may result in
                                  permanent loss.
                                </span>
                              </div>
                            </div>
                            <aside className="crypto-payment-side">
                              <div className="crypto-qr-panel">
                                <div>
                                  <strong>Scan to pay</strong>
                                  <small>
                                    Use your wallet app to scan this address.
                                  </small>
                                </div>
                                {qr ? (
                                  <img
                                    className="payment-qr"
                                    src={qr}
                                    alt={`QR code for ${paymentMethodLabels[depositMethod]} deposit address`}
                                  />
                                ) : (
                                  <span className="crypto-qr-placeholder">
                                    QR code unavailable
                                  </span>
                                )}
                                <small>
                                  Verify the network and amount before
                                  confirming the transfer.
                                </small>
                              </div>
                              <div className="crypto-countdown">
                                <Clock size={19} />
                                <div>
                                  <small>
                                    {remainingSeconds > 0
                                      ? 'Time remaining'
                                      : 'Payment reminder ended'}
                                  </small>
                                  <strong>{countdown}</strong>
                                </div>
                                <span>30 MIN</span>
                              </div>
                              <p className="crypto-countdown-note">
                                {remainingSeconds > 0
                                  ? 'This is a reminder only. Your receiving address remains valid.'
                                  : 'The reminder has ended, but your receiving address remains valid.'}
                              </p>
                            </aside>
                          </section>
                          <Field
                            label="Payment screenshot"
                            hint="Upload a clear image showing the amount, network and transaction status."
                          >
                            <input
                              type="file"
                              accept="image/png,image/jpeg,image/webp"
                              required
                              disabled={busy}
                              onChange={(event) =>
                                setReceipt(event.target.files?.[0] || null)
                              }
                            />
                          </Field>
                          {receipt && (
                            <p className="muted">
                              Selected receipt: {receipt.name}
                            </p>
                          )}
                        </>
                      )}
                    {dialog === 'withdraw' && (
                      <>
                        {!balances.earnings && (
                          <div className="notice">
                            You do not have withdrawable earnings yet. The
                            withdrawal request becomes available after a
                            completed sale and identity verification.
                          </div>
                        )}
                        <Field label="USDT network">
                          <select
                            value={form.network}
                            onChange={field(setForm, 'network')}
                          >
                            <option>BEP20</option>
                            <option>TRC20</option>
                          </select>
                        </Field>
                        <Field label="Destination wallet address">
                          <input
                            required
                            value={form.destination}
                            onChange={field(setForm, 'destination')}
                          />
                        </Field>
                      </>
                    )}
                    {dialog === 'deposit' && !configured && (
                      <div className="notice">
                        No payment method is configured.
                      </div>
                    )}
                    {(dialog === 'withdraw' ||
                      (dialog === 'deposit' &&
                        (!isManualCryptoMethod(depositMethod) ||
                          depositStep === 1))) &&
                      form.amount && (
                      <dl className="key-values">
                        <div>
                          <dt>
                            {dialog === 'deposit' &&
                            depositMethod === 'changenow'
                              ? 'Expected wallet credit'
                              : dialog === 'deposit'
                              ? 'Total to pay'
                              : 'Withdrawal amount'}
                          </dt>
                          <dd>{formatMoney(centsInput(form.amount))}</dd>
                        </div>
                        {dialog === 'deposit' &&
                          depositMethod === 'changenow' && (
                            <>
                              <div>
                                <dt>Platform fee (2%)</dt>
                                <dd>
                                  {formatMoney(
                                    Math.round(
                                      (centsInput(form.amount) * 2) / 100,
                                    ),
                                  )}
                                </dd>
                              </div>
                              <div>
                                <dt>Total payable</dt>
                                <dd>
                                  {formatMoney(
                                    centsInput(form.amount) +
                                      Math.round(
                                        (centsInput(form.amount) * 2) / 100,
                                      ),
                                  )}
                                </dd>
                              </div>
                            </>
                          )}
                        <div>
                          <dt>Settlement</dt>
                          <dd>
                            {dialog === 'withdraw'
                              ? 'USDT'
                              : ['usdt_bep20', 'usdt_trc20'].includes(
                                    depositMethod,
                                  )
                                ? 'USDT'
                                : depositMethod === 'bitcoin_btc'
                                  ? 'USD equivalent (BTC)'
                                  : depositMethod === 'changenow'
                                    ? 'USDT BSC (BEP20)'
                                  : 'USD'}
                          </dd>
                        </div>
                      </dl>
                      )}
                    <Button
                      type="submit"
                      disabled={
                        busy ||
                        (dialog === 'deposit' && !configured) ||
                        (dialog === 'deposit' &&
                          isManualCryptoMethod(depositMethod) &&
                          depositStep === 2 &&
                          (!receipt || !depositAddress)) ||
                        (dialog === 'withdraw' && !balances.earnings) ||
                        (dialog === 'premium' &&
                          !methods.demo &&
                          user.kyc !== 'verified')
                      }
                    >
                      {busy
                        ? 'Working…'
                        : dialog === 'deposit'
                          ? isManualCryptoMethod(depositMethod)
                            ? depositStep === 1
                              ? 'Continue to payment'
                              : 'Submit payment for review'
                            : depositMethod === 'changenow'
                              ? 'Create payment instructions'
                            : 'Continue to checkout'
                          : dialog === 'withdraw'
                            ? 'Submit withdrawal'
                            : user.tier === 'premium'
                              ? 'Extend Premium'
                              : 'Buy Premium'}
                    </Button>
                  </form>
                </section>
              )}
            </>
          )
        }}
      </Data>
    </>
  )
}

export function WalletPayment() {
  const { id } = useParams()
  const data = useData('/wallet/topups/' + id)
  const format = useMoney()
  const navigate = useNavigate()
  const [qr, setQr] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const { toast } = useApp()
  const payment = data.data
  const content =
    payment?.method === 'changenow'
      ? payment.changeNowPayinAddress
      : payment?.qrContent
  useEffect(() => {
    let active = true
    if (content)
      QRCode.toDataURL(content, { width: 256, margin: 2 })
        .then((value) => {
          if (active) setQr(value)
        })
        .catch(() => {})
    return () => {
      active = false
    }
  }, [content])
  async function check() {
    setBusy(true)
    setError('')
    try {
      const response = await post('/wallet/topups/' + id + '/check')
      data.reload()
      toast(
        {
          paid: 'Payment verified.',
          review: 'Payment is under admin review.',
          rejected: 'The provider reports this payment as failed or refunded.',
        }[response.status] || 'Payment is still pending.',
      )
      if (response.status === 'paid' && resumePendingDeal(navigate)) return
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }
  useEffect(() => {
    if (payment?.method !== 'changenow' || payment.status !== 'pending')
      return
    const timer = setInterval(async () => {
      try {
        const response = await post('/wallet/topups/' + id + '/check')
        data.reload()
        if (response.status === 'paid') resumePendingDeal(navigate)
      } catch (err) {
        setError(err.message)
      }
    }, 15000)
    return () => clearInterval(timer)
  }, [id, payment?.method, payment?.status])
  async function copyPayinAddress() {
    try {
      if (!navigator.clipboard?.writeText)
        throw new Error('Clipboard access is unavailable.')
      await navigator.clipboard.writeText(payment.changeNowPayinAddress)
      toast('Crypto Pay payment address copied.')
    } catch (err) {
      setError(err.message)
    }
  }
  return (
    <>
      <Back to="/app/wallet">Wallet</Back>
      <PageHead
        title="Complete your deposit"
        description="Use the payment instructions for this Accswap order."
      />
      <Data state={data}>
        {(row) => (
          <section className="panel spacing stack">
            <dl className="key-values">
              <div>
                <dt>Order ID</dt>
                <dd>{row._id}</dd>
              </div>
              <div>
                <dt>Amount</dt>
                <dd>{format(row.amount)}</dd>
              </div>
              <div>
                <dt>Payment method</dt>
                <dd>
                  {row.method === 'changenow'
                    ? 'Crypto Pay'
                    : row.method === 'heleket'
                      ? 'Heleket · Crypto'
                    : row.method === 'binance'
                      ? 'Binance Pay · USDT'
                      : row.method === 'card'
                        ? 'Bank card · USD'
                        : 'Demo wallet'}
                </dd>
              </div>
              {row.method === 'changenow' && (
                <>
                  <div>
                    <dt>Network</dt>
                    <dd>{row.asset} · {row.network}</dd>
                  </div>
                  <div>
                    <dt>Wallet credit</dt>
                    <dd>{format(row.amount)}</dd>
                  </div>
                  <div>
                    <dt>2% platform fee</dt>
                    <dd>{format(row.changeNowFee || 0)}</dd>
                  </div>
                  <div>
                    <dt>Total payable</dt>
                    <dd>
                      {format(row.amount + (row.changeNowFee || 0))} USD
                    </dd>
                  </div>
                  <div>
                    <dt>Exact crypto amount</dt>
                    <dd>
                      {row.changeNowPayinAmount} {row.asset}
                    </dd>
                  </div>
                  <div>
                    <dt>Payment expires</dt>
                    <dd>{time(row.changeNowValidUntil)}</dd>
                  </div>
                </>
              )}
              <div>
                <dt>Status</dt>
                <dd>
                  <Chip value={row.status} />
                </dd>
              </div>
            </dl>
            <ErrorBox text={error} />
            {row.method === 'changenow' &&
              row.status === 'pending' &&
              row.changeNowPayinAddress && (
                <section className="crypto-payment-card">
                  <div className="crypto-address-heading">
                    <strong>Send the exact amount to this address</strong>
                    <small>
                      Use only {row.asset} on {row.network}. A different
                      network or amount will require admin review.
                    </small>
                  </div>
                  {qr && (
                    <img
                      className="payment-qr"
                      src={qr}
                      alt={`QR code for ${row.asset} ${row.network} payment`}
                    />
                  )}
                  <div className="crypto-address-row">
                    <code>{row.changeNowPayinAddress}</code>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={copyPayinAddress}
                    >
                      <Copy size={15} /> Copy address
                    </Button>
                  </div>
                </section>
              )}
            {row.status === 'pending' && (
              <>
                <p className="notice">
                  {row.method === 'changenow'
                    ? 'Your wallet is credited only after the fixed-rate transaction is verified as complete and all order details match.'
                    : 'Accswap credits this payment after the provider confirms the matching order and amount.'}
                </p>
                {qr && (
                  <div className="stack">
                    <img
                      className="payment-qr"
                      src={qr}
                      alt="Scan this order QR in Binance Pay"
                    />
                    <a
                      className="text-link"
                      href={qr}
                      download={'accswap-payment-' + row._id + '.png'}
                    >
                      Download payment QR
                    </a>
                  </div>
                )}
                <div className="row-actions">
                  {row.checkoutUrl && (
                    <a
                      className="btn btn-primary"
                      href={row.checkoutUrl}
                      target="_blank"
                      rel="noreferrer"
                    >
                      Open secure checkout <ArrowUpRight size={16} />
                    </a>
                  )}
                  <Button variant="outline" disabled={busy} onClick={check}>
                    Check payment status
                  </Button>
                </div>
              </>
            )}
            {row.status === 'review' && (
              <p className="notice">
                This deposit is awaiting admin review. No wallet credit has
                been issued yet.
                {row.reviewNote ? ' ' + row.reviewNote : ''}
              </p>
            )}
            {row.status === 'rejected' && (
              <p className="notice">
                This deposit was not credited. Contact support if you sent
                funds and believe the provider status is incorrect.
              </p>
            )}
            {row.status === 'paid' &&
              (pendingDealReturn() ? (
                <Button onClick={() => resumePendingDeal(navigate)}>
                  Continue creating your deal <ArrowRight size={16} />
                </Button>
              ) : (
                <ActionLink to="/app/wallet">Return to wallet</ActionLink>
              ))}
          </section>
        )}
      </Data>
    </>
  )
}
