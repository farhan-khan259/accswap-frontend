import React, { useEffect, useState } from 'react'
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Copy,
  ImagePlus,
  LockKeyhole,
  Mail,
  ShieldCheck,
  Upload,
  X,
} from 'lucide-react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import {
  ActionLink,
  Back,
  Button,
  Data,
  ErrorBox,
  Field,
  FormActions,
  Logo,
  PageHead,
  PlatformIcon,
  centsInput,
  field,
  friendly,
  imagePath,
  labelPlatform,
  post,
  put,
  uploadImage,
  useApp,
  useData,
} from './ui.jsx'

export function DetailNotFound() {
  return (
    <div className="wrap route-space narrow">
      <PageHead title="Page not found" />
      <ActionLink to="/marketplace">Explore marketplace</ActionLink>
    </div>
  )
}
export function Auth({ initialMode = 'login' }) {
  const { site, user, setUser } = useApp()
  const [query, setQuery] = useSearchParams()
  const navigate = useNavigate()
  const token = query.get('verify') || query.get('reset')
  const kind = query.has('verify') ? 'verify' : 'reset'
  const mode = token ? kind : query.get('mode') || initialMode
  const next = query.get('next')
  const destination =
    next?.startsWith('/') && !next.startsWith('//') && !next.includes('\\')
      ? next
      : '/app'
  const [form, setForm] = useState({
    name: '',
    username: '',
    email: '',
    password: '',
    confirm: '',
    code: '',
    agreed: false,
  })
  const [codeKind, setCodeKind] = useState('')
  const [state, setState] = useState({ busy: false, error: '', notice: '' })
  const change = (target) => {
    setCodeKind('')
    const q = new URLSearchParams(query)
    q.delete('verify')
    q.delete('reset')
    q.set('mode', target)
    setQuery(q)
    setState({ busy: false, error: '', notice: '' })
  }
  const submit = async (e) => {
    e.preventDefault()
    setState({ busy: true, error: '', notice: '' })
    try {
      if (codeKind) {
        if (codeKind === 'reset' && form.password !== form.confirm)
          throw new Error('Passwords do not match.')
        await post('/auth/code', {
          email: form.email,
          code: form.code,
          kind: codeKind,
          password: codeKind === 'reset' ? form.password : undefined,
        })
        change('login')
        setForm((previous) => ({
          ...previous,
          password: '',
          confirm: '',
          code: '',
        }))
        setState({
          busy: false,
          error: '',
          notice:
            codeKind === 'verify'
              ? 'Email verified. Sign in to continue.'
              : 'Password updated. Sign in with your new password.',
        })
        return
      }
      if (mode === 'login' || mode === 'register') {
        if (mode === 'register' && form.password !== form.confirm)
          throw new Error('Passwords do not match.')
        const response = await post('/auth/' + mode, {
          ...form,
          referral: query.get('ref') || undefined,
        })
        if (response.pending) {
          setCodeKind('verify')
          setState({
            busy: false,
            error: '',
            notice: 'Check your inbox for a verification code or link.',
          })
          return
        }
        setUser(response)
        navigate(destination, { replace: true })
        return
      }
      if (token) {
        if (kind === 'reset' && form.password !== form.confirm)
          throw new Error('Passwords do not match.')
        await post('/auth/redeem', {
          token,
          kind,
          password: kind === 'reset' ? form.password : undefined,
        })
        change('login')
        setState({
          busy: false,
          error: '',
          notice:
            kind === 'verify'
              ? 'Email verified. You can now sign in.'
              : 'Password updated. Sign in with your new password.',
        })
        return
      }
      if (site.demo)
        throw new Error(
          'Email links require an SMTP provider. Use a new demo account to continue.',
        )
      await post('/auth/link', {
        email: form.email,
        kind: mode === 'resend' ? 'verify' : 'reset',
      })
      setCodeKind(mode === 'resend' ? 'verify' : 'reset')
      setState({
        busy: false,
        error: '',
        notice:
          'If the account is eligible, check your inbox for a code or link.',
      })
    } catch (error) {
      setState({ busy: false, error: error.message, notice: '' })
    }
  }
  const google = async () => {
    setState({ busy: true, error: '', notice: '' })
    try {
      const result = await post('/auth/google', {
        agreed: form.agreed,
        next: destination,
        referral: query.get('ref') || undefined,
      })
      window.location.assign(result.url)
    } catch (error) {
      setState({ busy: false, error: error.message, notice: '' })
    }
  }
  if (user && !token)
    return (
      <div className="wrap route-space narrow">
        <PageHead title="You’re signed in" />
        <ActionLink to={destination}>
          Continue <ArrowRight size={16} />
        </ActionLink>
      </div>
    )
  const titles = {
    login: 'Welcome back',
    register: 'Create an account',
    forgot: 'Reset your password',
    resend: 'Resend verification email',
    verify: 'Verify your email',
    reset: 'Choose a new password',
  }
  return (
    <div className="wrap auth-layout route-space">
      <aside className="auth-art">
        <Logo name={site.siteName} media={site.logo} />
        <div>
          <span className="eyebrow">CREATOR MARKETPLACE</span>
          <h2>Buy, sell and manage your channel deals.</h2>
        </div>
        <img src="/images/sample-2.webp" alt="" />
      </aside>
      <section className="panel auth-panel">
        <h1>{titles[mode] || 'Sign in'}</h1>
        <p className="muted">
          {mode === 'register'
            ? 'One account for buying, selling and messaging.'
            : 'Access your listings, messages and deals.'}
        </p>
        {query.has('oauth') && (
          <ErrorBox
            text={
              query.get('oauth') === 'existing'
                ? 'This email already has an Accswap account. Sign in with your password.'
                : 'Google sign-in was interrupted. Try again.'
            }
          />
        )}
        {!codeKind && ['login', 'register'].includes(mode) && (
          <div className="stack google-signin">
            <label className="check">
              <input
                type="checkbox"
                checked={form.agreed}
                onChange={field(setForm, 'agreed')}
              />{' '}
              <span>
                I accept the{' '}
                <Link to="/terms" target="_blank">
                  terms
                </Link>{' '}
                and{' '}
                <Link to="/privacy" target="_blank">
                  privacy policy
                </Link>{' '}
                for Google sign-in.
              </span>
            </label>
            <Button
              variant="outline"
              disabled={state.busy || !form.agreed || !site.googleReady}
              type="button"
              onClick={google}
            >
              Continue with Google
            </Button>
            {!site.googleReady && (
              <small>
                Google sign-in opens when the OAuth integration is configured.
              </small>
            )}
          </div>
        )}
        {codeKind ? (
          <form className="stack" onSubmit={submit}>
            <ErrorBox text={state.error} />
            {state.notice && <div className="notice">{state.notice}</div>}
            <Field label="Email">
              <input type="email" readOnly value={form.email} />
            </Field>
            <Field label="8-digit email code">
              <input
                required
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={8}
                pattern="[0-9]{8}"
                value={form.code}
                onChange={field(setForm, 'code')}
              />
            </Field>
            {codeKind === 'reset' && (
              <>
                <Field label="New password">
                  <input
                    required
                    minLength={10}
                    type="password"
                    autoComplete="new-password"
                    value={form.password}
                    onChange={field(setForm, 'password')}
                  />
                </Field>
                <Field label="Confirm password">
                  <input
                    required
                    type="password"
                    autoComplete="new-password"
                    value={form.confirm}
                    onChange={field(setForm, 'confirm')}
                  />
                </Field>
              </>
            )}
            <div className="row-actions">
              <Button type="submit" disabled={state.busy}>
                {codeKind === 'verify' ? 'Verify code' : 'Reset password'}
              </Button>
              <Button
                type="button"
                variant="outline"
                disabled={state.busy}
                onClick={async () => {
                  setState({ busy: true, error: '', notice: '' })
                  try {
                    await post('/auth/link', {
                      email: form.email,
                      kind: codeKind,
                    })
                    setState({
                      busy: false,
                      error: '',
                      notice:
                        'Check your inbox. Codes can be resent after one minute.',
                    })
                  } catch (error) {
                    setState({ busy: false, error: error.message, notice: '' })
                  }
                }}
              >
                Resend code
              </Button>
            </div>
          </form>
        ) : (
          <form onSubmit={submit} className="stack">
            <ErrorBox text={state.error} />
            {state.notice && (
              <div className="notice" role="status">
                {state.notice}
              </div>
            )}
            {mode === 'register' && (
              <>
                <Field label="Full name">
                  <input
                    required
                    autoComplete="name"
                    value={form.name}
                    onChange={field(setForm, 'name')}
                  />
                </Field>
                <Field label="Username">
                  <input
                    required
                    autoComplete="username"
                    pattern="[a-zA-Z0-9_]{3,25}"
                    title="3 to 25 letters, numbers or underscores"
                    value={form.username}
                    onChange={field(setForm, 'username')}
                  />
                </Field>
              </>
            )}
            {!token && (
              <Field label="Email">
                <input
                  required
                  type="email"
                  autoComplete={mode === 'login' ? 'username' : 'email'}
                  value={form.email}
                  onChange={field(setForm, 'email')}
                />
              </Field>
            )}
            {['login', 'register', 'reset'].includes(mode) && (
              <Field
                label="Password"
                hint={mode === 'login' ? '' : 'Use at least 10 characters.'}
              >
                <input
                  required
                  type="password"
                  minLength={mode === 'login' ? 1 : 10}
                  maxLength={128}
                  autoComplete={
                    mode === 'login' ? 'current-password' : 'new-password'
                  }
                  value={form.password}
                  onChange={field(setForm, 'password')}
                />
              </Field>
            )}
            {['register', 'reset'].includes(mode) && (
              <Field label="Confirm password">
                <input
                  required
                  type="password"
                  autoComplete="new-password"
                  value={form.confirm}
                  onChange={field(setForm, 'confirm')}
                />
              </Field>
            )}
            {mode === 'register' && (
              <label className="check">
                <input
                  type="checkbox"
                  required
                  checked={form.agreed}
                  onChange={field(setForm, 'agreed')}
                />{' '}
                <span>
                  I accept the{' '}
                  <Link to="/terms" target="_blank">
                    terms
                  </Link>{' '}
                  and{' '}
                  <Link to="/privacy" target="_blank">
                    privacy policy
                  </Link>
                  .
                </span>
              </label>
            )}
            <Button type="submit" disabled={state.busy}>
              {state.busy
                ? 'Please wait…'
                : {
                    login: 'Sign in',
                    register: 'Create account',
                    verify: 'Verify email',
                    reset: 'Set password',
                  }[mode] || 'Send email'}{' '}
              <ArrowRight size={17} />
            </Button>
          </form>
        )}
        <div className="auth-options">
          {mode === 'login' ? (
            <>
              <button onClick={() => change('register')}>
                Create an account
              </button>
              <button onClick={() => change('forgot')}>Forgot password?</button>
              <button onClick={() => change('resend')}>
                Resend verification
              </button>
            </>
          ) : (
            <>
              <button onClick={() => change('login')}>Back to sign in</button>
              {mode === 'register' && (
                <button onClick={() => change('resend')}>
                  Resend verification
                </button>
              )}
            </>
          )}
        </div>
      </section>
    </div>
  )
}
const blank = {
  platform: '',
  title: '',
  url: '',
  category: '',
  description: '',
  language: '',
  audienceCountry: '',
  channelAge: '',
  audience: '',
  views: '',
  videos: '',
  price: '',
  revenue: '',
  negotiable: false,
  monetization: '',
  warning: false,
  copyright: false,
  strike: false,
  screenshots: [],
  cover: '',
  verifyYouTube: false,
  notifyListingUpdates: true,
}
const steps = [
  'Platform',
  'Channel details',
  'Pricing',
  'Ownership',
  'Screenshots',
  'Notifications',
  'Review',
]

export function Sell() {
  const { id } = useParams()
  const state = useData(id ? '/listings/' + id : null)
  return id ? (
    <Data state={state}>{(row) => <Wizard key={row._id} row={row} />}</Data>
  ) : (
    <Wizard key="new" />
  )
}
function Wizard({ row }) {
  const { site, toast } = useApp()
  const navigate = useNavigate()
  const [draft, setDraft] = useState(row)
  const [form, setForm] = useState(() =>
    row
      ? {
          ...blank,
          ...Object.fromEntries(
            Object.entries(row).filter(([key]) => key in blank),
          ),
          price: row.price ? row.price / 100 : '',
          revenue: row.revenue ? row.revenue / 100 : '',
        }
      : blank,
  )
  const [step, setStep] = useState(row ? 1 : 0)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [attest, setAttest] = useState(false)
  const [uploading, setUploading] = useState(false)
  const change = (key) => field(setForm, key)
  const advance = async (e) => {
    e.preventDefault()
    setError('')
    setBusy(true)
    try {
      if (step === 0 && !draft) {
        if (!form.platform) throw new Error('Choose a platform to continue.')
        const created = await post('/my/listings', { platform: form.platform })
        setDraft(created)
        navigate('/sell/' + created._id, { replace: true })
        return
      }
      if (step === steps.length - 1) {
        if (!attest)
          throw new Error(
            'Confirm that you own the channel and can transfer it.',
          )
        const payload = {
          ...form,
          audience: Number(form.audience),
          channelAge:
            form.channelAge === '' ? undefined : Number(form.channelAge),
          views: Number(form.views || 0),
          videos: Number(form.videos || 0),
          price: centsInput(form.price),
          revenue: centsInput(form.revenue),
          cover: form.cover || null,
          attest,
        }
        await put('/my/listings/' + draft._id, payload)
        toast('Listing submitted for ownership review.')
        navigate('/app/listings')
        return
      }
      setStep(step + 1)
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }
  async function lookup() {
    setError('')
    setBusy(true)
    try {
      const data = await post('/lookup', { url: form.url })
      setForm((previous) => ({ ...previous, ...data }))
      toast('Channel details loaded.')
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }
  async function addFiles(event, cover = false) {
    const files = [...event.target.files]
    event.target.value = ''
    if (!files.length) return
    if (!cover && form.screenshots.length + files.length > 5) {
      setError('Add up to five screenshots.')
      return
    }
    setUploading(true)
    setError('')
    try {
      for (const file of files) {
        const id = await uploadImage(file)
        setForm((previous) =>
          cover
            ? { ...previous, cover: id }
            : { ...previous, screenshots: [...previous.screenshots, id] },
        )
      }
    } catch (err) {
      setError(err.message)
    } finally {
      setUploading(false)
    }
  }
  if (row && ['reserved', 'sold'].includes(row.status))
    return (
      <div className="wrap route-space narrow">
        <ErrorBox text="This listing can’t be edited in its current state." />
        <Back to="/app/listings">My listings</Back>
      </div>
    )
  return (
    <div className="wrap route-space form-wrap">
      <Back to="/app/listings">My listings</Back>
      <div className="wizard-banner">
        <span className="eyebrow">SELL ON {site.siteName.toUpperCase()}</span>
        <h1>{row?.title ? 'Edit your listing' : 'List your channel'}</h1>
        <p>
          Share your channel details and prove ownership. An admin reviews the
          listing before it goes live.
        </p>
      </div>
      <ol className="steps">
        {steps.map((label, index) => (
          <li className={index <= step ? 'active' : ''} key={label}>
            <span>{index < step ? <Check size={14} /> : index + 1}</span>
            {label}
          </li>
        ))}
      </ol>
      <form className="panel spacing stack wizard" onSubmit={advance}>
        <ErrorBox text={error} />
        {row?.reviewNote && (
          <div className="notice">Previous review: {row.reviewNote}</div>
        )}
        {step === 0 && (
          <>
            <h2>Choose a platform</h2>
            <div className="options">
              {site.enabledPlatforms.map((value) => (
                <label
                  className={
                    'select-card' + (form.platform === value ? ' active' : '')
                  }
                  key={value}
                >
                  <input
                    type="radio"
                    name="platform"
                    value={value}
                    checked={form.platform === value}
                    onChange={change('platform')}
                  />
                  <PlatformIcon platform={value} size={23} />
                  <strong>{labelPlatform(value)}</strong>
                </label>
              ))}
            </div>
          </>
        )}
        {step === 1 && (
          <>
            <h2>Channel details</h2>
            <Field
              label={
                form.platform === 'facebook'
                  ? 'Facebook Page URL'
                  : labelPlatform(form.platform) + ' channel URL'
              }
              hint="Use the public profile, channel, or Facebook Page link."
            >
              <div className="input-action">
                <input
                  required
                  type="url"
                  value={form.url}
                  onChange={change('url')}
                  placeholder={
                    form.platform === 'youtube'
                      ? 'https://www.youtube.com/@yourchannel'
                      : form.platform === 'facebook'
                        ? 'https://www.facebook.com/yourpage'
                        : 'https://www.tiktok.com/@yourprofile'
                  }
                />
                {form.platform === 'youtube' && (
                  <Button
                    type="button"
                    variant="outline"
                    disabled={busy || !form.url}
                    onClick={lookup}
                  >
                    Fetch details
                  </Button>
                )}
              </div>
            </Field>
            <div className="form-grid">
              <Field label="Channel name">
                <input
                  required
                  minLength={3}
                  maxLength={90}
                  value={form.title}
                  onChange={change('title')}
                />
              </Field>
              <Field label="Category">
                <select
                  required
                  value={form.category}
                  onChange={change('category')}
                >
                  <option value="">Select category</option>
                  {site.categories.map((x) => (
                    <option key={x}>{x}</option>
                  ))}
                </select>
              </Field>
              <Field
                label={
                  form.platform === 'youtube' ? 'Subscribers' : 'Followers'
                }
              >
                <input
                  required
                  type="number"
                  min="0"
                  max="1000000000"
                  value={form.audience}
                  onChange={change('audience')}
                />
              </Field>
              <Field label="Total views">
                <input
                  type="number"
                  min="0"
                  value={form.views}
                  onChange={change('views')}
                />
              </Field>
              <Field label="Published videos">
                <input
                  type="number"
                  min="0"
                  value={form.videos}
                  onChange={change('videos')}
                />
              </Field>
            </div>
            <div className="form-grid">
              <Field label="Content language">
                <input
                  maxLength={30}
                  value={form.language}
                  onChange={change('language')}
                  placeholder="English"
                />
              </Field>
              <Field label="Audience country code">
                <input
                  maxLength={2}
                  pattern="[A-Za-z]{2}"
                  value={form.audienceCountry}
                  onChange={(e) =>
                    setForm((current) => ({
                      ...current,
                      audienceCountry: e.target.value.toUpperCase(),
                    }))
                  }
                  placeholder="PK"
                />
              </Field>
              <Field label="Channel age in months">
                <input
                  type="number"
                  min="0"
                  max="600"
                  value={form.channelAge}
                  onChange={change('channelAge')}
                />
              </Field>
            </div>
            <Field
              label="Description"
              hint="Describe the content, audience and what will be included in the transfer."
            >
              <textarea
                rows={4}
                maxLength={3500}
                value={form.description}
                onChange={change('description')}
              />
            </Field>
          </>
        )}
        {step === 2 && (
          <>
            <h2>Pricing and monetization</h2>
            <div className="form-grid">
              <Field label="Asking price (USD)">
                <input
                  required
                  type="number"
                  min="1"
                  step=".01"
                  value={form.price}
                  onChange={change('price')}
                />
              </Field>
              <Field label="Monthly revenue (USD)">
                <input
                  type="number"
                  min="0"
                  step=".01"
                  value={form.revenue}
                  onChange={change('revenue')}
                />
              </Field>
              <Field label="Monetization status">
                <select
                  required
                  value={form.monetization}
                  onChange={change('monetization')}
                >
                  <option value="">Choose status</option>
                  {['monetized', 'eligible', 'not_monetized', 'rejected'].map(
                    (key) => (
                      <option key={key} value={key}>
                        {friendly(key)}
                      </option>
                    ),
                  )}
                </select>
              </Field>
            </div>
            {[
              ['negotiable', 'Open to offers'],
              ['warning', 'Channel has a platform warning'],
              ['copyright', 'Channel has a copyright strike'],
              ['strike', 'Channel has a community guidelines strike'],
            ].map(([key, label]) => (
              <label className="check" key={key}>
                <input
                  type="checkbox"
                  checked={form[key]}
                  onChange={change(key)}
                />
                {label}
              </label>
            ))}
          </>
        )}
        {step === 3 && (
          <>
            <h2>
              <ShieldCheck size={22} /> Prove ownership
            </h2>
            <p>
              Add this code to your public channel description, Facebook Page
              intro, or TikTok bio. Keep it there until the review is complete.
            </p>
            <div className="copy-code">
              <code>{draft.proof}</code>
              <Button
                type="button"
                variant="outline"
                onClick={() =>
                  navigator.clipboard
                    .writeText(draft.proof)
                    .then(() => toast('Code copied.'))
                    .catch(() => toast('Select the code to copy it manually.'))
                }
              >
                <Copy size={16} /> Copy code
              </Button>
            </div>
            {form.platform === 'youtube' && (
              <label className="check">
                <input
                  type="checkbox"
                  checked={form.verifyYouTube}
                  onChange={change('verifyYouTube')}
                />{' '}
                Check my code through the YouTube API at submission
              </label>
            )}
            <div className="notice">
              Keep your password and recovery codes private. Reviewers only need
              access to the public listing proof.
            </div>
          </>
        )}
        {step === 4 && (
          <>
            <h2>
              <ImagePlus size={22} /> Add listing images
            </h2>
            <Field label="Cover photo" hint="PNG, JPEG or WebP up to 2 MB.">
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                disabled={uploading}
                onChange={(e) => addFiles(e, true)}
              />
            </Field>
            {form.cover && (
              <div className="thumb">
                <img src={imagePath(form.cover)} alt="Listing cover" />
                <button
                  type="button"
                  onClick={() => setForm((p) => ({ ...p, cover: '' }))}
                  aria-label="Remove cover"
                >
                  <X size={15} />
                </button>
              </div>
            )}
            <Field
              label="Channel screenshots"
              hint="Add up to 5 images showing stats or monetization."
            >
              <input
                type="file"
                multiple
                accept="image/png,image/jpeg,image/webp"
                disabled={uploading}
                onChange={(e) => addFiles(e)}
              />
            </Field>
            <div className="proof-grid">
              {form.screenshots.map((value) => (
                <div className="thumb" key={value}>
                  <img src={imagePath(value)} alt="Channel proof" />
                  <button
                    type="button"
                    aria-label="Remove screenshot"
                    onClick={() =>
                      setForm((p) => ({
                        ...p,
                        screenshots: p.screenshots.filter(
                          (image) => image !== value,
                        ),
                      }))
                    }
                  >
                    <X size={15} />
                  </button>
                </div>
              ))}
            </div>
          </>
        )}
        {step === 5 && (
          <div className="stack">
            <h2>Listing notifications</h2>
            <p>
              Choose whether to receive listing review and publication updates
              in your Accswap inbox.
            </p>
            <label className="check">
              <input
                type="checkbox"
                checked={form.notifyListingUpdates}
                onChange={change('notifyListingUpdates')}
              />{' '}
              Notify me about listing updates
            </label>
            <Link
              className="text-link"
              to="/app/notifications/settings"
              target="_blank"
              rel="noreferrer"
            >
              Manage email, browser, and Telegram delivery{' '}
              <ArrowUpRight size={15} />
            </Link>
          </div>
        )}
        {step === 6 && (
          <>
            <h2>Review your listing</h2>
            <dl className="key-values">
              {[
                ['Platform', labelPlatform(form.platform)],
                ['Channel', form.title],
                ['Category', form.category],
                ['Price', '$' + Number(form.price).toFixed(2)],
                ['Screenshots', form.screenshots.length],
              ].map(([k, v]) => (
                <div key={k}>
                  <dt>{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
            <label className="check">
              <input
                type="checkbox"
                required
                checked={attest}
                onChange={(e) => setAttest(e.target.checked)}
              />{' '}
              I control this channel and have permission to transfer it using an
              authorized process.
            </label>
          </>
        )}
        <FormActions
          back={step > 1}
          onBack={() => {
            setStep(step - 1)
            setError('')
          }}
          busy={busy || uploading}
        >
          {step === steps.length - 1 ? 'Submit for review' : 'Continue'}
        </FormActions>
      </form>
    </div>
  )
}
