import React, { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import {
  BrowserRouter,
  Link,
  NavLink,
  Navigate,
  Outlet,
  Route,
  Routes,
  useLocation,
  useParams,
} from 'react-router-dom'
import {
  Bell,
  ChevronDown,
  Headphones,
  LayoutDashboard,
  Menu,
  Moon,
  Sun,
  MessageSquare,
  Wallet,
  Plus,
  Search,
  UserRound,
  X,
} from 'lucide-react'
import '@fontsource-variable/manrope'
import '@fontsource-variable/space-grotesk'
import {
  ActionLink,
  AppContext,
  ErrorBox,
  Loading,
  Logo,
  api,
  isStaff,
  post,
  put,
  toAuth,
  useApp,
} from './ui.jsx'
import {
  Home,
  Marketplace,
  Listing,
  Seller,
  Escrow,
  Policy,
  SupportPublic,
} from './market.jsx'
import { Auth, DetailNotFound, Sell } from './forms.jsx'
import {
  Account,
  Dashboard,
  MyListings,
  Wishlist,
  Notifications,
  Settings,
  Kyc,
  Support,
  Referrals,
  Invoices,
  Profile,
} from './account.jsx'
import { Chat, Deals, Deal, WalletPage, WalletPayment } from './operations.jsx'
import { About, Blog, ImportListings, TopSellers } from './reference.jsx'
import { Admin } from './admin.jsx'
import './style.css'
import {
  currencies,
  defaultRates,
  readPreference,
  savePreference,
  themes,
} from './preferences.js'
import { publicOnly, publicSite } from './public-data.js'

const initialSite = {
  siteName: 'Accswap',
  headline: 'Find a channel worth building on.',
  tagline:
    'Explore YouTube channels and TikTok creator listings. See the numbers, talk to the seller, and follow your deal in one place.',
  enabledPlatforms: ['youtube', 'tiktok'],
  categories: [],
  fees: { standard: 5, verified: 4, reseller: 3, minimum: 100 },
  holdDays: 7,
  faqs: [],
  methods: {},
}
function Provider({ children }) {
  const [site, setSite] = useState(publicOnly ? publicSite : initialSite)
  const [theme, updateTheme] = useState(() =>
    readPreference('theme', themes, 'system'),
  )
  const [currency, updateCurrency] = useState(() =>
    readPreference('currency', currencies, 'USD'),
  )
  const setTheme = (value) => {
    updateTheme(value)
    savePreference('theme', value)
  }
  const setCurrency = (value) => {
    updateCurrency(value)
    savePreference('currency', value)
  }
  const rate =
    currency === 'USD'
      ? 1
      : (site.displayRates?.[currency] ?? defaultRates[currency])
  useEffect(() => {
    const media = window.matchMedia('(prefers-color-scheme: dark)')
    function apply() {
      document.documentElement.dataset.theme =
        theme === 'system' ? (media.matches ? 'dark' : 'light') : theme
    }
    apply()
    media.addEventListener('change', apply)
    return () => media.removeEventListener('change', apply)
  }, [theme])
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(!publicOnly)
  const [favorites, setFavorites] = useState([])
  const [toast, setToast] = useState('')
  const [startup, setStartup] = useState('')
  const [authError, setAuthError] = useState('')
  const refreshSite = () => api('/site').then(setSite)
  const refreshUser = () =>
    api('/auth/me').then((account) => {
      setAuthError('')
      setUser(account)
      return account
    })
  useEffect(() => {
    if (publicOnly) return
    Promise.allSettled([
      refreshSite().catch((error) => setStartup(error.message)),
      refreshUser().catch((error) => setAuthError(error.message)),
    ]).then(() => setLoading(false))
  }, [])
  useEffect(() => {
    if (!user?._id) {
      setFavorites([])
      return
    }
    let ignore = false
    api('/wishlist')
      .then((rows) => {
        if (!ignore) setFavorites(rows.map((row) => row._id))
      })
      .catch(() => {})
    return () => {
      ignore = true
    }
  }, [user?._id])
  useEffect(() => {
    if (!toast) return
    const timer = setTimeout(() => setToast(''), 4500)
    return () => clearTimeout(timer)
  }, [toast])
  useEffect(() => {
    document.documentElement.style.setProperty(
      '--brand',
      site.primaryColor || '#55345d',
    )
    document.documentElement.style.setProperty(
      '--accent',
      site.accentColor || '#c9efb3',
    )
    document.title = site.siteName + ' | Creator marketplace'
  }, [site])
  async function toggleSave(id) {
    try {
      const { saved } = await put('/wishlist/' + id, {
        saved: !favorites.includes(id),
      })
      setFavorites((previous) =>
        saved
          ? [...new Set([...previous, id])]
          : previous.filter((value) => value !== id),
      )
      setToast(
        saved ? 'Saved to your wishlist.' : 'Removed from your wishlist.',
      )
    } catch (error) {
      setToast(error.message)
    }
  }
  return (
    <AppContext.Provider
      value={{
        site,
        user,
        setUser,
        loading,
        favorites,
        toggleSave,
        toast: setToast,
        refreshSite,
        refreshUser,
        startup,
        authError,
        theme,
        setTheme,
        currency,
        setCurrency,
        rate,
      }}
    >
      {children}
      {toast && (
        <div className="toast" role="status">
          {toast}
          <button onClick={() => setToast('')} aria-label="Dismiss">
            <X size={16} />
          </button>
        </div>
      )}
    </AppContext.Provider>
  )
}
function Scroll() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [pathname])
  return null
}
function Header() {
  const {
    site,
    user,
    setUser,
    toast,
    theme,
    setTheme,
    currency,
    setCurrency,
    rate,
  } = useApp()
  const [open, setOpen] = useState(false)
  const [profile, setProfile] = useState(false)
  const loc = useLocation()
  useEffect(() => {
    setOpen(false)
    setProfile(false)
  }, [loc.pathname, loc.search])
  const logout = async () => {
    try {
      await post('/auth/logout')
      setUser(null)
      setProfile(false)
    } catch (error) {
      toast(error.message)
    }
  }
  return (
    <header className="topbar">
      <div className="wrap topbar-inner">
        <Logo name={site.siteName} media={site.logo} />
        <nav className={'topnav' + (open ? ' open' : '')} aria-label="Main">
          <NavLink to="/marketplace">Marketplace</NavLink>
          <NavLink to="/escrow-services">Escrow</NavLink>
          <NavLink to="/escrow-fee">Fees</NavLink>
          <NavLink to="/support">Support</NavLink>
        </nav>
        <div className="head-actions">
          <select
            aria-label="Display currency"
            className="header-select"
            value={currency}
            onChange={(e) => setCurrency(e.target.value)}
            title={
              currency === 'USD'
                ? 'Display currency'
                : 'Estimated display rate: 1 USD = ' + rate + ' ' + currency
            }
          >
            {currencies.map((value) => (
              <option key={value}>{value}</option>
            ))}
          </select>
          <label className="theme-control" title="Appearance">
            {theme === 'dark' ? <Moon size={17} /> : <Sun size={17} />}
            <select
              aria-label="Appearance theme"
              value={theme}
              onChange={(e) => setTheme(e.target.value)}
            >
              <option value="system">System</option>
              <option value="light">Light</option>
              <option value="dark">Dark</option>
            </select>
          </label>
          {user ? (
            <>
              <Link
                className="icon-button head-wallet"
                to="/app/wallet"
                aria-label="Wallet"
              >
                <Wallet size={19} />
              </Link>
              <div className="account-menu">
                <button
                  className="avatar-button"
                  aria-expanded={profile}
                  onClick={() => setProfile(!profile)}
                >
                  <span className="avatar">{user.name[0]}</span>
                  <ChevronDown size={15} />
                  <span className="sr-only">Account</span>
                </button>
                {profile && (
                  <div className="dropdown">
                    <strong>{user.name}</strong>
                    <Link to="/app/profile">My profile</Link>
                    <Link to="/app">Dashboard</Link>
                    <Link to="/app/listings">My listings</Link>
                    <Link to="/app/deals">My deals</Link>
                    <Link to="/app/chat">Messages</Link>
                    <Link to="/app/wallet">Wallet</Link>
                    <Link to="/app/wishlist">Wishlist</Link>
                    <Link to="/app/invoices">Invoices</Link>
                    <Link to="/app/referrals">Referrals</Link>
                    <Link to="/app/kyc">Identity verification</Link>
                    <Link to="/app/support">Support</Link>
                    <Link to="/app/notifications">Notifications</Link>
                    <Link to="/app/settings">Settings</Link>
                    {isStaff(user) && <Link to="/admin">Admin panel</Link>}
                    <button onClick={logout}>Sign out</button>
                  </div>
                )}
              </div>
            </>
          ) : !publicOnly ? (
            <Link className="signin-head" to="/auth">
              Log in
            </Link>
          ) : null}
          {!publicOnly && (
            <Link className="btn btn-primary head-sell" to="/sell">
              <Plus size={17} /> List a channel
            </Link>
          )}
          <button
            className="icon-button mobile-menu"
            onClick={() => setOpen(!open)}
            aria-expanded={open}
            aria-label="Toggle navigation"
          >
            {open ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>
    </header>
  )
}
function Footer() {
  const { site } = useApp()
  return (
    <footer className="footer">
      <div className="wrap footer-inner">
        <div>
          <Logo name={site.siteName} media={site.logo} />
          <p>Marketplace for creator channels.</p>
        </div>
        <nav aria-label="Footer">
          <Link to="/marketplace">Marketplace</Link>
          <Link to="/how-it-works">How it works</Link>
          <Link to="/escrow-services">Escrow</Link>
          <Link to="/escrow-fee">Fees</Link>
          <Link to="/top-sellers">Top sellers</Link>
          <Link to="/sold-out-channels">Sold listings</Link>
          <Link to="/blog">Guides</Link>
          <Link to="/about">About</Link>
          <Link to="/contact">Contact</Link>
          <Link to="/refund">Refunds</Link>
          <Link to="/support">Support</Link>
          <Link to="/terms">Terms</Link>
          <Link to="/privacy">Privacy</Link>
        </nav>
        <span>
          © {new Date().getFullYear()} {site.siteName}
        </span>
      </div>
    </footer>
  )
}
function Layout() {
  const { startup, site, user } = useApp()
  return (
    <>
      <Header />
      {site.announcement && (
        <div className="announcement">{site.announcement}</div>
      )}
      {publicOnly && (
        <div className="announcement">
          Public preview · Example listings only · Accounts and transactions are
          disabled
        </div>
      )}
      {!publicOnly && startup && (
        <div className="wrap">
          <ErrorBox text={startup} />
        </div>
      )}
      <main id="main">
        <Outlet />
      </main>
      <Footer />
      {publicOnly ? (
        <nav className="bottom-nav" aria-label="Mobile shortcuts">
          <NavLink to="/marketplace">
            <Search size={19} />
            Explore
          </NavLink>
          <NavLink to="/support">
            <Headphones size={19} />
            Support
          </NavLink>
        </nav>
      ) : (
        <nav className="bottom-nav" aria-label="Mobile shortcuts">
          <NavLink to="/marketplace">
            <Search size={19} />
            Explore
          </NavLink>
          <NavLink to="/app/chat">
            <MessageSquare size={19} />
            Chat
          </NavLink>
          <NavLink to="/sell">
            <Plus size={20} />
            Sell
          </NavLink>
          <NavLink to="/support">
            <Headphones size={19} />
            Support
          </NavLink>
          <NavLink to={user ? '/app' : '/auth'}>
            {user ? <UserRound size={19} /> : <LayoutDashboard size={19} />}
            Account
          </NavLink>
        </nav>
      )}
    </>
  )
}
function Guard({ admin = false }) {
  const { user, loading, authError, refreshUser, toast } = useApp()
  const loc = useLocation()
  if (loading) return <Loading />
  if (authError && !user)
    return (
      <div className="wrap route-space">
        <ErrorBox text={authError} />
        <button
          className="btn btn-outline"
          onClick={() => refreshUser().catch((error) => toast(error.message))}
        >
          Retry session check
        </button>
      </div>
    )
  if (!user) return <Navigate replace to={toAuth(loc.pathname + loc.search)} />
  if (admin && !isStaff(user))
    return (
      <div className="wrap route-space">
        <ErrorBox text="Admin access is required." />
        <ActionLink to="/">Home</ActionLink>
      </div>
    )
  return <Outlet />
}
const compatibilityPaths = {
  '/dashboard': '/app',
  '/profile': '/app/profile',
  '/my-listings': '/app/listings',
  '/my-deals': '/app/deals',
  '/chat': '/app/chat',
  '/wallet': '/app/wallet',
  '/wallet/add-funds': '/app/wallet/add-funds',
  '/wallet/withdraw': '/app/wallet/withdraw',
  '/wishlist': '/app/wishlist',
  '/invoices': '/app/invoices',
  '/referral': '/app/referrals',
  '/kyc': '/app/kyc',
  '/settings': '/app/settings',
  '/notifications': '/app/notifications',
  '/notification-settings': '/app/notifications/settings',
}
function Forward({ to }) {
  const { search } = useLocation()
  const { stage } = useParams()
  return (
    <Navigate
      replace
      to={to + (stage ? '/' + encodeURIComponent(stage) : '') + search}
    />
  )
}
function App() {
  return (
    <Provider>
      <Scroll />
      <a className="skip" href="#main">
        Skip to content
      </a>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="marketplace" element={<Marketplace />} />
          <Route
            path="buy-youtube-channel"
            element={<Marketplace platform="youtube" />}
          />
          <Route
            path="youtube-channels"
            element={<Marketplace platform="youtube" />}
          />
          <Route
            path="youtube-channels/:collection"
            element={<Marketplace platform="youtube" />}
          />
          <Route path="sold-out-channels" element={<Marketplace sold />} />
          <Route path="top-sellers" element={<TopSellers />} />
          <Route path="blog" element={<Blog />} />
          <Route path="blog/:slug" element={<Blog />} />
          <Route path="about" element={<About />} />
          <Route
            path="contact"
            element={<SupportPublic title="Contact Accswap" />}
          />
          <Route path="marketplace/:platform" element={<Marketplace />} />
          <Route path="listing/:id" element={<Listing />} />
          <Route path="seller/:id" element={<Seller />} />
          <Route path="User/:id" element={<Seller />} />
          <Route path="channel/:id" element={<Listing />} />
          <Route path="escrow" element={<Escrow />} />
          <Route path="how-it-works" element={<Escrow />} />
          <Route path="escrow-services" element={<Escrow kind="services" />} />
          <Route path="escrow-fee" element={<Escrow kind="fees" />} />
          <Route path="refund" element={<Policy kind="refundPolicy" />} />
          <Route path="terms" element={<Policy kind="terms" />} />
          <Route path="privacy" element={<Policy kind="privacy" />} />
          <Route path="support" element={<SupportPublic />} />
          {!publicOnly && (
            <React.Fragment>
              <Route path="auth" element={<Auth />} />
              <Route path="login" element={<Auth initialMode="login" />} />
              <Route path="signup" element={<Auth initialMode="register" />} />
              <Route
                path="forgot-password"
                element={<Auth initialMode="forgot" />}
              />
              {Object.entries(compatibilityPaths).map(([path, to]) => (
                <Route key={path} path={path} element={<Forward to={to} />} />
              ))}
              <Route path="kyc/:stage" element={<Forward to="/app/kyc" />} />
              <Route element={<Guard />}>
                <Route path="sell" element={<Sell />} />
                <Route path="sell-youtube-channel" element={<Sell />} />
                <Route path="sell/:id" element={<Sell />} />
                <Route path="app" element={<Account />}>
                  <Route index element={<Dashboard />} />
                  <Route path="profile" element={<Profile />} />
                  <Route path="listings/import" element={<ImportListings />} />
                  <Route path="listings" element={<MyListings />} />
                  <Route path="wishlist" element={<Wishlist />} />
                  <Route path="notifications" element={<Notifications />} />
                  <Route path="settings" element={<Settings />} />
                  <Route path="kyc" element={<Kyc />} />
                  <Route path="kyc/:stage" element={<Kyc />} />
                  <Route path="settings/:stage" element={<Settings />} />
                  <Route
                    path="notifications/settings"
                    element={<Notifications />}
                  />
                  <Route path="support" element={<Support />} />
                  <Route path="referrals" element={<Referrals />} />
                  <Route path="invoices" element={<Invoices />} />
                  <Route path="wallet" element={<WalletPage key="wallet" />} />
                  <Route
                    path="wallet/add-funds"
                    element={<WalletPage key="fund" initialAction="deposit" />}
                  />
                  <Route
                    path="wallet/withdraw"
                    element={
                      <WalletPage key="withdraw" initialAction="withdraw" />
                    }
                  />
                  <Route path="wallet/payment/:id" element={<WalletPayment />} />
                  <Route
                    path="wallet/reseller"
                    element={
                      <WalletPage key="reseller" initialAction="reseller" />
                    }
                  />
                  <Route path="deals" element={<Deals />} />
                  <Route path="deals/:id" element={<Deal />} />
                  <Route path="chat" element={<Chat />} />
                  <Route path="chat/:id" element={<Chat />} />
                </Route>
              </Route>
              <Route element={<Guard admin />}>
                <Route path="admin/:section?" element={<Admin />} />
              </Route>
            </React.Fragment>
          )}
          <Route
            path="*"
            element={
              publicOnly ? <Navigate replace to="/" /> : <DetailNotFound />
            }
          />
        </Route>
      </Routes>
    </Provider>
  )
}
createRoot(document.getElementById('root')).render(
  <BrowserRouter>
    <App />
  </BrowserRouter>,
)
