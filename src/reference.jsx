import React, { useState } from 'react'
import {
  ArrowRight,
  BadgeCheck,
  BookOpen,
  Download,
  Headphones,
  ShieldCheck,
  Trophy,
} from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import {
  ActionLink,
  Back,
  Button,
  Data,
  Empty,
  ErrorBox,
  Field,
  PageHead,
  PlatformIcon,
  friendly,
  imagePath,
  labelPlatform,
  post,
  useApp,
  useData,
  useMoney,
  Avatar,
} from './ui.jsx'
import { publicOnly } from './public-data.js'

const articles = [
  {
    slug: 'review-a-channel-before-buying',
    title: 'What to check before buying a creator channel',
    topic: 'Buying guide',
    intro:
      'A listing gives you a starting point. Verify the history and ownership before you commit to a deal.',
    sections: [
      [
        'Review the content history',
        'Look across recent and older uploads. Note the topics, upload cadence, and whether most views come from a small number of videos. Compare these signals to how you plan to run the channel.',
      ],
      [
        'Ask for evidence',
        'Check the seller’s channel health, monetization, and claimed revenue. Ask for dated, redacted screenshots showing the measurement period. Compare several months of activity when available.',
      ],
      [
        'Plan the handoff',
        'Ask which transfer mechanism applies. Document what is included in the deal room and check access before confirming. Keep account passwords and recovery codes private.',
      ],
    ],
  },
  {
    slug: 'prepare-a-listing',
    title: 'Prepare a listing that buyers can evaluate',
    topic: 'Selling guide',
    intro:
      'Accurate descriptions and clear screenshots help reviewers and buyers evaluate a channel.',
    sections: [
      [
        'Describe the audience',
        'Include the publishing language, primary audience country, age, and recent audience size. Say where the numbers come from and when they were measured.',
      ],
      [
        'Disclose monetization and restrictions',
        'List any current warnings, copyright strikes, or monetization limitations. Use redacted screenshots and describe which past earnings figures are estimates.',
      ],
      [
        'Prove ownership',
        'Use the verification code from the listing wizard. Update the public profile description and leave the code visible for review. Once an admin approves the submission, the listing gets its own public page.',
      ],
    ],
  },
  {
    slug: 'understand-escrow-and-fees',
    title: 'Escrow fees, deal stages, and disputes',
    topic: 'Payments',
    intro:
      'Review the fee breakdown and the transfer steps in your deal room before funding the deal.',
    sections: [
      [
        'Compare deal types',
        'Fastest funds the channel price and fee through the wallet.',
      ],
      [
        'Follow the deal timeline',
        'The deal room shows transfer submissions, review deadlines, and decisions. The buyer confirms the handoff before an administrator releases eligible seller earnings.',
      ],
      [
        'Report a problem promptly',
        'Open a dispute from the deal page. Explain what you agreed to and what happened. Keep the discussion and supporting evidence in the deal room.',
      ],
    ],
  },
]
export function Blog() {
  const { slug } = useParams()
  const entry = articles.find((article) => article.slug === slug)
  if (slug && !entry)
    return (
      <div className="wrap route-space">
        <Empty
          title="Guide not found"
          action={<ActionLink to="/blog">All guides</ActionLink>}
        />
      </div>
    )
  return (
    <div className="wrap route-space">
      {entry ? (
        <>
          <Back to="/blog">All guides</Back>
          <PageHead title={entry.title} description={entry.intro} />
          <article className="panel spacing stack">
            {entry.sections.map(([heading, body]) => (
              <section className="stack" key={heading}>
                <h2>{heading}</h2>
                <p>{body}</p>
              </section>
            ))}
          </article>
          <div className="row-actions section-gap">
            <ActionLink to="/marketplace">Explore marketplace</ActionLink>
            <ActionLink to="/escrow-fee" variant="outline">
              Calculate fee
            </ActionLink>
          </div>
        </>
      ) : (
        <>
          <PageHead
            title="Marketplace guides"
            description="Practical guides for listing, reviewing, and transferring creator channels."
          />
          <div className="reference-grid">
            {articles.map((article) => (
              <article className="panel spacing stack" key={article.slug}>
                <BookOpen size={22} />
                <small>{article.topic}</small>
                <h2>{article.title}</h2>
                <p>{article.intro}</p>
                <ActionLink variant="outline" to={'/blog/' + article.slug}>
                  Read guide <ArrowRight size={16} />
                </ActionLink>
              </article>
            ))}
          </div>
        </>
      )}
    </div>
  )
}
export function About() {
  const { site } = useApp()
  return (
    <div className="wrap route-space">
      <div className="info-hero">
        <ShieldCheck size={30} />
        <h1>About {site.siteName}</h1>
        <p>{site.tagline}</p>
        <ActionLink to="/marketplace" variant="mint">
          Browse channels <ArrowRight size={16} />
        </ActionLink>
      </div>
      <div className="reference-grid">
        {[
          [
            'Buyer and seller tools',
            publicOnly
              ? 'Browse example listings by platform, category, audience size and budget.'
              : 'Browse by platform, category, audience size and budget, then compare listing details and talk with the seller.',
            '/marketplace',
          ],
          [
            'Ownership review',
            'Every new listing goes through a public ownership challenge and administrator review.',
            publicOnly ? '/how-it-works' : '/sell',
          ],
          [
            'Deals and support',
            publicOnly
              ? 'Explore the public guides while marketplace transactions are unavailable.'
              : 'Review the purchase process, estimate fees, and reach the support team when a deal needs investigation.',
            '/how-it-works',
          ],
        ].map(([name, body, to]) => (
          <article className="panel spacing stack" key={name}>
            <h2>{name}</h2>
            <p>{body}</p>
            <Link className="text-link" to={to}>
              Learn more <ArrowRight size={15} />
            </Link>
          </article>
        ))}
      </div>
    </div>
  )
}
export function TopSellers() {
  const [sort, setSort] = useState('completed')
  const [verified, setVerified] = useState(false)
  const data = useData(
    '/top-sellers?sort=' + sort + '&verified=' + (verified ? '1' : '0'),
  )
  const format = useMoney()
  return (
    <div className="wrap route-space">
      <PageHead
        title="Top Sellers"
        description="Discover sellers with completed Accswap deals. Rankings use completed marketplace activity."
      />
      <div className="panel spacing row-actions">
        <label className="check">
          <input
            type="checkbox"
            checked={verified}
            onChange={(e) => setVerified(e.target.checked)}
          />{' '}
          Verified sellers only
        </label>
        <select
          aria-label="Rank sellers by"
          className="ranking-sort"
          value={sort}
          onChange={(e) => setSort(e.target.value)}
        >
          <option value="completed">Completed deals</option>
          <option value="volume">Completed deal value</option>
        </select>
      </div>
      <Data state={data}>
        {(rows) =>
          rows.length ? (
            <div className="top-seller-list section-gap">
              {rows.map((row, index) => (
                <article className="top-seller-card panel" key={row._id}>
                  <Link className="top-seller-head" to={'/seller/' + row.seller._id}>
                    <span className="rank-number">{index === 0 ? <Trophy size={19} /> : index + 1}</span>
                    <Avatar person={row.seller} />
                    <strong>{row.seller.name} {row.seller.kyc === 'verified' && <BadgeCheck size={16} />}</strong>
                  </Link>
                  <div className="top-seller-stats">
                    <div><strong>{row.reviewStats?.[0]?.average?.toFixed(1) || '—'}</strong><small>Rating / 5</small></div>
                    <div><strong>{row.completed}</strong><small>Completed deals</small></div>
                    <div><strong>{row.reviewStats?.[0]?.count || 0}</strong><small>Reviews</small></div>
                    <div><strong>{row.listingStats?.[0]?.count?.[0]?.value || 0}</strong><small>Active listings</small></div>
                  </div>
                  {(row.listingStats?.[0]?.items || []).map((listing) => (
                    <Link className="top-seller-listing" key={listing._id} to={'/listing/' + listing._id}>
                      <span>{listing.title}</span><strong>{format(listing.price)}</strong>
                    </Link>
                  ))}
                </article>
              ))}
            </div>
          ) : (
            <Empty
              title="No sellers match"
              detail="Sellers appear here after completing a marketplace deal."
            />
          )
        }
      </Data>
    </div>
  )
}

export function parseCsv(source) {
  const rows = []
  let row = [],
    cell = '',
    quoted = false,
    closed = false
  const pushCell = () => {
    row.push(cell.trim())
    cell = ''
    closed = false
  }
  const pushRow = () => {
    pushCell()
    if (row.some(Boolean)) rows.push(row)
    row = []
  }
  const input = source.replace(/^\uFEFF/, '')
  for (let index = 0; index < input.length; index++) {
    const c = input[index]
    if (quoted) {
      if (c !== '"') cell += c
      else if (input[index + 1] === '"') {
        cell += '"'
        index++
      } else {
        quoted = false
        closed = true
      }
    } else if (c === ',') pushCell()
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && input[index + 1] === '\n') index++
      pushRow()
    } else if (c === '"' && !cell && !closed) quoted = true
    else if (closed || c === '"')
      throw new Error('Check the quotation marks and separators in your CSV.')
    else cell += c
  }
  if (quoted) throw new Error('The CSV contains an unterminated quoted field.')
  pushRow()
  const [headers, ...body] = rows
  if (
    !headers ||
    headers.map((value) => value.toLowerCase()).join(',') !==
      'platform,url,title,category,price_usd'
  )
    throw new Error(
      'Use these columns in order: platform, url, title, category, price_usd.',
    )
  if (!body.length || body.length > 25)
    throw new Error('Upload between one and twenty-five listings.')
  return body.map(
    ([platform, url, title, category, price, ...extra], index) => {
      if (
        extra.length ||
        !['youtube', 'facebook', 'tiktok', 'instagram'].includes(
          platform?.toLowerCase(),
        ) ||
        !url ||
        !title ||
        !category ||
        !/^\d+(?:\.\d{1,2})?$/.test(price)
      )
        throw new Error('Check the fields on data row ' + (index + 1) + '.')
      return {
        platform: platform.toLowerCase(),
        url,
        title,
        category,
        price: Math.round(Number(price) * 100),
      }
    },
  )
}
export function ImportListings() {
  const [rows, setRows] = useState([])
  const [status, setStatus] = useState({
    busy: false,
    error: '',
    results: null,
  })
  const parse = async (e) => {
    const file = e.target.files?.[0]
    setRows([])
    setStatus({ busy: false, error: '', results: null })
    try {
      if (file) {
        if (file.size > 100000)
          throw new Error('Choose a CSV smaller than 100 KB.')
        setRows(parseCsv(await file.text()))
      }
    } catch (error) {
      setStatus({ busy: false, error: error.message, results: null })
    }
  }
  async function submit(e) {
    e.preventDefault()
    setStatus({ busy: true, error: '', results: null })
    try {
      const results = await post('/my/import', { rows })
      setStatus({ busy: false, error: '', results })
      setRows([])
    } catch (error) {
      setStatus({ busy: false, error: error.message, results: null })
    }
  }
  return (
    <>
      <Back to="/app/listings">My listings</Back>
      <PageHead
        title="Import listings"
        description="Bring your own catalogue into Accswap as drafts, then review each listing and verify ownership."
      />
      <form onSubmit={submit} className="panel spacing stack">
        <a href="/listing-import.csv" download className="text-link">
          <Download size={16} /> Download CSV template
        </a>
        <Field
          label="Upload your listings CSV"
          hint="Up to 25 listings per file. Enter USD prices."
        >
          <input
            type="file"
            accept=".csv,text/csv"
            onChange={parse}
            disabled={status.busy}
          />
        </Field>
        <ErrorBox text={status.error} />
        {rows.length > 0 && (
          <div className="records">
            {rows.map((row, index) => (
              <div className="record-row" key={index}>
                <strong>{row.title}</strong>
                <small className="import-platform-summary">
                  <PlatformIcon platform={row.platform} size={13} />
                  {labelPlatform(row.platform)} · {row.category}
                </small>
              </div>
            ))}
          </div>
        )}
        <Button type="submit" disabled={status.busy || !rows.length}>
          Import {rows.length || ''} drafts <ArrowRight size={16} />
        </Button>
      </form>
      {status.results && (
        <section className="panel spacing stack section-gap">
          <h2>Import results</h2>
          <div className="records">
            {status.results.map((row, index) => (
              <div className="record-row" key={index}>
                <strong>{row.title}</strong>
                {row.id ? (
                  <Link className="text-link" to={'/sell/' + row.id}>
                    {row.existing ? 'Open existing draft' : 'Complete draft'}
                  </Link>
                ) : (
                  <span>{row.error}</span>
                )}
              </div>
            ))}
          </div>
        </section>
      )}
    </>
  )
}
