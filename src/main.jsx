import React, { useEffect, useRef, useState } from 'react'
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
  House,
  LayoutDashboard,
  Mail,
  Menu,
  Moon,
  Sun,
  MessageSquare,
  Wallet,
  Plus,
  Search,
  Trophy,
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
  Avatar,
  apiBase,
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
import { Admin, AdminLogin } from './admin.jsx'
import './style.css'
import {
  readPreference,
  savePreference,
  themes,
} from './preferences.js'
import { publicOnly, publicSite } from './public-data.js'
import { pageMetadata, siteOrigin } from './seo.js'

const initialSite = {
  siteName: 'Accswap',
  headline: 'Find a creator account worth building on.',
  tagline:
    'Explore YouTube, Facebook, Instagram, and TikTok creator listings. See the numbers, talk to the seller, and follow your deal in one place.',
  supportEmail: 'support@accswap.com',
  enabledPlatforms: ['youtube', 'facebook', 'tiktok', 'instagram'],
  categories: [],
  fees: { standard: 6, verified: 5, premium: 3, minimum: 100 },
  resellerPrice: 600,
  holdDays: 7,
  faqs: [],
  methods: {},
}
const normalizeSitePlatforms = (site) => ({
  ...site,
  enabledPlatforms: [
    ...new Set([
      ...(site.enabledPlatforms || []).map((platform) =>
        platform === 'telegram' ? 'tiktok' : platform,
      ),
      'facebook',
    ]),
  ],
})
const routeMetadata = {
  '/': {
    title: 'AccSwap: Buy & Sell YouTube Channels — Escrow Marketplace',
    description:
      'Buy and sell verified YouTube channels, Instagram & TikTok accounts safely on AccSwap. 100% escrow-protected deals, verified stats, and fast payouts.',
  },
  '/marketplace': {
    title: 'Buy & Sell Creator Accounts | AccSwap Marketplace',
    description:
      'Browse creator accounts for sale across YouTube, Instagram, TikTok, and Facebook. Compare stats, prices, and sellers, then manage your deal with escrow protection.',
  },
  '/youtube-channels': {
    title: 'Buy & Sell YouTube Channels | AccSwap',
    description:
      'Discover YouTube channels for sale with audience details, verified stats, and seller information. Compare listings and manage deals with escrow protection.',
  },
  '/escrow-services': {
    title: 'Escrow Services for Creator Accounts | AccSwap',
    description:
      'Learn how AccSwap helps protect creator account transactions with structured deal steps, ownership review, clear fees, and buyer and seller support.',
  },
  '/sell': {
    title: 'Sell Your YouTube Channel or Social Account | AccSwap',
    description:
      'List a YouTube channel, Instagram, TikTok, or Facebook account on AccSwap. Submit ownership details for review and manage interested buyers.',
  },
  '/support': {
    title: 'AccSwap Support | Help with Listings and Deals',
    description:
      'Get help with AccSwap listings, account verification, deals, escrow, and your marketplace account.',
  },
  '/about': {
    title: 'About AccSwap | Creator Account Marketplace',
    description:
      'Learn how AccSwap helps buyers and sellers discover creator accounts and manage transactions with escrow-protected deal steps.',
  },
  '/buy-youtube-channel': {
    title: 'Buy YouTube Channels | AccSwap',
    description:
      'Compare YouTube channels for sale, review their stats and ownership details, and manage your purchase through AccSwap.',
  },
  '/how-it-works': {
    title: 'How AccSwap Escrow Deals Work',
    description:
      'See the steps for starting, reviewing, and completing a creator account transaction with AccSwap.',
  },
  '/escrow-fee': {
    title: 'AccSwap Escrow Fees | Fee Calculator',
    description:
      'Review AccSwap marketplace fee rates and estimate the fee for a creator account deal before you get started.',
  },
  '/contact': {
    title: 'Contact AccSwap Support',
    description:
      'Contact AccSwap for help with marketplace listings, deals, account access, and support requests.',
  },
  '/top-sellers': {
    title: 'Top Creator Account Sellers | AccSwap',
    description:
      'Discover AccSwap sellers ranked by completed marketplace activity and explore their creator account listings.',
  },
  '/sold-out-channels': {
    title: 'Recently Sold Creator Accounts | AccSwap',
    description:
      'Browse creator account listings marked sold after completed deals on the AccSwap marketplace.',
  },
  '/blog': {
    title: 'Creator Marketplace Guides | AccSwap Blog',
    description:
      'Read practical guides about listing, reviewing, and transferring creator accounts on AccSwap.',
  },
  ...pageMetadata,
}
function metadataForPath(pathname) {
  const path = pathname.replace(/\/+$/, '') || '/'
  if (routeMetadata[path]) return routeMetadata[path]

  const parts = path.split('/').filter(Boolean)
  const section = parts[0]?.toLowerCase()
  if (section === 'marketplace' && parts[1]) {
    const platform = parts[1][0].toUpperCase() + parts[1].slice(1)
    return {
      title: `${platform} Creator Accounts | AccSwap Marketplace`,
      description: `Browse ${platform} creator account listings on AccSwap. Compare seller details and account stats before starting a deal.`,
    }
  }
  if (section === 'youtube-channels' && parts[1]) {
    const collection = parts[1]
      .split('-')
      .map((word) => word[0].toUpperCase() + word.slice(1))
      .join(' ')
    return {
      title: `${collection} YouTube Channels | AccSwap`,
      description: `Explore ${collection.toLowerCase()} YouTube channel listings on AccSwap and compare account details, stats, and sellers.`,
    }
  }
  if (section === 'listing' || section === 'channel')
    return {
      title: 'Creator Account Listing | AccSwap',
      description:
        'Review creator account listing details, stats, and seller information on AccSwap.',
    }
  if (section === 'seller' || section === 'user')
    return {
      title: 'Creator Account Seller Profile | AccSwap',
      description:
        'View a creator account seller profile, marketplace activity, and active listings on AccSwap.',
    }
  if (section === 'blog' && parts[1]) {
    const article = parts[1]
      .split('-')
      .map((word) => word[0].toUpperCase() + word.slice(1))
      .join(' ')
    return {
      title: `${article} | AccSwap Blog`,
      description: `${article}. Practical creator marketplace information from AccSwap.`,
    }
  }
  if (section === 'app' || section === 'admin' || section === 'auth')
    return {
      title: 'Account | AccSwap',
      description: 'Manage your AccSwap marketplace account.',
    }

  const page = parts
    .map((part) =>
      part
        .split('-')
        .map((word) => word[0].toUpperCase() + word.slice(1))
        .join(' '),
    )
    .join(' ')
  return {
    title: page ? `${page} | AccSwap` : 'AccSwap Marketplace',
    description: page
      ? `Explore ${page.toLowerCase()} on AccSwap, the creator account marketplace.`
      : routeMetadata['/'].description,
  }
}
function RouteMetadata() {
  const { pathname } = useLocation()
  useEffect(() => {
    const { title, description } = metadataForPath(pathname)
    document.title = title
    document
      .querySelector('meta[name="description"]')
      ?.setAttribute('content', description)
    const path = pathname.replace(/\/+$/, '') || '/'
    const canonical = siteOrigin + path
    document.querySelector('link[rel="canonical"]')?.setAttribute('href', canonical)
    document.querySelector('meta[property="og:title"]')?.setAttribute('content', title)
    document.querySelector('meta[property="og:description"]')?.setAttribute('content', description)
    document.querySelector('meta[property="og:url"]')?.setAttribute('content', canonical)
    const robots = document.querySelector('meta[name="robots"]')
    if (robots) robots.setAttribute('content', /^\/(auth|app|admin)(\/|$)/.test(path) ? 'noindex, nofollow' : 'index, follow')
  }, [pathname])
  return null
}
function Provider({ children }) {
  const [site, setSite] = useState(publicOnly ? publicSite : initialSite)
  const [theme, updateTheme] = useState(() =>
    readPreference('theme', themes, 'light'),
  )
  const [currency] = useState('USD')
  const setTheme = (value) => {
    updateTheme(value)
    savePreference('theme', value)
  }
  const rate = 1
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
  const refreshSite = () =>
    api('/site').then((value) => setSite(normalizeSitePlatforms(value)))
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
        rate,
      }}
    >
      <RouteMetadata />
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
    document.body.classList.toggle(
      'admin-route',
      pathname === '/admin' || pathname.startsWith('/admin/'),
    )
    window.scrollTo({ top: 0, behavior: 'instant' })
    return () => document.body.classList.remove('admin-route')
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
  } = useApp()
  const [open, setOpen] = useState(false)
  const [profile, setProfile] = useState(false)
  const menuButtonRef = useRef(null)
  const drawerRef = useRef(null)
  const loc = useLocation()
  useEffect(() => {
    setOpen(false)
    setProfile(false)
  }, [loc.pathname, loc.search])
  useEffect(() => {
    if (!open) return
    document.body.classList.add('mobile-nav-open')
    const focusable = drawerRef.current?.querySelectorAll('a[href], button')
    focusable?.[0]?.focus()
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        setOpen(false)
        menuButtonRef.current?.focus()
        return
      }
      if (event.key !== 'Tab' || !focusable?.length) return
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.classList.remove('mobile-nav-open')
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open])
  const closeNavigation = () => {
    setOpen(false)
    menuButtonRef.current?.focus()
  }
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
    <>
      <header className="topbar">
        <div className="wrap topbar-inner">
          <Logo name={site.siteName} />
          <nav className="topnav" aria-label="Main">
            <NavLink to="/marketplace">Marketplace</NavLink>
            <NavLink to="/escrow-services">Escrow</NavLink>
            <NavLink to="/escrow-fee">Fees</NavLink>
            <NavLink to="/support">Support</NavLink>
            <NavLink to="/top-sellers">Top Sellers</NavLink>
          </nav>
          <div className="head-actions">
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
                    <Avatar person={user} />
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
                <Plus size={17} /> List an account
              </Link>
            )}
            <button
              ref={menuButtonRef}
              className="icon-button mobile-menu"
              onClick={() => setOpen(!open)}
              aria-expanded={open}
              aria-controls="mobile-nav"
              aria-label={open ? 'Close navigation' : 'Open navigation'}
            >
              {open ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </header>
      {open && (
        <div className="mobile-nav-layer">
          <button
            className="mobile-nav-backdrop"
            onClick={closeNavigation}
            aria-label="Close navigation"
          />
          <aside
            id="mobile-nav"
            ref={drawerRef}
            className="mobile-nav-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Site navigation"
          >
            <div className="mobile-nav-heading">
              <div>
                <span className="mobile-nav-kicker">Navigation</span>
                <h2>Explore Accswap</h2>
                <p>Find listings, learn about transfers, and get support.</p>
              </div>
              <button
                className="icon-button mobile-nav-close"
                onClick={closeNavigation}
                aria-label="Close navigation"
              >
                <X size={20} />
              </button>
            </div>
            <nav className="mobile-nav-links" aria-label="Main">
              <NavLink to="/marketplace" onClick={closeNavigation}>
                <span className="mobile-nav-icon"><Search size={19} /></span>
                <span className="mobile-nav-copy">
                  <strong>Marketplace</strong>
                  <small>Browse creator accounts</small>
                </span>
              </NavLink>
              <NavLink to="/escrow-services" onClick={closeNavigation}>
                <span className="mobile-nav-icon"><Wallet size={19} /></span>
                <span className="mobile-nav-copy">
                  <strong>Escrow</strong>
                  <small>Understand the transfer process</small>
                </span>
              </NavLink>
              <NavLink to="/escrow-fee" onClick={closeNavigation}>
                <span className="mobile-nav-icon mobile-nav-fee-icon">%</span>
                <span className="mobile-nav-copy">
                  <strong>Fees</strong>
                  <small>Review marketplace pricing</small>
                </span>
              </NavLink>
              <NavLink to="/support" onClick={closeNavigation}>
                <span className="mobile-nav-icon"><Headphones size={19} /></span>
                <span className="mobile-nav-copy">
                  <strong>Support</strong>
                  <small>Get help with your questions</small>
                </span>
              </NavLink>
              <NavLink to="/top-sellers" onClick={closeNavigation}>
                <span className="mobile-nav-icon"><Trophy size={19} /></span>
                <span className="mobile-nav-copy">
                  <strong>Top Sellers</strong>
                  <small>Explore our leading sellers</small>
                </span>
              </NavLink>
            </nav>
            {!publicOnly && (
              <Link
                className="btn btn-primary mobile-nav-cta"
                to="/sell"
                onClick={closeNavigation}
              >
                <Plus size={17} /> List an account
              </Link>
            )}
            <p className="mobile-nav-note">
              Accswap · A marketplace for creator accounts
            </p>
          </aside>
        </div>
      )}
    </>
  )
}
function Footer() {
  const { site } = useApp()
  const contactEmail =
    site.supportEmail && !site.supportEmail.endsWith('@example.com')
      ? site.supportEmail
      : 'support@accswap.com'
  return (
    <footer className="footer">
      <div className="wrap">
        <div className="footer-main">
          <div className="footer-brand">
            <Logo name={site.siteName} />
            <p>AccSwap Digital Marketplace</p>
            <Link className="footer-cta" to="/marketplace">
              Explore marketplace
            </Link>
          </div>
          <div className="footer-column">
            <h2>Marketplace</h2>
            <nav aria-label="Marketplace links">
              <Link to="/marketplace">Browse all</Link>
              <Link to="/top-sellers">Top sellers</Link>
              <Link to="/sold-out-channels">Sold listings</Link>
            </nav>
          </div>
          <div className="footer-column">
            <h2>Resources</h2>
            <nav aria-label="Resources">
              <Link to="/how-it-works">How it works</Link>
              <Link to="/escrow-services">Escrow services</Link>
              <Link to="/escrow-fee">Fees</Link>
              <Link to="/blog">Guides</Link>
            </nav>
          </div>
          <div className="footer-column">
            <h2>Company</h2>
            <nav aria-label="Company">
              <Link to="/about">About Accswap</Link>
              <Link to="/contact">Contact</Link>
              <Link to="/support">Support</Link>
            </nav>
          </div>
          <div className="footer-column">
            <h2>Legal</h2>
            <nav aria-label="Legal">
              <Link to="/refund">Refund policy</Link>
              <Link to="/terms">Terms of use</Link>
              <Link to="/privacy">Privacy policy</Link>
            </nav>
          </div>
          <div className="footer-contact">
            <h2>Contact Us</h2>
           
            <address>
              1201 N Market Street, Suite 111
              <br />
              Wilmington, DE 19801
              <br />
              United States
            </address>
            <p>Reg. No: 7842910</p>
            <a
              className="footer-contact-email"
              href={'mailto:' + contactEmail}
            >
              <Mail size={15} aria-hidden="true" />
              {contactEmail}
            </a>
          </div>
        </div>
        <div className="footer-bottom">
          <span>
            © {new Date().getFullYear()} {site.siteName}. All rights reserved.
          </span>
          <span>Marketplace for creator accounts.</span>
        </div>
      </div>
    </footer>
  )
}
function Layout() {
  const { startup, site, user } = useApp()
  const [unreadMessages, setUnreadMessages] = useState(0)

  useEffect(() => {
    if (!user) {
      setUnreadMessages(0)
      return
    }
    let active = true
    const load = () =>
      api('/chat')
        .then((threads) => {
          if (active)
            setUnreadMessages(
              threads.reduce((total, thread) => total + (Number(thread.unreadCount) || 0), 0),
            )
        })
        .catch(() => {
          if (active) setUnreadMessages(0)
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
  }, [user])

  return (
    <>
      <Header />
      {site.announcement && (
        <div className="announcement">{site.announcement}</div>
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
      <nav className="bottom-nav" aria-label="Mobile shortcuts">
        <NavLink to="/" end>
          <House size={19} />
          Home
        </NavLink>
        {!publicOnly && (
          <NavLink to="/sell">
            <Plus size={19} />
            Sell
          </NavLink>
        )}
        <NavLink to="/marketplace">
          <Search size={19} />
          Explore
        </NavLink>
        <NavLink to="/app/chat" className="bottom-nav-chat">
          <MessageSquare size={19} />
          Chat
          {unreadMessages > 0 && (
            <span
              className="bottom-nav-unread-count"
              aria-label={`${unreadMessages} unread messages`}
            >
              {unreadMessages > 99 ? '99+' : unreadMessages}
            </span>
          )}
        </NavLink>
        <NavLink to={user ? '/app' : '/auth'} end={Boolean(user)}>
          {user ? <UserRound size={19} /> : <LayoutDashboard size={19} />}
          Account
        </NavLink>
      </nav>
    </>
  )
}
function Guard() {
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
  return <Outlet />
}
function AdminGuard() {
  const { user, loading } = useApp()
  const location = useLocation()
  if (loading)
    return (
      <main className="admin-login-page">
        <Loading />
      </main>
    )
  if (!user)
    return (
      <Navigate
        replace
        to="/admin/login"
        state={{ from: location.pathname }}
      />
    )
  if (!isStaff(user))
    return (
      <Navigate
        replace
        to="/admin/login"
        state={{ error: 'Admin or moderator access is required.' }}
      />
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
        {!publicOnly && (
          <React.Fragment>
            <Route path="admin/login" element={<AdminLogin />} />
            <Route element={<AdminGuard />}>
              <Route path="admin" element={<Admin />} />
              <Route path="admin/:section/:id" element={<Admin />} />
              <Route path="admin/:section" element={<Admin />} />
            </Route>
          </React.Fragment>
        )}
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
                    path="wallet/premium"
                    element={
                      <WalletPage key="premium" initialAction="premium" />
                    }
                  />
                  <Route
                    path="wallet/reseller"
                    element={
                      <WalletPage key="legacy-premium" initialAction="premium" />
                    }
                  />
                  <Route path="deals" element={<Deals />} />
                  <Route path="deals/:id" element={<Deal />} />
                  <Route path="chat" element={<Chat />} />
                  <Route path="chat/:id" element={<Chat />} />
                </Route>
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
