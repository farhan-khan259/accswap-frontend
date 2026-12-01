import React, { useState } from 'react'
import {
  ArrowRight,
  ArrowUpRight,
  Bell,
  Bookmark,
  FileText,
  Gavel,
  Gift,
  HandCoins,
  Headphones,
  LayoutDashboard,
  List,
  MessageSquare,
  Settings2,
  ShieldCheck,
  UserRound,
  Wallet,
} from 'lucide-react'
import {
  Link,
  NavLink,
  Outlet,
  useNavigate,
  useParams,
  useSearchParams,
} from 'react-router-dom'
import {
  ActionLink,
  api,
  Button,
  Cards,
  Chip,
  Data,
  Empty,
  ErrorBox,
  Field,
  Modal,
  PageHead,
  Pagination,
  centsInput,
  field,
  useMoney,
  formatMoney,
  imagePath,
  isStaff,
  labelPlatform,
  post,
  put,
  time,
  uploadImage,
  useApp,
  useData,
} from './ui.jsx'

const navigation = [
  ['', 'Overview', LayoutDashboard],
  ['profile', 'My profile', UserRound],
  ['listings', 'My listings', List],
  ['deals', 'My deals', Gavel],
  ['chat', 'Messages', MessageSquare],
  ['wallet', 'Wallet', Wallet],
  ['wishlist', 'Saved listings', Bookmark],
  ['invoices', 'Invoices', FileText],
  ['notifications', 'Notifications', Bell],
  ['referrals', 'Referrals', Gift],
  ['kyc', 'Verification', ShieldCheck],
  ['support', 'Support', Headphones],
  ['settings', 'Settings', Settings2],
]
export function Account() {
  const { user } = useApp()
  return (
    <div className="wrap route-space workspace-layout">
      <aside className="workspace-nav">
        <div className="workspace-identity">
          <span className="avatar">
            {user.avatar ? (
              <img src={imagePath(user.avatar)} alt="" />
            ) : (
              user.name[0]
            )}
          </span>
          <div>
            <strong>{user.name}</strong>
            <small>@{user.username}</small>
          </div>
        </div>
        <nav aria-label="Account">
          {navigation.map(([slug, label, Icon]) => (
            <NavLink
              key={label}
              to={'/app' + (slug ? '/' + slug : '')}
              end={!slug}
            >
              <Icon size={18} />
              {label}
            </NavLink>
          ))}
          {isStaff(user) && (
            <NavLink to="/admin">
              <ShieldCheck size={18} /> Admin panel
            </NavLink>
          )}
        </nav>
      </aside>
      <div className="workspace-content">
        <Outlet />
      </div>
    </div>
  )
}
export function Profile() {
  const { user } = useApp()
  const fields = [
    ['Name', user.name],
    ['Username', user.username],
    ['Profile photo', user.avatar],
    ['Bio', user.bio],
    ['Mobile number', user.phone],
    ['Email verification', user.verified],
    ['Billing address', user.billing],
    ['Identity verification', user.kyc === 'verified'],
  ]
  const complete = fields.filter(([, present]) => present).length
  return (
    <>
      <PageHead
        title="My profile"
        description="See what buyers can view and complete your account information."
        action={
          <ActionLink to={'/seller/' + user._id} variant="outline">
            View public profile
          </ActionLink>
        }
      />
      <section className="panel spacing stack">
        <div className="seller-profile">
          <span className="avatar large">
            {user.avatar ? (
              <img src={imagePath(user.avatar)} alt="" />
            ) : (
              user.name[0]
            )}
          </span>
          <div>
            <h2>{user.name}</h2>
            <p>
              @{user.username} · {user.email}
            </p>
          </div>
        </div>
        <h3>Profile completion</h3>
        <progress
          className="profile-progress"
          value={complete}
          max={fields.length}
          aria-label="Profile completion"
        />
        <small>
          {complete} of {fields.length} complete
        </small>
        <div className="records">
          {fields.map(([name, present]) => (
            <div className="record-row" key={name}>
              <strong>{name}</strong>
              {name === 'Email verification' ? (
                <span className="row-actions">
                  <Chip value={present ? 'verified' : 'unverified'} />
                  {!present && (
                    <Link className="text-link" to="/auth?mode=resend">
                      Verify email
                    </Link>
                  )}
                </span>
              ) : present ? (
                <Chip value="complete" />
              ) : (
                <Link
                  className="text-link"
                  to={
                    name === 'Identity verification' ? '/app/kyc' : '/app/settings'
                  }
                >
                  Complete
                </Link>
              )}
            </div>
          ))}
        </div>
      </section>
      <div className="reference-grid section-gap">
        {[
          ['Edit account', '/app/settings'],
          ['Billing and payment details', '/app/settings/billing'],
          ['Saved listings', '/app/wishlist'],
          ['Wallet', '/app/wallet'],
          ['Reseller badge', '/app/wallet/reseller'],
          ['Notification settings', '/app/notifications/settings'],
          ['Referral program', '/app/referrals'],
        ].map(([name, to]) => (
          <ActionLink key={to} variant="outline" to={to}>
            {name}
            <ArrowRight size={15} />
          </ActionLink>
        ))}
      </div>
    </>
  )
}
export function Dashboard() {
  const formatMoney = useMoney()
  const { user } = useApp()
  const listings = useData('/my/listings'),
    deals = useData('/deals'),
    wallet = useData('/wallet')
  return (
    <>
      <PageHead
        title={'Welcome, ' + user.name.split(' ')[0]}
        description="Manage your activity and follow your deals."
        action={
          <ActionLink to="/sell">
            List a channel <ArrowRight size={16} />
          </ActionLink>
        }
      />
      <div className="stat-grid">
        {[
          [List, listings.data?.total, 'My listings', 'listings'],
          [
            Gavel,
            deals.data?.filter(
              (row) => !['complete', 'refunded'].includes(row.status),
            ).length,
            'Active deals',
            'deals',
          ],
          [
            Wallet,
            wallet.data ? formatMoney(wallet.data.balances.earnings) : null,
            'Withdrawable earnings',
            'wallet',
          ],
        ].map(([Icon, v, label, to]) => (
          <Link className="panel stat" to={'/app/' + to} key={label}>
            <Icon size={20} />
            <strong>{v ?? '—'}</strong>
            <span>{label}</span>
          </Link>
        ))}
      </div>
      <section className="panel spacing section-gap">
        <div className="split">
          <h2>Profile and verification</h2>
        </div>
        <p>
          Update your contact and billing information, or check the status of
          your verification.
        </p>
        <div className="verification-summary">
          <div>
            <span>Email verification</span>
            <Chip value={user.verified ? 'verified' : 'unverified'} />
            {!user.verified && (
              <Link className="text-link" to="/auth?mode=resend">
                Verify email
              </Link>
            )}
          </div>
          <div>
            <span>Identity verification</span>
            <Chip value={user.kyc} />
          </div>
        </div>
        <div className="row-actions">
          <ActionLink to="/app/settings" variant="outline">
            Edit profile
          </ActionLink>
          <ActionLink to="/app/kyc" variant="outline">
            Check verification
          </ActionLink>
        </div>
      </section>
      <section className="panel spacing section-gap">
        <h2>Recent deals</h2>
        <Data state={deals}>
          {(rows) =>
            rows.length ? (
              <div className="records">
                {rows.slice(0, 5).map((row) => (
                  <Link to={'/app/deals/' + row._id} key={row._id}>
                    <strong>{row.title}</strong>
                    <Chip value={row.status} />
                  </Link>
                ))}
              </div>
            ) : (
              <Empty
                title="No deals yet"
                action={
                  <ActionLink to="/marketplace" variant="outline">
                    Explore marketplace
                  </ActionLink>
                }
              />
            )
          }
        </Data>
      </section>
    </>
  )
}
export function MyListings() {
  const formatMoney = useMoney()
  const [qs, setQs] = useSearchParams()
  const result = useData('/my/listings?page=' + (qs.get('page') || 1))
  const { site, toast } = useApp()
  const [selected, setSelected] = useState(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const perform = async (e) => {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      if (selected.action === 'hide')
        await post('/my/listings/' + selected.row._id + '/hide')
      else
        await post('/wallet/upgrade', {
          kind: 'pin',
          listing: selected.row._id,
        })
      setSelected(null)
      result.reload()
      toast(selected.action === 'hide' ? 'Listing hidden.' : 'Listing pinned.')
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }
  return (
    <>
      <PageHead
        title="My listings"
        description="Manage your drafts, submitted listings, and active inventory."
        action={
          <div className="row-actions">
            <ActionLink variant="outline" to="/app/listings/import">
              Import listings
            </ActionLink>{' '}
            <ActionLink to="/sell">
              New listing <ArrowRight size={16} />
            </ActionLink>
          </div>
        }
      />
      <Data state={result}>
        {(data) =>
          data.items.length ? (
            <>
              <div className="records panel">
                {data.items.map((row) => (
                  <div className="record-row" key={row._id}>
                    <div>
                      <strong>
                        {row.title || 'Untitled ' + row.platform + ' draft'}
                      </strong>
                      <small>{row.reviewNote || row.platform}</small>
                    </div>
                    <Chip value={row.status} />
                    <div className="row-actions">
                      {row.title && (
                        <Link to={'/listing/' + row._id}>View</Link>
                      )}
                      {!['sold', 'reserved'].includes(row.status) && (
                        <Link to={'/sell/' + row._id}>
                          {row.status === 'draft' ? 'Continue' : 'Edit'}
                        </Link>
                      )}
                      {['live', 'pending'].includes(row.status) && (
                        <button
                          onClick={() => {
                            setError('')
                            setSelected({ action: 'hide', row })
                          }}
                        >
                          Hide
                        </button>
                      )}
                      {row.status === 'live' && (
                        <button
                          onClick={() => {
                            setError('')
                            setSelected({ action: 'pin', row })
                          }}
                        >
                          Pin
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
              <Pagination {...data} onChange={(page) => setQs({ page })} />
            </>
          ) : (
            <Empty
              title="You haven’t listed a channel yet"
              action={<ActionLink to="/sell">Create a listing</ActionLink>}
            />
          )
        }
      </Data>
      {selected && (
        <Modal
          title={
            selected.action === 'pin' ? 'Pin your listing' : 'Hide this listing'
          }
          onClose={() => setSelected(null)}
        >
          <form className="stack" onSubmit={perform}>
            <ErrorBox text={error} />
            <p>
              {selected.action === 'pin'
                ? 'Feature this listing for seven days for ' +
                  formatMoney(site.pinPrice) +
                  '.'
                : 'Remove this listing from the marketplace. You can edit and resubmit it later.'}
            </p>
            <Button disabled={busy} type="submit">
              Confirm
            </Button>
          </form>
        </Modal>
      )}
    </>
  )
}
export function Wishlist() {
  const { favorites } = useApp()
  const rows = useData('/wishlist')
  return (
    <>
      <PageHead
        title="Saved listings"
        description="Keep track of the channels you’re considering."
      />
      <Data state={rows}>
        {(data) => {
          const items = data.filter((row) => favorites.includes(row._id))
          return items.length ? (
            <Cards items={items} />
          ) : (
            <Empty
              title="No saved listings"
              action={
                <ActionLink to="/marketplace" variant="outline">
                  Explore marketplace
                </ActionLink>
              }
            />
          )
        }}
      </Data>
    </>
  )
}
const preferencesBlank = {
  alerts: false,
  platforms: ['youtube', 'facebook', 'tiktok'],
  monetization: 'all',
  verifiedOnly: false,
  minAudience: '',
  maxAudience: '',
  minPrice: '',
  maxPrice: '',
  minRevenue: '',
  maxRevenue: '',
}
function DeliverySettings() {
  const state = useData('/account/delivery')
  return (
    <Data state={state}>
      {(data) => (
        <DeliveryForm
          key={
            JSON.stringify(data.preferences) +
            data.telegramLinked +
            data.pushSubscribed
          }
          data={data}
          reload={state.reload}
        />
      )}
    </Data>
  )
}
function DeliveryForm({ data, reload }) {
  const [preferences, setPreferences] = useState(data.preferences)
  const [telegramUrl, setTelegramUrl] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const { toast } = useApp()
  const supportsPush = 'PushManager' in window && 'serviceWorker' in navigator
  const toggle = (key) => field(setPreferences, key)
  async function save(e) {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      if (preferences.push) {
        if (!supportsPush)
          throw new Error(
            'Browser push requires a supported browser with HTTPS.',
          )
        const granted = await Notification.requestPermission()
        if (granted !== 'granted')
          throw new Error(
            'Allow notifications in the browser to enable Web Push.',
          )
        await navigator.serviceWorker.register('/notification-worker.js')
        const worker = await Promise.race([
          navigator.serviceWorker.ready,
          new Promise((_, reject) =>
            setTimeout(
              () =>
                reject(new Error('The notification worker could not start.')),
              8000,
            ),
          ),
        ])
        const subscription =
          (await worker.pushManager.getSubscription()) ||
          (await worker.pushManager.subscribe({
            userVisibleOnly: true,
            applicationServerKey: data.pushKey,
          }))
        await post('/account/delivery/push', subscription.toJSON())
      }
      await put('/account/delivery', preferences)
      toast('Notification delivery preferences saved.')
      reload()
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }
  async function telegram(action) {
    setBusy(true)
    setError('')
    try {
      if (action === 'connect')
        setTelegramUrl((await post('/account/delivery/telegram')).url)
      else if (action === 'disconnect') {
        await api('/account/delivery/telegram', { method: 'DELETE' })
        reload()
      } else reload()
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }
  return (
    <form className="panel spacing stack section-gap" onSubmit={save}>
      <h2>Delivery channels</h2>
      <ErrorBox text={error} />
      <label className="check">
        <input
          type="checkbox"
          disabled={!data.pushKey || !supportsPush}
          checked={preferences.push}
          onChange={toggle('push')}
        />{' '}
        Web push notifications
      </label>
      <small>
        {data.pushKey
          ? supportsPush
            ? 'Enable on this browser.'
            : 'Browser push is unavailable in this browser.'
          : 'Web Push credentials are required.'}
      </small>
      <label className="check">
        <input
          type="checkbox"
          disabled={!data.emailReady}
          checked={preferences.email}
          onChange={toggle('email')}
        />{' '}
        Email notifications
      </label>
      {!data.emailReady && (
        <small>Email delivery opens when SMTP is configured.</small>
      )}
      <label className="check">
        <input
          type="checkbox"
          disabled={!data.telegramLinked}
          checked={preferences.telegram}
          onChange={toggle('telegram')}
        />{' '}
        Telegram notifications
      </label>
      {data.telegramReady && (
        <div className="row-actions">
          {data.telegramLinked ? (
            <Button
              type="button"
              variant="outline"
              disabled={busy}
              onClick={() => telegram('disconnect')}
            >
              Disconnect Telegram
            </Button>
          ) : (
            <Button
              type="button"
              variant="outline"
              disabled={busy}
              onClick={() => telegram('connect')}
            >
              Connect Telegram
            </Button>
          )}
          {telegramUrl && (
            <>
              <a
                className="text-link"
                href={telegramUrl}
                target="_blank"
                rel="noreferrer"
              >
                Open bot and press Start
              </a>
              <Button
                type="button"
                variant="outline"
                onClick={() => telegram('refresh')}
              >
                Refresh connection
              </Button>
            </>
          )}
        </div>
      )}
      {!data.telegramReady && (
        <small>
          Telegram delivery opens when the notification bot is configured.
        </small>
      )}
      <small>
        WhatsApp alerts are unavailable. When configured, WhatsApp support is
        listed on the contact page.
      </small>
      <h3>Notify me about</h3>
      {[
        ['messages', 'New messages'],
        ['deals', 'Deals and account activity'],
        ['listings', 'Matching new listings'],
      ].map(([key, label]) => (
        <label className="check" key={key}>
          <input
            type="checkbox"
            checked={preferences[key]}
            onChange={toggle(key)}
          />{' '}
          {label}
        </label>
      ))}
      <Button type="submit" disabled={busy}>
        Save delivery settings
      </Button>
    </form>
  )
}
export function Notifications() {
  const { user, refreshUser, toast } = useApp()
  const notices = useData('/account/notifications')
  const [pref, setPref] = useState(() => {
    const p = user.preferences
    if (!p) return preferencesBlank
    return {
      ...p,
      ...Object.fromEntries(
        ['minPrice', 'maxPrice', 'minRevenue', 'maxRevenue'].map((k) => [
          k,
          p[k] ? p[k] / 100 : '',
        ]),
      ),
    }
  })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  async function save(e) {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      const body = { ...pref }
      for (const key of [
        'minAudience',
        'maxAudience',
        'minPrice',
        'maxPrice',
        'minRevenue',
        'maxRevenue',
      ])
        body[key] = /Price|Revenue/.test(key)
          ? centsInput(pref[key])
          : Number(pref[key] || 0)
      await put('/account/preferences', body)
      await refreshUser()
      toast('Alert preferences saved.')
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }
  return (
    <>
      <PageHead
        title="Notifications"
        description="Read activity updates and set filters for new listing alerts."
      />
      <DeliverySettings />
      <section className="panel spacing">
        <div className="split">
          <h2>Recent activity</h2>
          <Button
            variant="outline"
            onClick={() =>
              post('/account/notifications/read')
                .then(notices.reload)
                .catch((err) => toast(err.message))
            }
          >
            Mark all read
          </Button>
        </div>
        <Data state={notices}>
          {(rows) =>
            rows.length ? (
              <div className="records">
                {rows.map((row) => (
                  <Link key={row._id} to={row.href}>
                    <div>
                      <strong>
                        {!row.read && <span className="unread-dot" />}
                        {row.title}
                      </strong>
                      <small>{row.body}</small>
                    </div>
                    <small>{time(row.createdAt)}</small>
                  </Link>
                ))}
              </div>
            ) : (
              <Empty title="You’re all caught up" />
            )
          }
        </Data>
      </section>
      <form onSubmit={save} className="panel spacing stack section-gap">
        <h2>New listing alerts</h2>
        <ErrorBox text={error} />
        <label className="check">
          <input
            type="checkbox"
            checked={pref.alerts}
            onChange={field(setPref, 'alerts')}
          />{' '}
          Enable in-app listing alerts
        </label>
        <div className="row-actions">
          {['youtube', 'facebook', 'tiktok'].map((key) => (
            <label className="check" key={key}>
              <input
                type="checkbox"
                checked={pref.platforms.includes(key)}
                onChange={(e) =>
                  setPref((p) => ({
                    ...p,
                    platforms: e.target.checked
                      ? [...p.platforms, key]
                      : p.platforms.filter((x) => x !== key),
                  }))
                }
              />
              {labelPlatform(key)}
            </label>
          ))}
        </div>
        <Field label="Monetization">
          <select
            value={pref.monetization}
            onChange={field(setPref, 'monetization')}
          >
            <option value="all">All listings</option>
            <option value="monetized">Monetized</option>
            <option value="eligible">Eligible</option>
            <option value="not_monetized">Not monetized</option>
          </select>
        </Field>
        <label className="check">
          <input
            type="checkbox"
            checked={pref.verifiedOnly}
            onChange={field(setPref, 'verifiedOnly')}
          />{' '}
          Verified sellers only
        </label>
        <div className="form-grid">
          {[
            ['minAudience', 'Minimum audience'],
            ['maxAudience', 'Maximum audience'],
            ['minPrice', 'Minimum price (USD)'],
            ['maxPrice', 'Maximum price (USD)'],
            ['minRevenue', 'Minimum monthly revenue (USD)'],
            ['maxRevenue', 'Maximum monthly revenue (USD)'],
          ].map(([key, label]) => (
            <Field key={key} label={label}>
              <input
                type="number"
                min="0"
                step={key.includes('Audience') ? 1 : '.01'}
                value={pref[key]}
                onChange={field(setPref, key)}
                placeholder="Any"
              />
            </Field>
          ))}
        </div>
        <Button type="submit" disabled={busy}>
          Save alert settings
        </Button>
      </form>
    </>
  )
}
export function Settings() {
  const { stage } = useParams()
  const { user, setUser, toast, site } = useApp()
  const [query] = useSearchParams()
  const navigate = useNavigate()
  const [form, setForm] = useState(() => ({
    name: user.name,
    username: user.username,
    bio: user.bio || '',
    phone: user.phone || '',
    country: user.country || 'PK',
    avatar: user.avatar || null,
    billing: user.billing || '',
  }))
  const [password, setPassword] = useState({ current: '', password: '' })
  const [dialog, setDialog] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [dialogError, setDialogError] = useState('')
  const [busy, setBusy] = useState(false)
  const [selling, setSelling] = useState(
    user.selling || {
      modes: ['fastest', 'safest'],
      network: 'BEP20',
      destination: '',
    },
  )
  async function saveSelling(e) {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      setUser(await put('/account/selling', selling))
      toast('Selling and payment preferences saved.')
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }
  async function linkGoogle() {
    setBusy(true)
    setError('')
    try {
      const result = await post('/auth/google', { agreed: true, link: true })
      window.location.assign(result.url)
    } catch (err) {
      setError(err.message)
      setBusy(false)
    }
  }
  const save = async (e) => {
    e.preventDefault()
    setError('')
    setBusy(true)
    try {
      setUser(await put('/account/profile', form))
      toast('Profile updated.')
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }
  const request = async (e) => {
    e.preventDefault()
    setDialogError('')
    setBusy(true)
    try {
      await post('/account/requests', { type: dialog, message })
      setDialog('')
      toast('Request sent to support.')
    } catch (err) {
      setDialogError(err.message)
    } finally {
      setBusy(false)
    }
  }
  return (
    <>
      <nav className="platform-pills" aria-label="Settings pages">
        <Link to="/app/settings">Account</Link>
        <Link to="/app/settings/billing">Billing & contact</Link>
        <Link to="/app/settings/security">Security</Link>
        <Link to="/app/settings/selling">Selling preferences</Link>
      </nav>
      <PageHead
        title={
          {
            billing: 'Billing and contact',
            security: 'Sign-in and security',
            selling: 'Selling and payment preferences',
          }[stage] || 'Account settings'
        }
        description="Manage your profile, billing information, and account security."
      />
      {query.get('oauth') && (
        <p role="status" className="notice">
          {{
            linked: 'Google is now linked to your account.',
            'account-mismatch':
              'Choose the Google account whose email matches your Accswap email.',
            'already-linked': 'That Google identity is already linked.',
          }[query.get('oauth')] || 'Google sign-in was interrupted.'}
        </p>
      )}
      {stage === 'selling' && (
        <form className="panel spacing stack" onSubmit={saveSelling}>
          <ErrorBox text={error} />
          <h2>How buyers can purchase your listings</h2>
          {['fastest', 'safest'].map((mode) => (
            <label className="check" key={mode}>
              <input
                type="checkbox"
                checked={selling.modes.includes(mode)}
                onChange={(e) =>
                  setSelling((prev) => ({
                    ...prev,
                    modes: e.target.checked
                      ? [...prev.modes, mode]
                      : prev.modes.filter((value) => value !== mode),
                  }))
                }
              />{' '}
              {mode === 'fastest' ? 'Fastest deal' : 'Safest deal'}
            </label>
          ))}
          <h2>Payout destination</h2>
          <p>Save a default USDT destination for withdrawal requests.</p>
          <Field label="Network">
            <select
              value={selling.network}
              onChange={field(setSelling, 'network')}
            >
              <option>BEP20</option>
              <option>TRC20</option>
            </select>
          </Field>
          <Field label="Destination address">
            <input
              value={selling.destination}
              onChange={field(setSelling, 'destination')}
            />
          </Field>
          <Button type="submit" disabled={busy || !selling.modes.length}>
            Save preferences
          </Button>
        </form>
      )}
      {stage === 'security' && (
        <section className="panel spacing stack">
          <h2>Google sign-in</h2>
          <ErrorBox text={error} />
          <p>
            {user.googleLinked
              ? 'Your Google account is linked.'
              : 'Link a Google account with the same email as your existing Accswap account.'}
          </p>
          {!user.googleLinked && (
            <Button disabled={busy || !site.googleReady} onClick={linkGoogle}>
              Link Google account
            </Button>
          )}
        </section>
      )}
      {(!stage || stage === 'billing') && (
        <form className="panel spacing stack" onSubmit={save}>
          <h2>Profile and billing</h2>
          <ErrorBox text={error} />
          <div className="form-grid">
            <Field label="Name">
              <input
                required
                value={form.name}
                onChange={field(setForm, 'name')}
              />
            </Field>
            <Field label="Username">
              <input
                required
                value={form.username}
                onChange={field(setForm, 'username')}
              />
            </Field>
            <Field label="Country code" hint="Two-letter code, e.g. PK">
              <input
                required
                maxLength={2}
                pattern="[A-Za-z]{2}"
                value={form.country}
                onChange={(e) =>
                  setForm({ ...form, country: e.target.value.toUpperCase() })
                }
              />
            </Field>
            <Field label="Phone">
              <input
                type="tel"
                placeholder="+923001234567"
                value={form.phone}
                onChange={field(setForm, 'phone')}
              />
            </Field>
            <Field label="Profile photo">
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={async (e) => {
                  const file = e.target.files[0]
                  if (!file) return
                  setBusy(true)
                  try {
                    const avatar = await uploadImage(file)
                    setForm((p) => ({ ...p, avatar }))
                  } catch (err) {
                    setError(err.message)
                  } finally {
                    setBusy(false)
                  }
                }}
              />
            </Field>
            {form.avatar && (
              <span className="avatar large">
                <img src={imagePath(form.avatar)} alt="Profile preview" />
              </span>
            )}
            <Field label="Bio" wide>
              <textarea
                maxLength={420}
                value={form.bio}
                onChange={field(setForm, 'bio')}
              />
            </Field>
            <Field label="Billing address" wide>
              <textarea
                maxLength={280}
                value={form.billing}
                onChange={field(setForm, 'billing')}
              />
            </Field>
          </div>
          <Button disabled={busy} type="submit">
            Save profile
          </Button>
        </form>
      )}
      {(!stage || stage === 'security') && (
        <form
          className="panel spacing stack section-gap"
          onSubmit={async (e) => {
            e.preventDefault()
            setError('')
            setBusy(true)
            try {
              await post('/auth/password', password)
              setUser(null)
              navigate('/auth')
              toast('Password changed. Sign in again.')
            } catch (err) {
              toast(err.message)
            } finally {
              setBusy(false)
            }
          }}
        >
          <h2>Change password</h2>
          <div className="form-grid">
            <Field label="Current password">
              <input
                required
                type="password"
                autoComplete="current-password"
                value={password.current}
                onChange={field(setPassword, 'current')}
              />
            </Field>
            <Field label="New password">
              <input
                required
                minLength={10}
                type="password"
                autoComplete="new-password"
                value={password.password}
                onChange={field(setPassword, 'password')}
              />
            </Field>
          </div>
          <Button variant="outline" type="submit" disabled={busy}>
            Change password
          </Button>
        </form>
      )}
      {(!stage || stage === 'security') && (
        <section className="panel spacing stack section-gap">
          <h2>Account requests</h2>
          <p>Login email: {user.email}</p>
          <div className="row-actions">
            <Button
              variant="outline"
              onClick={() => {
                setMessage('')
                setDialogError('')
                setDialog('email_change')
              }}
            >
              Request email change
            </Button>
            <Button
              variant="danger"
              onClick={() => {
                setMessage('')
                setDialogError('')
                setDialog('deletion')
              }}
            >
              Request account deletion
            </Button>
          </div>
        </section>
      )}
      {dialog && (
        <Modal
          title={
            dialog === 'deletion'
              ? 'Request account deletion'
              : 'Request email change'
          }
          onClose={() => setDialog('')}
        >
          <form className="stack" onSubmit={request}>
            <ErrorBox text={dialogError} />
            <Field
              label={
                dialog === 'deletion'
                  ? 'Why are you closing your account?'
                  : 'New email address and reason'
              }
            >
              <textarea
                required
                minLength={5}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
              />
            </Field>
            <Button type="submit" disabled={busy}>
              Send request
            </Button>
          </form>
        </Modal>
      )}
    </>
  )
}
export function Kyc() {
  const { user, setUser, toast } = useApp()
  const [form, setForm] = useState({
    documentType: 'aadhaar',
    legalName: '',
    documentNumber: '',
    address: '',
  })
  const [front, setFront] = useState(null)
  const [back, setBack] = useState(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  async function submit(e) {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      const [frontId, backId] = await Promise.all([
        uploadImage(front, 'identity'),
        uploadImage(back, 'identity'),
      ])
      setUser(
        await post('/account/kyc/documents', {
          ...form,
          front: frontId,
          back: backId,
        }),
      )
      setFront(null)
      setBack(null)
      setForm({
        documentType: 'aadhaar',
        legalName: '',
        documentNumber: '',
        address: '',
      })
      toast('Identity documents submitted for admin review.')
    } catch (error) {
      setError(error.message)
    } finally {
      setBusy(false)
    }
  }
  const hasPendingReview = user.identityVerificationStatus === 'pending'
  return (
    <>
      <PageHead
        title="Identity verification"
        description="Submit a government-issued ID for private review by an Accswap admin."
      />
      <section className="panel spacing stack">
        <div className="split">
          <h2>
            <ShieldCheck size={23} /> Verification status
          </h2>
          <Chip value={user.kyc} />
        </div>
        {user.kyc === 'verified' ? (
          <p className="notice">Your identity has been verified.</p>
        ) : hasPendingReview ? (
          <p className="notice">
            Your documents are in the admin review queue. You can’t edit this
            submission while it is being reviewed.
          </p>
        ) : (
          <>
            {user.identityReviewNote && (
              <p className="notice">
                Previous submission needs changes: {user.identityReviewNote}
              </p>
            )}
            <p className="muted">
              Accepted documents: Aadhaar Card, PAN Card, Passport, or Driving
              License. Upload clear images of both sides. Uploaded images are
              private and removed after the admin makes a decision.
            </p>
            <form className="stack" onSubmit={submit}>
              <Field label="Document type">
                <select
                  required
                  value={form.documentType}
                  onChange={field(setForm, 'documentType')}
                >
                  <option value="aadhaar">Aadhaar Card</option>
                  <option value="pan">PAN Card</option>
                  <option value="passport">Passport</option>
                  <option value="driving_license">Driving License</option>
                </select>
              </Field>
              <Field label="Legal name">
                <input
                  required
                  autoComplete="name"
                  maxLength={100}
                  placeholder="Name as shown on your document"
                  value={form.legalName}
                  onChange={field(setForm, 'legalName')}
                />
              </Field>
              <Field label="Document number">
                <input
                  required
                  maxLength={40}
                  autoComplete="off"
                  placeholder="Enter the number shown on your document"
                  value={form.documentNumber}
                  onChange={field(setForm, 'documentNumber')}
                />
              </Field>
              <Field label="Address">
                <textarea
                  required
                  rows={3}
                  maxLength={280}
                  autoComplete="street-address"
                  placeholder="Your current residential address"
                  value={form.address}
                  onChange={field(setForm, 'address')}
                />
              </Field>
              <div className="identity-upload-grid">
                <Field
                  label="Front side image"
                  hint="PNG, JPEG or WebP; up to 2 MB."
                >
                  <input
                    required
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={(e) => setFront(e.target.files?.[0] || null)}
                  />
                </Field>
                <Field
                  label="Back side image"
                  hint="PNG, JPEG or WebP; up to 2 MB."
                >
                  <input
                    required
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={(e) => setBack(e.target.files?.[0] || null)}
                  />
                </Field>
              </div>
              <ErrorBox text={error} />
              <Button type="submit" disabled={busy || !front || !back}>
                {busy ? 'Submitting…' : 'Submit for admin review'}
              </Button>
            </form>
          </>
        )}
      </section>
    </>
  )
}
export function Support() {
  const rows = useData('/account/support')
  const { toast } = useApp()
  const [form, setForm] = useState({ subject: '', message: '' }),
    [busy, setBusy] = useState(false),
    [error, setError] = useState('')
  const send = async (e) => {
    e.preventDefault()
    setError('')
    setBusy(true)
    try {
      await post('/account/support', form)
      setForm({ subject: '', message: '' })
      rows.reload()
      toast('Support ticket created.')
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }
  return (
    <>
      <PageHead
        title="Support tickets"
        description="Contact the Accswap team and track their replies."
      />
      <form className="panel spacing stack" onSubmit={send}>
        <h2>New ticket</h2>
        <ErrorBox text={error} />
        <Field label="Subject">
          <input
            required
            minLength={5}
            maxLength={120}
            value={form.subject}
            onChange={field(setForm, 'subject')}
          />
        </Field>
        <Field label="How can we help?">
          <textarea
            required
            minLength={10}
            maxLength={3000}
            rows={4}
            value={form.message}
            onChange={field(setForm, 'message')}
          />
        </Field>
        <Button type="submit" disabled={busy}>
          Send ticket
        </Button>
      </form>
      <div className="section-gap">
        <Data state={rows}>
          {(data) =>
            data.length ? (
              <div className="stack">
                {data.map((row) => (
                  <article className="panel spacing" key={row._id}>
                    <div className="split">
                      <h3>{row.subject}</h3>
                      <Chip value={row.status} />
                    </div>
                    <p className="preserve">{row.message}</p>
                    {row.response && (
                      <div className="notice preserve">
                        <strong>Support reply</strong>
                        <p>{row.response}</p>
                      </div>
                    )}
                    <small>{time(row.createdAt)}</small>
                  </article>
                ))}
              </div>
            ) : (
              <Empty title="No support tickets" />
            )
          }
        </Data>
      </div>
    </>
  )
}
export function Referrals() {
  const rows = useData('/account/referrals'),
    { toast } = useApp()
  return (
    <>
      <PageHead
        title="Referrals"
        description="Share your link and see how many people create an account."
      />
      <Data state={rows}>
        {(data) => {
          const link =
            window.location.origin +
            '/auth?mode=register&ref=' +
            encodeURIComponent(data.code || '')
          return (
            <section className="panel spacing stack">
              <h2>{data.invited} referred sign-ups</h2>
              <Field label="Your referral link">
                <input readOnly value={link} />
              </Field>
              <Button
                onClick={() =>
                  navigator.clipboard
                    .writeText(link)
                    .then(() => toast('Referral link copied.'))
                    .catch(() => toast('Select the link to copy it manually.'))
                }
              >
                Copy link
              </Button>
            </section>
          )
        }}
      </Data>
    </>
  )
}
export function Invoices() {
  const rows = useData('/invoices')
  const [current, setCurrent] = useState(null)
  const { site, user } = useApp()
  return (
    <>
      <PageHead
        title="Invoices"
        description="View and print receipts for completed purchases."
      />
      <Data state={rows}>
        {(data) =>
          data.length ? (
            <div className="records panel">
              {data.map((row) => (
                <div className="record-row" key={row._id}>
                  <div>
                    <strong>{row.title}</strong>
                    <small>{time(row.date)}</small>
                  </div>
                  <strong>
                    {formatMoney(
                      row.fee + (row.mode === 'fastest' ? row.price : 0),
                    )}
                  </strong>
                  <Button variant="outline" onClick={() => setCurrent(row)}>
                    View receipt
                  </Button>
                </div>
              ))}
            </div>
          ) : (
            <Empty title="No completed purchase invoices" />
          )
        }
      </Data>
      {current && (
        <Modal title="Purchase receipt" onClose={() => setCurrent(null)}>
          <div className="stack invoice">
            <h2>{site.siteName}</h2>
            <p>{current.title}</p>
            <p>
              {user.name} · {time(current.date)}
            </p>
            <p>{user.billing}</p>
            <dl className="key-values">
              <div>
                <dt>Deal ID</dt>
                <dd>{current._id}</dd>
              </div>
              <div>
                <dt>Listing price</dt>
                <dd>{formatMoney(current.price)}</dd>
              </div>
              <div>
                <dt>Marketplace fee</dt>
                <dd>{formatMoney(current.fee)}</dd>
              </div>
              <div>
                <dt>Collected through wallet</dt>
                <dd>
                  {formatMoney(
                    current.fee +
                      (current.mode === 'fastest' ? current.price : 0),
                  )}
                </dd>
              </div>
            </dl>
            <Button onClick={() => window.print()}>Print receipt</Button>
          </div>
        </Modal>
      )}
    </>
  )
}
