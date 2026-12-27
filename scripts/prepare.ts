import fs from 'node:fs'
import path from 'node:path'
import { base, url } from '../lib/site'
import { check, escape, media, read, save, settings, sitemap, text, workData, write } from './data'
import { localize } from './paths'
import { academicPages } from '../themes/academic/render'
import { academicPosts } from '../themes/academic/posts'
import { postsByDate, sharePages } from '../themes/share/render'
import { journalPages } from '../themes/journal/render'
import { prepareRoom } from '../themes/room/prepare'

const originals:Record<string,string> = {
  'night-bus':'夜班车声音地图','street-corner':'街角录音档案','old-station':'旧站口述史','river-steps':'河岸的十二级台阶'
}

function stage() {
  for (const folder of ['uploads','assets']) {
    for (const file of fs.globSync('**/*',{cwd:folder}).sort()) {
      const source = folder+'/'+file
      const stat = fs.lstatSync(source)
      check(!stat.isSymbolicLink(), source)
      if (!stat.isFile()) continue
      if (folder==='uploads' && !/\.(?:jpe?g|gif|png|avif|webp)$/i.test(file)) continue
      const target = '.generated/public/'+(folder==='uploads'?'uploads/':'')+file
      const rewrite = (/\.(css|xml|webmanifest)$/i.test(file) || file.endsWith('robots.txt')) ||
        /(?:theme|reading|app\.min|main\.[a-f0-9]+)\.js$/i.test(file)
      if(rewrite) {
        let s = localize(read(source), file.split(/[\\/]/)[0])
        // Some of Obsidian's desktop-only fonts aren't in the theme distribution.
        // Use the same fallback without a failed font request in hover previews.
        if(file.replaceAll('\\','/')==='styles/obsidian-base.css') {
          s=s.replace(/@font-face\s*\{[^}]+\}/g,face=>{
            const url=face.match(/url\((public\/fonts\/[^)]+)\)/)?.[1]
            return url && !fs.existsSync(path.join(path.dirname(source),url)) ? '' : face
          })
        }
        write(target,file.endsWith('.webmanifest') ? s.replaceAll('"/icon-', '"'+base+'icon-') : s)
      } else write(target,fs.readFileSync(source))
    }
  }
  write('.generated/public/.nojekyll','')
}

function homepage(name:string, routes:Set<string>) {
  const editor = settings('home')
  const field = (src:Record<string,unknown>,k:string)=>text(src[k],k).replaceAll('{{name}}',()=>name)
  const data = Object.fromEntries(['brand','heading','intro','more_heading','more_intro','featured','featured_label']
    .map(k => [k,field(editor,k)]))
  check(/^[A-Za-z0-9-]{1,12}\.[A-Za-z0-9-]{1,8}$/.test(data.brand),'请填写两段式英文签名')
  check(/^\/(?:academic|work|share|life)\/(?:[A-Za-z0-9-]+\/)*$/.test(data.featured),'首页快捷链接只支持站内页面')
  if (!routes.has(data.featured)) data.featured='/share/'
  const avatar=editor.avatar && editor.avatar !== '/images/icon/logo.png' ? media(editor.avatar,true) : '/images/icon/logo.png'
  const quotes=editor.quotes.map((q:Record<string,string>)=>({hitokoto:field(q,'hitokoto'),from:field(q,'from')}))
  check(quotes.length,'请保留至少一条短句')
  save('public/demo/quotes',quotes)
  save('home',{...data,avatar,name,title:name+'的主页 · 虚构示例'})
}

async function build() {
  fs.rmSync('.generated',{recursive:true,force:true})
  stage()
  const academic=settings('academic')
  const name=text(academic.name,'昵称')
  const work=workData(name)
  save('work',work)
  const titles=Object.fromEntries(work.projects.filter(p=>Object.hasOwn(originals,p.slug)).map(p=>[originals[p.slug],p.title]))
  const posts = postsByDate(name)
  const blog = academicPosts(academicPages(academic,titles),posts,read('assets/academic/sitemap.xml'))
  write('.generated/public/academic/sitemap.xml',localize(blog.sitemap,'academic'))
  const pages = {...blog.pages,...sharePages(name,posts),...await journalPages(name)}
  const projects = work.projects.map(p=>'/work/projects/'+p.slug+'/')
  const workPaths=['/work/','/work/sea/','/work/projects/',...projects]
  sitemap('work',workPaths.map(p=>[p]))
  const portrait=academic.portrait.startsWith('/uploads/')?url(media(academic.portrait,true)):work.projects[0].image
  await prepareRoom(work,portrait,base)
  const routes=new Set(['/', '/life/',...workPaths,...Object.keys(pages)])
  const fallback=(path:string, target:string) => {
    if (routes.has(path)) return
    pages[path]='<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><title>返回目录</title><meta http-equiv="refresh" content="0;url='+escape(target)+'"></head><body><a href="'+target+'">返回目录</a></body></html>'
  }
  for(const slug of Object.keys(originals)) fallback('/work/projects/'+slug+'/','/work/sea/')
  for(const slug of ['platform','window','lanterns']) fallback('/life/'+slug+'/','/life/journal/')
  for(const slug of ['night-route','paper-tickets','sound-files','window-reflections']) fallback('/share/'+slug+'/','/share/')
  homepage(name,routes)
  // The two interactive landing views need a static snippet when a journal
  // reader hovers over their links. Reuse their React trees without navigation.
  const {renderToStaticMarkup}=await import('react-dom/server')
  const {createElement}=await import('react')
  const {Kernal}=await import('../themes/desktop/Desktop')
  const {Loading}=await import('../themes/home/Loading')
  save('public/life/journal/previews',{
    [url('/')]:renderToStaticMarkup(createElement(Loading,{title:name+'的主页 · 虚构示例'})),
    [url('/life/')]:renderToStaticMarkup(createElement(Kernal)).replace(/<link [^>]*>/g,'')
  })
  for(const [path,raw] of Object.entries(pages)){
    write('.generated/templates'+path+'index.html',localize(raw,path.split('/')[1]))
    routes.add(path)
  }
  save('deployment',{base})
  save('templates',Object.keys(pages))
  save('routes',[...routes])
  console.log('页面清单',routes.size,base)
}
build().catch(err=>{console.error(err);process.exitCode=1})
