import fs from 'node:fs'
import path from 'node:path'
import { parse } from 'yaml'
import MarkdownIt from 'markdown-it'
import { load } from 'cheerio'
import { origin, url } from '../lib/site'

export function check(value: unknown, message: string): asserts value {
  if (!value) throw Error(message)
}

export function read(file: string) {
  check(!fs.lstatSync(file).isSymbolicLink(), '不能通过符号链接读取 ' + file)
  return fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, '').replace(/\r\n/g, '\n')
}

export function write(target: string, value: string | Buffer) {
  fs.mkdirSync(path.dirname(target), {recursive: true})
  fs.writeFileSync(target, value)
}

export function save(file: string, data: unknown) {
  write('.generated/' + file + '.json', JSON.stringify(data, null, 2) + '\n')
}

export const settings = (id: string) => JSON.parse(read('content/' + id + '.json'))
export const escape = (s: string) => s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;')
export function text(s: unknown, label: string, length = 12000): string {
  check(typeof s === 'string' && s.trim().length > 0 && [...s.trim()].length <= length && !/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/.test(s), '请检查 ' + label)
  return s.trim()
}

// Slugs double as file names, including on Windows.
const reserved = {
  work: /^(?:index|con|prn|aux|nul|(?:com|lpt)[1-9])$/,
  journal: /^(?:index|con|prn|aux|nul|(?:com|lpt)[1-9]|constructor|404|assets|licenses|journal|static|vendor|scss|ts|fontsource)$/,
  share: /^(?:index|con|prn|aux|nul|(?:com|lpt)[0-9]|assets|licenses|search|feed)$/
}
export function collection(area: 'work'|'journal'|'share') {
  const dir = 'content/' + area
  check(!fs.lstatSync(dir).isSymbolicLink(),dir)
  const used = new Set()
  return fs.readdirSync(dir).filter(f => f.endsWith('.md')).sort().map(file => {
    const raw = read(dir + '/' + file)
    const parts = /^---[ \t]*\n([\s\S]*?)\n---[ \t]*\n([\s\S]*)$/.exec(raw)
    check(parts, '缺少 YAML 文档头 ' + file)
    const fields = parse(parts[1], { maxAliasCount: 0 })
    const slug = text(area === 'share' ? file.slice(0,-3) : fields.slug ?? file.slice(0,-3), file, 80)
    check(/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) && !reserved[area].test(slug) && !used.has(slug), '重复或无效的网址短名 ' + slug)
    used.add(slug)
    return {fields, slug, body:text(parts[2],file,2_000_000)}
  })
}

export function stamp(value: unknown) {
  let input = text(value, '时间')
  if (/^\d{4}-\d\d-\d\d$/.test(input)) input += 'T00:00:00'
  if (!/(?:Z|[+-]\d\d:?\d\d)$/i.test(input)) input += '+08:00'
  const t = new Date(input)
  check(Number.isFinite(+t), '无效日期 '+input)
  return new Date(+t + 28800000).toISOString().slice(0,19) + '+08:00'
}

export function media(value: unknown, uploadsOnly = false) {
  const name = decodeURIComponent(text(value,'媒体路径',512))
  check(/^\/(?:img|uploads)\/(?:[\p{L}\p{N}_-][\p{L}\p{N}_. ()-]*\/)*[\p{L}\p{N}_-][\p{L}\p{N}_. ()-]*\.(?:jpe?g|gif|png|avif|webp)$/iu.test(name)
    && (!uploadsOnly || name.startsWith('/uploads/')), '仅支持本地媒体库图片 ' + name)
  const disk = name.startsWith('/img/') ? 'assets'+name : name.slice(1)
  check(fs.existsSync(disk) && fs.statSync(disk).isFile() && fs.realpathSync(disk) === path.resolve(disk), '无效图片 ' + name)
  return name
}
export function link(value: string) {
  const decoded = decodeURIComponent(value)
  check(!/[\\\x00-\x1F\x7F<>"]/.test(decoded) && !decoded.startsWith('//') &&
    !decoded.split(/[?#]/)[0].split('/').some(part => part === '.' || part === '..') &&
    (/^[/#]/.test(value) || /^https?:\/\/[^/]/i.test(value)), '无效链接 ' + value)
  return value
}
export const markdown = new MarkdownIt('commonmark', {html:false})
const projectMD = new MarkdownIt('commonmark', {html:false}).enable('table')

export function article(body: string) {
  const $ = load(projectMD.render(text(body,'项目正文',2_000_000)),null,false)
  $('a[href]').each((_,a) => { a.attribs.href = url(link(a.attribs.href)) })
  $('img[src]').each((_,img) => { img.attribs.src = url(media(img.attribs.src,true)) })
  const ids = new Set<string>()
  $('h2,h3').each((_,h) => {
    const id = $(h).text().toLowerCase().replace(/[^\p{L}\p{N}_-]/gu,'')
    if (id && !ids.has(id)) { ids.add(id); h.attribs.id = id }
  })
  return $.html()
}
export function workData(name: string) {
  const cfg = settings('work')
  const field = (v: unknown) => text(v,'工作页',640).replace(/[\r\n]+/g,' ').replaceAll('{{name}}',()=>name)
  const projects = collection('work').map(({slug,fields:f,body}) => {
    const title = text(f.title,slug,96)
    const date = text(f.date,slug,7)
    const role = text(f.role,slug,96)
    const status = f.status || 'done'
    check(/^\d{4}-(?:0[1-9]|1[0-2])$/.test(date) && ['done','in-progress'].includes(status),slug)
    const photo = (g: typeof f) => ({image:url(media(g.image,true)),alt:text(g.alt || title,slug,240)})
    const tags = f.tags?.length ? f.tags : [role]
    check(Array.isArray(tags),slug)
    return {slug,title,shortTitle:text(f.short_title || [...title].slice(0,6).join(''),slug,6),date,role,
      tags:[...new Set(tags.map(t=>text(t,slug,96)))],status,...photo(f),gallery:(f.gallery || []).map(photo),
      summary:text(f.summary,slug,480).replace(/[\r\n]+/g,' '),html:article(body)}
  }).sort((a,b)=>b.date.localeCompare(a.date))
  check(projects.length,'工作区至少需要一个项目')
  return {name,headline:field(cfg.headline),intro:field(cfg.intro),description:field(cfg.description),projects,
    methods:{title:field(cfg.methods.title),intro:field(cfg.methods.intro),html:article(cfg.methods.body)}}
}
export function sitemap(area:string, routes:[string,string?][]) {
  const rows = routes.map(([p,d])=>`<url><loc>${escape(origin+url(p))}</loc>${d?'<lastmod>'+escape(d)+'</lastmod>':''}</url>`)
  write(`.generated/public/${area}/sitemap.xml`,'<?xml version="1.0" encoding="utf-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+rows.join('')+'</urlset>')
}
