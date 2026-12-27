import { check, escape } from '../../scripts/data'
import type { postsByDate } from '../share/render'

// The existing al-folio templates contain the original rows, tag markup,
// search callbacks and whitespace. Only populate their data slots.
type Post = Pick<ReturnType<typeof postsByDate>[number],
  'path' | 'title' | 'description' | 'date' | 'minutes' | 'academic'>
type Pages = Record<string, string>
type Slot = readonly [RegExp, string]
const months = 'January February March April May June July August September October November December'.split(' ')
const blog = '/academic/blog/'
const archive = blog + '2026/'
const bookmarks = ['sound-files', 'paper-tickets', 'window-reflections']

// Ninja Keys treats titles as HTML and descriptions as plain text. Both
// values must also be safe to include inside a script element.
const literal = (value: string) => JSON.stringify(value).replace(/[<>&'\u2028\u2029]/g,
  c => '\\u' + c.charCodeAt(0).toString(16).padStart(4, '0'))

function fields(post: Post, ids: Set<string>) {
  const slug = /^\/share\/([a-z0-9]+(?:-[a-z0-9]+)*)\/$/.exec(post.path)?.[1]
  check(slug, '学术博客需链接到分享文章')
  const [year, mm, day] = post.date.slice(0, 10).split('-')
  const month = months[Number(mm) - 1]
  check(month && /^\d{4}$/.test(year), '无效文章日期 ' + slug)
  let key = post.title.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '') || slug
  while (ids.has(key)) key += '-' + slug
  ids.add(key)
  return {
    slug, year, date: month + ' ' + day + ', ' + year,
    shortDate: month.slice(0, 3) + ' ' + day + ', ' + year,
    title: escape(post.title), path: post.path, minutes: String(post.minutes),
    description: escape(post.description), searchID: literal('post-' + key),
    searchTitle: literal(escape(post.title)), searchDescription: literal(post.description)
  }
}
type Entry = ReturnType<typeof fields>

// Capture all ranges before inserting text. A title can itself contain
// quotes, dollar signs, dates, or characters used by the template.
function fill(source: string, slots: Slot[]) {
  const ranges = slots.map(([pattern, value]) => {
    const span = pattern.exec(source)?.indices?.[1]
    check(span, 'al-folio 模板缺少文章字段 ' + pattern.source)
    return { start: span[0], end: span[1], value }
  }).sort((a, b) => a.start - b.start)
  let result = '', cursor = 0
  for (const { start, end, value } of ranges) {
    check(start >= cursor, '学术模板文章字段重叠')
    result += source.slice(cursor, start) + value
    cursor = end
  }
  return result + source.slice(cursor)
}

function repeat(source: string, anchor: string, first: string, stop: string,
                entries: Entry[], slots: (entry: Entry) => Slot[]) {
  const section = source.indexOf(anchor)
  const start = source.indexOf(first, section)
  const end = source.indexOf(stop, start)
  const next = source.indexOf(first, start + first.length)
  check(section >= 0 && start >= section && end > start, '学术模板缺少列表 ' + anchor)
  const model = source.slice(start, next > start && next < end ? next : end)
  return source.slice(0, start) + entries.map(e => fill(model, slots(e))).join('') + source.slice(end)
}

const yearTag = (e: Entry): Slot[] => [
  [/href="\/academic\/blog\/(\d{4})"/d, e.year], [/<\/i> (\d{4}) <\/a>/d, e.year]
]
const row = (e: Entry): Slot[] => [
  [/<th [^>]*>([^<]*)<\/th>/d, e.shortDate], [/href="([^"]*)"/d, e.path],
  [/<a [^>]*>([^<]*)<\/a>/d, e.title]
]
const listing = (e: Entry): Slot[] => [
  [/href="([^"]*)"/d, e.path], [/<a [^>]*>([^<]*)<\/a>/d, e.title],
  [/<p>([^<]*)<\/p>/d, e.description], [/(\d+) min read/d, e.minutes],
  [/·\s+([^<]+) <\/p>/d, e.date], ...yearTag(e)
]
const search = (e: Entry): Slot[] => [
  [/id: ("[^"]*")/d, e.searchID], [/title: ("[^"]*")/d, e.searchTitle],
  [/description: ("[^"]*")/d, e.searchDescription],
  [/window\.location\.href = ("[^"]*")/d, literal(e.path)]
]

function summary(source: string, entry?: Entry) {
  const title = entry?.title ?? '转到分享分区'
  const description = entry?.description ?? '正在打开原文。'
  if (!entry) {
    source = source.replace(/<p class="post-meta">.*?(?=<\/header>)/s, '')
      .replace('http-equiv="refresh" content="3;', 'http-equiv="refresh" content="0;')
  }
  const meta: Slot[] = entry ? [[/Created on ([^<]*) <\/p>/d, entry.date], ...yearTag(entry)] : []
  return fill(source, [
    [/<title> ([^<]*?) \| /d, title], [/<meta name="description" content="([^"]*)"/d, description],
    [/<h1 class="post-title">([^<]*)<\/h1>/d, title],
    [/<div id="markdown-content"> <p>([^<]*)<\/p>/d, description], ...meta
  ])
}

// Share supplies the canonical newest-first list, already in UTC+8.
export function academicPosts(templates: Pages, posts: Post[], sitemap: string) {
  const ids = new Set<string>()
  const entries = posts.filter(p => p.academic).map(p => fields(p, ids))
  const years = [...new Set(entries.map(p => p.year))]
  const pages = { ...templates }
  const home = templates['/academic/']
  pages['/academic/'] = entries.length
    ? repeat(home, '>latest posts</a>', '<tr>', '</table>', entries.slice(0, 3), row)
    : home.replace(/<h2> <a href="\/academic\/blog\/"[^>]*>latest posts<\/a>.*?(?=<h2>)/s, '')
  pages[blog] = repeat(templates[blog], '<ul class="post-list">', '<li>', '</ul>', entries, listing)
  if (!entries.length) pages[blog] = pages[blog].replace('的散步笔记</h2>', '的散步笔记 · 暂无文章</h2>')

  for (const year of new Set([...years, '2026'])) {
    const dated = entries.filter(e => e.year === year)
    let page = fill(templates[archive], [
      [/<title> (2026) \| /d, year], [/rel="canonical" href="\/academic\/blog\/(2026)\/"/d, year],
      [/<\/i> (2026)<\/h1>/d, year]
    ])
    if (!dated.length) page = page.replace('an archive of posts from this year', '这一年暂无文章。')
    pages[blog + year + '/'] = repeat(page, '<article class="archive">', '<tr>', '</table>', dated, row)
  }
  for (const slug of bookmarks) {
    const path = archive + slug + '/'
    pages[path] = summary(templates[path], entries.find(e => e.slug === slug))
  }
  for (const path of Object.keys(pages)) {
    pages[path] = repeat(pages[path], 'ninja.data = [', '{id: "post-', '{id: "news-', entries, search)
  }
  const index = /<url> <loc>[^<]+\/academic\/blog\/2026\/<\/loc> <\/url> /
  check(index.test(sitemap), '学术站点地图缺少年份归档')
  return { pages, sitemap: sitemap.replace(index, item =>
    years.map(y => item.replace('/2026/', '/' + y + '/')).join('')) }
}
