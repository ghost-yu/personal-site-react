// Adapted from the Digital Garden note, filetree and references templates.
import React from 'react'
import { renderToStaticMarkup as render } from 'react-dom/server'
import { load } from 'cheerio'
import sharp from 'sharp'
import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { url } from '../../lib/site'
import { check, collection, escape, link, markdown, media, read, save, settings, sitemap, stamp, text, write } from '../../scripts/data'

const indexTitle = '散步日记'
const folder = '/life/journal/'
const sampleSlugs = ['platform','window','lanterns']
const entryPath = (slug:string)=>'/life/'+slug+'/'
const titles = ['站台上的两声“哎”','请把灯再开一下','风扇摇到左边的时候']
const invalid = /[{}<\x00-\x08\x0b\x0c\x0e-\x1f]|\[\[|\]\]|%%|^[ \t]*(?:`{3}|~{3})/m

function entry({fields,slug,body}:ReturnType<typeof collection>[number]) {
  function field(key:string) {
    const v = fields[key] || ''
    check(typeof v==='string' && !invalid.test(v) && !/[\r\n\[\]|>\\`]/.test(v), '请检查日记 '+key)
    return v.trim()
  }
  const title=text(field('title'),slug)
  const tag=field('tag')
  const date=stamp(fields.date)
  const year=date.slice(0,4), day=date.slice(5,10).replace('-','.')
  const short=field('short_title') || title
  const alt=field('alt') || title
  const image=field('image') ? media(field('image')) : ''
  check(!tag || /^[\p{L}\p{N}_-]+$/u.test(tag),slug+' 标签应为单个词')
  check(!invalid.test(body),'日记正文不支持嵌入和模板 '+slug)
  const raw=load(markdown.render(body),null,false)
  check(!raw('code,pre').length && raw('p').length,slug+' 日记需要段落且不能含代码块')
  const paragraphs=raw('p,li').filter((_,e)=>!raw(e).find('p').length).map((_,e)=>raw(e).text().trim()).get().filter(Boolean)
  const pictures=new Set<string>()
  check(fields.fictional===undefined||typeof fields.fictional==='boolean','fictional 必须为布尔值')
  const first=raw.root().children('p').first()
  check(first.length,'日记至少需要一段普通正文')
  first.prepend(escape(field('lead')))
  if(image) first.after(' <p><img src="'+escape(image)+'" alt="'+escape(alt)+'"></p>')
  raw('img').each((_,el)=>{ pictures.add(media(el.attribs.src)) })
  raw('a').each((_,el)=>{
    const href=link(el.attribs.href)
    const external = href.startsWith('https://')
    if (external) raw(el).attr('target','_blank')
    raw(el).addClass(external?'external-link':'internal-link')
  })
  raw('h1,h2,h3,h4,h5,h6').each((i,el)=>{
    check(!raw(el).children().length,'小标题仅支持纯文字')
    const title=raw(el).text()
    raw(el).replaceWith('<h2>'+(!/[a-z0-9]/i.test(title) ? String(i+1).padStart(2,'0')+' · ' : '')+escape(title)+'</h2>')
  })
  function credit(key:string) {
    const label=field(key), href=field(key+'_url')
    if (href) check(label && link(href).startsWith('https://'),'请检查图片来源和许可')
    return (key==='credit'&&label?'配图 ':'')+(href?render(<a href={href} target="_blank" className="external-link">{label}</a>):escape(label))
  }
  return {slug,title,date,year,day,tag,short,image,alt,pictures,paragraphs,body:raw.html(),
    fictional:fields.fictional===true,description:field('description')||title,
    credit:credit('credit'),license:credit('license'),path:entryPath(slug),
    full:title+(field('subtitle')?' · '+field('subtitle'):''),linkTitle:field('link_title')||title}
}
type Entry=ReturnType<typeof entry>
type Note=Pick<Entry,'year'|'path'|'full'|'date'|'description'>
type Heading={id:string,label:string}

function desktop(entries:Entry[],name:string) {
  const cfg=settings('life')
  const notes=Object.fromEntries(sampleSlugs.map((slot,i)=>{
    const e=entries.find(n=>n.slug===cfg[slot]) || entries[i%entries.length]
    return [slot,{title:e.title,short:[...(e.tag||e.short)].slice(0,4).join(''),alt:e.alt,
      photo:url(e.image||'/life/laptop.gif'),date:e.date.slice(0,10).replaceAll('-','.'),
      link:url(e.path),paragraphs:e.paragraphs}]
  }))
  save('desktop',{name,notes,latest:{date:entries[0].date.slice(0,10),link:url(entries[0].path)}})
  sitemap('life',[['/life/',entries[0].date],[folder,entries[0].date],...entries.map(e=>[e.path,e.date] as [string,string])])
}

// Preserve the existing derivative URLs and the original 480px / 1920px media queries.
async function photo(path:string) {
  const file=readFileSync(path.startsWith('/img/')?'assets'+path:path.slice(1))
  const opts={sharpAvifOptions:{},sharpJpegOptions:{},sharpOptions:{},sharpPngOptions:{},sharpWebpOptions:{}}
  const hash=createHash('sha256').update(file).update(JSON.stringify(opts)).digest('base64url').slice(0,10)
  const size=await sharp(file).metadata()
  const sources:string[]=[]
  for(const width of [...new Set([500,700].map(w=>Math.min(w,size.width)))]) {
    for(const format of ['webp','jpeg'] as const) {
      const path='/img/optimized/'+hash+'-'+width+'.'+format
      const data=await sharp(file).rotate().resize({width,withoutEnlargement:true})[format]().toBuffer()
      write('.generated/public'+path,data)
      sources.push(`<source media="(max-width:${width<=500?480:1920}px)" srcset="${path}"${format==='webp'?' type="image/webp"':''}>`)
    }
  }
  return sources.join(' ')
}

const wiki=(e:Note,label:string)=>render(<a className="internal-link" target="" data-note-icon="undefined" href={e.path}>{label}</a>)
function opening(tags:string[],previous:string) {
  const group=[indexTitle,...tags].map(t=>render(<a className="tag" data-content={'#'+t}>#{t}</a>)).join(' ')
  return '<p>'+group+'<br> '+previous+'</p>'
}
function footer(hub:Note,index=false) {
  const a=(href:string,label:string)=>render(<a href={href} className="internal-link">{label}</a>)
  return '<p>'+[a('/','主页'),a('/academic/','学术简历'),a('/life/','生活'),a('/work/','工作'),a('/share/','分享'),
    index?a(folder,'日记本'):wiki(hub,'日记本')].join(' · ')+'</p>'
}
function Contents({headings:[first,...rest]}:{headings:Heading[]}) {
  return <ol> <li><a href={'#'+first.id}>{first.label}</a> {rest.length>0&&<ol> {rest.map(h=>
    <React.Fragment key={h.id}><li><a href={'#'+h.id}>{h.label}</a> </li>{' '}</React.Fragment>)} </ol>} </li> </ol>
}

function documentFor(layout:string,brand:string,note:Note,order:Note[],links:Note[],content:string[],pictures:Map<string,string>) {
  const $=load(layout)
  $('title,.paper-tab').text(note.full)
  $('.toc-title').text(' '+note.full+' ')
  $('.filetree-sidebar h1,.navbar h1').text(brand)
  $('meta[name=description]').attr('content',note.description)
  $('.human-date').attr('data-date',note.date)
  const model=$('.inner-folder')
  for(const year of new Set(order.map(e=>e.year))) {
    const group=model.clone().attr('x-data','{isOpen: $persist(true).as("journal-'+year+'")}')
    group.find('.foldername').text(year)
    for(const e of order.filter(n=>n.year===year)){
      const anchor=render(<a data-note-icon="" style={{textDecoration:'none'}} className="filename" href={e.path}>{e.full} </a>)
      group.append(`<div x-show="isOpen" style="display:none" class="filelist"> <div @click.stop class="notelink${e===note?' active-note':''}"> ${anchor} </div> </div> `)
    }
    model.before(group)
  }
  model.remove()
  $('main').append(content.join(' ')+' ')
  const headings:Heading[]=[]
  $('main h1,main h2').each((_,node)=>{
    const label=$(node).text()
    const key=label.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'') || 'section'
    let id=key, index=0
    while(headings.some(h=>h.id===id)) id=key+'-'+ ++index
    headings.push({id,label})
    $(node).attr({id,tabindex:'-1'})
  })
  $('.toc-container nav').html(render(<Contents headings={headings}/>))
  for(const e of links) $('.backlink-list').append(render(<div className="backlink-card"><i data-lucide="link"/><a href={e.path} data-note-icon="" className="backlink">{e.full}</a> </div>))
  $('main img').each((_,img)=>{
    const src=media(img.attribs.src), alt=img.attribs.alt||''
    const picture=$('<picture>').attr({src,alt}).html(pictures.get(src)!)
    picture.append($('<img>').attr({class:'',src,alt,width:''}))
    $(img).replaceWith(picture)
  })
  const plain=$('main').clone()
  plain.find('header').remove()
  plain.find('br').replaceWith(' ')
  const searchable=plain.text().replace(/\s+/g,' ').trim()
  return {html:$.html(),searchable}
}

export async function journalPages(name:string) {
  const entries=collection('journal').map(entry).sort((a,b)=>b.date.localeCompare(a.date))
  check(entries.length,'请至少保留一篇日记')
  const brand=text(settings('life').brand,'日记本站名')
  desktop(entries,name)
  const pictures=new Map<string,string>()
  for(const e of entries) for(const p of e.pictures) if(!pictures.has(p)) pictures.set(p,await photo(p))
  const demo=entries.length===3&&entries.every(e=>e.fictional&&sampleSlugs.includes(e.slug)&&titles.includes(e.title))
  const [latest,second]=entries
  const hub:Note={year:latest.year,date:latest.date,path:folder,
    full:demo?'天黑以后的散步日记：站台、馒头铺和老街的红灯笼':indexTitle,
    description:demo?'天黑以后，带着相机去听街上的声音。'+name+'的三篇虚构日记。':'按时间连读散步日记。'}
  const order:Note[]=entries.slice().reverse()
  order.splice(-1,0,hub)
  const layout=read('themes/journal/layout.html')
  const pages:Record<string,string>={}
  const tags=[...new Set(entries.map(e=>e.tag).filter(Boolean))]
  if(demo)tags.push('录音')
  const all=[opening(tags.slice(0,4),second?'Previous: '+wiki(second,second.day+' '+second.linkTitle):'Read: '+wiki(latest,latest.title))]
  const licenses=new Set(entries.filter(e=>e.pictures.size).map(e=>e.license))
  const shared=licenses.size===1?[...licenses][0]:''
  const credits:string[]=[], results=[]
  const paragraph=(s:string)=>s?'<p>'+s+'</p>':''
  for(const [i,e] of entries.entries()) {
    const heading=escape(e.day+' '+e.short)
    all.push(i?'<h2>'+heading+'</h2>':'<h1>'+heading+'</h1>',e.body)
    const prev=entries[i+1], next=entries[i-1]
    const body=[opening(e.tag?[e.tag]:[],prev?'Previous: '+wiki(prev,prev.title):'Index: '+wiki(hub,indexTitle)),
      '<h1>'+heading+'</h1>',e.body]
    if(e.credit||e.license)body.push('<hr>',paragraph([e.credit,e.license].filter(Boolean).join(' · ')))
    if(next)body.push(paragraph('Next: '+wiki(next,next.title)))
    if(e.fictional)body.push(paragraph(escape(name)+'和故事均为虚构。'))
    body.push(footer(hub))
    credits.push(paragraph([wiki(e,'《'+e.title+'》'),e.credit,shared?'':e.license].filter(Boolean).join('　·　')))
    const {html,searchable}=documentFor(layout,brand,e,order,[prev,next,hub].filter(Boolean),body,pictures)
    pages[e.path]=html
    const d=new Date(e.date.slice(0,10)+'T00:00:00Z')
    const date=d.toUTCString().replace(/^(\w+), (\d+) (\w+) (\d+).*$/,'$1 $3 $2 $4 08:00:00 GMT+0800 (中国标准时间)')
    results.push({title:e.full,date,url:url(e.path),content:searchable,tags:[indexTitle,e.tag,'note'].filter(Boolean)})
  }
  const count=entries.reduce((n,e)=>n+e.pictures.size,0)
  all.push('<h2>'+(demo&&count?count+' 张照片的出处':entries.length+' 篇日记')+'</h2>',...credits)
  let notice=entries.every(e=>e.fictional)?escape(name)+'和日记里的故事均为虚构。':entries.some(e=>e.fictional)?'标注为虚构的日记是示例故事。':''
  if(shared)notice+='照片按 '+shared+' 使用。'
  all.push(paragraph(notice),footer(hub,true))
  pages[folder]=documentFor(layout,brand,hub,order,entries.slice().reverse(),all,pictures).html
  results.reverse()
  save('public/life/journal/searchIndex',results)
  const hash=createHash('sha256').update(JSON.stringify(results)).digest('hex').slice(0,16)
  for(const path in pages) pages[path]=pages[path].replace('searchIndex.json?v=INDEX_HASH','searchIndex.json?v='+hash)
  pages['/life/404/']=read('themes/journal/404.html').replaceAll('阿澄',()=>escape(name))
  return pages
}
