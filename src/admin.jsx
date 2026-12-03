import React, { useState } from 'react'
import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  ChartNoAxesCombined,
  CircleDollarSign,
  ClipboardList,
  Flag,
  Gavel,
  Headphones,
  LayoutDashboard,
  Search,
  Settings2,
  ShieldCheck,
  UsersRound,
  Wallet,
} from 'lucide-react'
import { Link, NavLink, useParams, useSearchParams } from 'react-router-dom'
import {
  ActionLink,
  Button,
  Chip,
  Data,
  Empty,
  ErrorBox,
  Field,
  Modal,
  PageHead,
  Pagination,
  PlatformIcon,
  centsInput,
  field,
  friendly,
  formatMoney,
  imagePath,
  labelPlatform,
  params,
  post,
  put,
  time,
  uploadImage,
  useApp,
  useData,
} from './ui.jsx'

const sections = [
  ['overview', 'Overview', LayoutDashboard],
  ['listings', 'Listings', ClipboardList],
  ['users', 'Users & identity', UsersRound],
  ['deals', 'Deals & disputes', Gavel],
  ['payments', 'Deposits', CreditIcon],
  ['payouts', 'Withdrawals', Wallet],
  ['tickets', 'Support tickets', Headphones],
  ['reports', 'Listing reports', Flag],
  ['settings', 'Site settings', Settings2],
  ['audit', 'Audit log', Activity],
]
function CreditIcon(props) {
  return <CircleDollarSign {...props} />
}
const finance = ['payments', 'payouts', 'settings', 'audit']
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
    'disputed',
    'complete',
    'refunded',
  ],
  payments: ['draft', 'pending', 'paid', 'rejected'],
  payouts: ['pending', 'paid', 'rejected'],
  tickets: ['open', 'resolved'],
  reports: ['open', 'resolved'],
}
export function Admin() {
  const { section = 'overview' } = useParams()
  const { user, site } = useApp()
  const items = sections.filter(
    ([slug]) => user.role === 'admin' || !finance.includes(slug),
  )
  const title = items.find(([slug]) => slug === section)?.[1]
  return (
    <div className="wrap route-space workspace-layout admin-layout">
      <aside className="workspace-nav admin-nav">
        <div className="workspace-identity">
          <div className="staff-mark">
            <ShieldCheck size={22} />
          </div>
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
        ) : (
          <Records key={section} section={section} title={title} />
        )}
      </div>
    </div>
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
    return [row.title, friendly(row.mode) + ' · ' + formatMoney(row.price)]
  if (section === 'payments')
    return [
      (row.method === 'usdt_trc20'
        ? (row.amount / 100).toFixed(2) + ' USDT · TRC20'
        : formatMoney(row.amount) + ' · ' + friendly(row.method)),
      row.account
        ? row.account.name + ' · ' + row.account.email
        : 'Reference ' + ref,
    ]
  if (section === 'payouts')
    return [formatMoney(row.amount) + ' · ' + row.network, row.destination]
  if (section === 'tickets') return [row.subject, row.message]
  if (section === 'reports') return ['Report ' + ref, row.reason]
  return [row.action, 'Actor ' + row.actor + ' · Target ' + row.target]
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
    [confirm, setConfirm] = useState(false),
    [error, setError] = useState(''),
    [busy, setBusy] = useState(false)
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
    setConfirm(false)
    setError('')
  }
  const choose = (key) => {
    setAction(key)
    setMessage('')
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
          confirmed: ['release', 'refund'],
          transferring: ['refund'],
          funded: ['refund'],
        }[row.status] || []
      )
    if (section === 'payouts' && row.status === 'pending')
      return ['paid', 'rejected']
    if (section === 'tickets') return ['reply', 'resolve']
    if (section === 'reports' && row.status === 'open') return ['resolve']
    if (section === 'payments' && row.status === 'pending')     return row.method === 'usdt_trc20'
      ? ['approve', 'reject']
      : ['reconcile']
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
            ? {
                status: action === 'resolve' ? 'resolved' : 'open',
                response: message,
              }
            : section === 'payments'
              ? { action, note: message }
            : { action, confirmed: confirm, note: message }
      await post('/admin/' + section + '/' + row._id, payload)
      setRow(null)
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
    release: 'Release deal',
    refund: 'Refund wallet',
    resume: 'Resume deal',
    paid: 'Record payout as paid',
    rejected: 'Reject payout',
    reply: 'Reply',
    resolve: 'Resolve',
    reconcile: 'Verify settlement',
    approve: 'Approve deposit',
  }
  const needNote =
    section === 'payouts' ||
    section === 'tickets' ||
    section === 'deals' ||
    ['reject', 'hide', 'reject_kyc'].includes(action) ||
    (section === 'payments' && action === 'reject')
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
          onClose={() => setRow(null)}
        >
          <div className="stack">
            <p className="muted preserve">{description(section, row)[1]}</p>
            <dl className="key-values">
              <div>
                <dt>Record ID</dt>
                <dd>{row._id}</dd>
              </div>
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
                        ? formatMoney(row[k])
                        : ['releaseAt', 'reviewedAt'].includes(k)
                          ? time(row[k])
                          : String(row[k])}
                    </dd>
                  </div>
                ))}
            </dl>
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
                <div className="timeline">
                  {row.timeline?.map((entry, i) => (
                    <div key={i}>
                      <span />
                      <div>
                        <strong>{friendly(entry.status)}</strong>
                        <small>{time(entry.at)}</small>
                        {entry.note && <p>{entry.note}</p>}
                      </div>
                    </div>
                  ))}
                </div>
                <DealTranscript id={row._id} />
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
            <div className="row-actions">
              {allowed().map((key) => (
                <Button
                  key={key}
                  variant={action === key ? 'primary' : 'outline'}
                  onClick={() => {
                    setEditing(null)
                    choose(key)
                  }}
                >
                  {section === 'payments' && key === 'reject'
                    ? 'Reject deposit'
                    : actionLabels[key]}
                </Button>
              ))}
            </div>
            {action && (
              <form className="stack admin-confirm" onSubmit={save}>
                <ErrorBox text={error} />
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
                          ? 'Message to user'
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
    logo: site.logo || null,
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
              The site palette is fixed to blue, black and white for a
              consistent look across every page.
            </p>
            {[
              ['logo', 'Brand logo'],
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
            {['standard', 'verified', 'reseller'].map((tier) => (
              <Field
                key={tier}
                label={(tier === 'reseller' ? 'Premium' : friendly(tier)) + ' fee (%)'}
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
              ['pin', 'Seven-day pin (USD)', 1],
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
            {            [
              ['enableBinance', 'Enable USDT TRC20 manual deposits'],
              ['enableCard', 'Enable card payments'],
            ].map(([key, label]) => (
              <label key={key} className="check">
                <input
                  type="checkbox"
                  checked={form[key] || false}
                  onChange={change(key)}
                />
                {label}
              </label>
            ))}
          </div>
          <p className="muted">
            Manual USDT deposits require a valid BINANCE_TRC20_ADDRESS in the
            backend environment. Card checkout requires its configured server
            integration.
          </p>
          {form.enableBinance && !site.demo && !site.methods?.usdt_trc20 && (
            <div className="notice">
              USDT TRC20 deposits are not active. Set a valid
              BINANCE_TRC20_ADDRESS in the backend environment, restart the
              backend, then save these settings again.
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
