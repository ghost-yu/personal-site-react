import fs from 'node:fs'
import { load } from 'cheerio'
import { base, origin, url } from '../lib/site'
import { check, read } from './data'

const routes:string[]=JSON.parse(read('.generated/routes.json'))
const files = new Set(fs.globSync('**/*',{cwd:'out'}).filter(f=>fs.statSync('out/'+f).isFile()).map(f=>f.replaceAll('\\','/')))
const missing=new Set<string>()
let checked=0
function resolveLink(source:string,value?:string) {
  if(!value || /^(?:#|data:|mailto:|tel:|javascript:|blob:)/i.test(value))return
  const u=new URL(value, origin+url(source))
  if(u.origin!==origin)return
  checked++
  const path=decodeURIComponent(u.pathname).slice(base.length)
  if(!u.pathname.startsWith(base) || !(files.has(path)||files.has((path?path.replace(/\/?$/,'/'):'')+'index.html')))
    missing.add(source+' → '+value)
}

for(const path of routes) {
  const publicPath=path==='/life/404/'?'/life/404.html':path
  const file=publicPath.slice(1)+(publicPath.endsWith('/')?'index.html':'')
  check(files.has(file),'缺少页面 '+file)
  const html=read('out/'+file)
  const $=load(html)
  check($('title').length===1 && $('title').text().trim(), '请检查标题 '+file)
  check(!$('iframe').length, '页面不应嵌入其他站点 '+file)
  $('a,link,script,img,picture,source,video,audio,form').each((_,el)=>{
    for(const key of ['src','href','poster','action']) resolveLink(publicPath,el.attribs[key])
    for(const part of el.attribs.srcset?.split(',')||[])resolveLink(publicPath,part.trim().split(/\s+/)[0])
  })
  $('meta[http-equiv]').each((_,el)=>{
    if(el.attribs['http-equiv'].toLowerCase()!=='refresh')return
    const target=el.attribs.content.match(/\burl\s*=\s*(.*)$/i)?.[1]
    check(target,'无效页面跳转 '+file)
    resolveLink(publicPath,target)
  })
  for(const match of html.matchAll(/(?:location\.href\s*=\s*|fetch\()\s*["'](\/[^"']*)["']/g)) resolveLink(publicPath,match[1])
}
for(const file of files) {
  if(!file.endsWith('.css'))continue
  // Unused desktop-only icons in Obsidian’s original stylesheet.
  for(const match of read('out/'+file).matchAll(/url\(\s*["']?([^"')]+)["']?\s*\)/g)){
    if(file==='styles/obsidian-base.css'&&match[1].startsWith('public/images/'))continue
    resolveLink('/'+file,match[1])
  }
}
for(const file of ['share/feed.xml','academic/sitemap.xml','work/sitemap.xml','life/sitemap.xml']) {
  const $=load(read('out/'+file),{xml:true})
  $('link,loc').each((_,el)=>resolveLink('/'+file,el.attribs.href||$(el).text()))
}
const search=JSON.parse(read('out/life/journal/searchIndex.json'))
for(const item of search) resolveLink('/life/journal/',item.url)
const home=JSON.parse(read('.generated/home.json'))
for(const item of [home.featured,home.avatar,'/sample_video.mp4','/background.png','/demo/weather.json','/demo/quotes.json'])resolveLink('/',url(item))
for(const item of JSON.parse(read('themes/home/socialLinks.json'))) {
  resolveLink('/',url(item.url));resolveLink('/',url(item.icon))
}
const work=JSON.parse(read('.generated/work.json'))
const room=load(read('out/work/index.html'))
const sea=load(read('out/work/sea/index.html'))
check(room('.cassette[data-slug]').length===work.projects.length,'磁带与项目数量不一致')
const cards=sea('.shots a.shot[href]').map((_,a)=>a.attribs.href).get()
work.projects.forEach(({slug}:{slug:string},i:number)=>{
  const path='/work/projects/'+slug+'/'
  check(cards[i]===url(path)&&room('.cassette[data-slug="'+slug+'"]').length===1,'项目不同步 '+slug)
  check(read('out'+path+'index.html').includes('view=room&amp;tape='+slug),'项目缺少磁带深链 '+slug)
})
check(!missing.size,[...missing].join('\n'))
console.log(`已验证 ${routes.length} 个页面、${checked} 个站内引用、${files.size} 个文件，部署路径 ${base}`)
