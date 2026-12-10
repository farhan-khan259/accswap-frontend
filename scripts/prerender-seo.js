import { readFile, mkdir, writeFile } from 'node:fs/promises'
import { pageMetadata, siteOrigin } from '../src/seo.js'

const root = new URL('../dist/', import.meta.url)
const html = await readFile(new URL('index.html', root), 'utf8')
const sitemap = await readFile(new URL('../public/sitemap.xml', import.meta.url), 'utf8')
const paths = [...new Set([...Object.keys(pageMetadata), ...[...sitemap.matchAll(/<loc>https:\/\/accswap\.com([^<]*)<\/loc>/g)].map((match) => match[1] || '/')])]
const escape = (value) => value.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
await mkdir(new URL('seo/', root), { recursive: true })
for (const path of paths.filter((value) => value !== '/')) {
  const label = path.slice(1).split('/').join(' ').split('-').map((word) => word[0]?.toUpperCase() + word.slice(1)).join(' ')
  const { title, description } = pageMetadata[path] || { title: `${label} | AccSwap`, description: `Explore ${label.toLowerCase()} on AccSwap, the creator account marketplace.` }
  const canonical = siteOrigin + path
  const output = html
    .replace(/<title>[^<]*<\/title>/, `<title>${escape(title)}</title>`)
    .replace(/(<meta\s+name="description"\s+content=")[^"]*("\s*\/?>)/, `$1${escape(description)}$2`)
    .replace(/(<meta property="og:title" content=")[^"]*("\s*\/?>)/, `$1${escape(title)}$2`)
    .replace(/(<meta property="og:description" content=")[^"]*("\s*\/?>)/, `$1${escape(description)}$2`)
    .replace(/(<meta property="og:url" content=")[^"]*("\s*\/?>)/, `$1${canonical}$2`)
    .replace(/(<link rel="canonical" href=")[^"]*("\s*\/?>)/, `$1${canonical}$2`)
    .replace(/(<meta name="robots" content=")[^"]*("\s*\/?>)/, `$1${path === '/auth' ? 'noindex, nofollow' : 'index, follow'}$2`)
  await writeFile(new URL(`seo/${path.slice(1).replaceAll('/', '--')}.html`, root), output)
}
