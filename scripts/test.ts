import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import vm from 'node:vm'
import path from 'node:path'
import { load } from 'cheerio'
import { base, origin, storageKey, url } from '../lib/site'
import { article, collection, link, media, read, stamp, workData, write } from './data'
import { localize } from './paths'
import { academicPages } from '../themes/academic/render'
import { academicPosts } from '../themes/academic/posts'
import { postsByDate, sharePages } from '../themes/share/render'
import { journalPages } from '../themes/journal/render'
import { prepareRoom } from '../themes/room/prepare'

test('部署前缀覆盖响应式图片、目录、旧文章跳转和搜索',()=>{
  const s=localize('<source srcset="/academic/assets/1.webp 480w,/academic/assets/2.webp 800w,"><meta http-equiv="refresh" content="3; url=/share/story/">')
  assert.ok(s.includes(url('/academic/assets/1.webp')+' 480w,'+url('/academic/assets/2.webp')))
  assert.ok(s.includes('url='+url('/share/story/')))
  assert.equal(localize('window.location.href = "https://ghost-yu.github.io/";'),'window.location.href = "'+base+'";')
  assert.equal(localize('fetch("/life/journal/searchIndex.json")'),'fetch("'+url('/life/journal/searchIndex.json')+'")')
  assert.equal(url('#heading'),'#heading')
  assert.equal(url('https://example.org/'),'https://example.org/')
  assert.equal(storageKey('data'),base==='/'?'data':base+'data')
})

test('日记链接预览在加载时注册入口',()=>{
  let handler
  vm.runInNewContext(read('assets/life/journal/preview.js'), {
    URL,
    document:{getElementById:()=>({}),currentScript:{src:origin+url('/life/journal/preview.js')}},
    window:{addEventListener:(event:string,callback:unknown)=>{if(event==='load')handler=callback}}
  })
  assert.equal(typeof handler,'function')
})

test('Markdown 作为数据处理并保留中文锚点',()=>{
  const html=article('## 雨声？\n\n[回首页](/)\n\n<script>alert(1)</script>\n\n| 时间 |\n|---|\n| 下午 |')
  const $=load(html)
  assert.equal($('h2').attr('id'),'雨声')
  assert.equal($('script').length,0)
  assert.equal($('a').attr('href'),base)
  assert.equal($('td').text(),'下午')
  for(const value of ['//example.org/','/%2e%2e/file','javascript:alert(0)','/a\\b'])assert.throws(()=>link(value))
  for(const value of ['/uploads/../file.png','/uploads/.secret.png','https://example.org/a.png'])assert.throws(()=>media(value))
  assert.equal(stamp('2026-12-31T17:30:00Z'),'2027-01-01T01:30:00+08:00')
})

test('虚构 CMS 编辑同步到相册、便笺、日记、项目、搜索与 Atom',async()=>{
  const cwd=process.cwd()
  const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'site-cms-'))
  try{
    for(const file of ['themes/share/*.html','themes/journal/*.html','themes/academic/**/index.html','content/*.json','assets/academic/sitemap.xml']) {
      for (const source of fs.globSync(file))write(path.join(tmp,source),read(source))
    }
    const jpg=fs.readFileSync('assets/img/platform-night.jpg')
    process.chdir(tmp)
    write('uploads/示例图片.jpg',jpg)
    const source='/uploads/示例图片.jpg'
    const name='示例 & 旅行者'
    const profile={...JSON.parse(read('content/academic.json')),name,portrait:source}
    write('content/work/journey.md',`---
title: 旅行项目
date: '2026-02'
role: 记录
image: ${source}
summary: 虚构项目
---
## 沿途

[记事](/life/notes/)
`)
    const work=workData(name)
    assert.equal(work.projects[0].image,url(source))
    await prepareRoom(work,url(source),base)
    const room=JSON.parse(read('.generated/room.json'))
    assert.equal(room.tapes[0].title,'旅行项目')
    assert.ok(room.tapes[0].gallery[0].urls)
    const academic=academicPages(profile,{'夜班车声音地图':'旅行项目'})
    const cv=load(academic['/academic/'])
    assert.equal(cv('title').text().trim(),name)
    assert.ok(cv('img[src="'+source+'"]').length)
    write('content/journal/notes.md',`---
title: 雨天
date: '2026-05-04T12:00:00+08:00'
tag: 记录
image: ${source}
---
第一段

## 另一段

后来在车站听雨。
`)
    const pages=await journalPages(name)
    const note=load(pages['/life/notes/'])
    assert.equal(note('main picture').length,1)
    assert.equal(note('main h2').attr('id'),'01')
    assert.equal(JSON.parse(read('.generated/desktop.json')).notes.platform.link,url('/life/notes/'))
    assert.ok(JSON.parse(read('.generated/public/life/journal/searchIndex.json'))[0].content.includes('车站听雨'))
    const share=JSON.parse(read('content/share.json'))
    write('content/share.json',JSON.stringify({...share,banner:source}))
    write('content/share/test.md',`---
title: 测试文章
date: '2026-01-01'
tags: [散步]
---
## 第一站

{{name}}

## 第二站

![封面](/uploads/示例图片.jpg)
`)
    const posts=sharePages(name)
    const page=load(localize(posts['/share/test/'],'share'))
    assert.equal(page('.pArticle--toc li').length,2)
    assert.equal(page('[data-action=imageZoomIn]').length,1)
    assert.ok(page('#puma-style-inline-css').text().includes(url('/uploads/')))
    assert.ok(posts['/share/search/'].includes('测试文章'))
    assert.ok(read('.generated/public/share/feed.xml').includes(origin+url('/share/test/')))
    const sitemap=read('assets/academic/sitemap.xml')
    const blog=()=>academicPosts(academic,postsByDate(name),sitemap)
    const content=(title:string,date:string,flag:string)=>
      '---\ntitle: '+JSON.stringify(title)+'\ndate: '+JSON.stringify(date)+'\nacademic: '+flag+'\n---\n文字记录'
    const sample=(flag:string)=>write('content/share/sound-files.md',
      content('山风 & 叶子','2026-12-31T18:00:00Z',flag))
    sample('false')
    const empty=blog()
    assert.ok(!empty.pages['/academic/'].includes('latest posts'))
    assert.ok(empty.pages['/academic/blog/'].includes('暂无文章'))
    assert.ok(!empty.sitemap.includes('/academic/blog/2026/'))
    assert.ok(!empty.pages['/academic/blog/2026/sound-files/'].includes('山风'))
    assert.ok(empty.pages['/academic/blog/2026/sound-files/'].includes('0; url=/share/sound-files/'))
    sample('true')
    for(const [slug,title,date] of [
      ['wind','山风 & 叶子','2026-08-16'],
      ['rain','雨中“手记”','2026-07-10'],
      ['pond','水池 </script> 旁','2025-01-06']
    ])write('content/share/'+slug+'.md',content(title,date,'true'))
    const synced=blog()
    const landing=load(synced.pages['/academic/'])
    const list=load(synced.pages['/academic/blog/'])
    assert.deepEqual(landing('a.news-title[href^="/share/"]').map((_,e)=>e.attribs.href).get(),
      ['/share/sound-files/','/share/wind/','/share/rain/'])
    assert.equal(list('.post-list li').length,4)
    assert.equal(list('.post-list a.post-title').first().text(),'山风 & 叶子')
    assert.equal(load(synced.pages['/academic/blog/2026/'])('article.archive tr').length,2)
    assert.equal(load(synced.pages['/academic/blog/2027/'])('article.archive tr').length,1)
    assert.ok(synced.pages['/academic/blog/2026/sound-files/'].includes('January 01, 2027'))
    assert.ok(synced.sitemap.includes('/academic/blog/2025/') && synced.sitemap.includes('/academic/blog/2027/'))
    for(const raw of Object.values(synced.pages)){
      const ids=[...raw.matchAll(/\{id: "(post-[^"]+)"/g)].map(m=>m[1])
      assert.equal(ids.length,4)
      assert.equal(new Set(ids).size,4)
      assert.ok(!raw.includes('水池 </script> 旁'))
      assert.ok(localize(raw,'academic').includes('window.location.href = "'+url('/share/pond/')+'"'))
    }
    sample('false')
    const revised=blog()
    assert.ok(!revised.pages['/academic/blog/2027/'])
    const updated=load(revised.pages['/academic/'])
    assert.equal(updated('a.news-title[href="/share/sound-files/"]').length,0)
    assert.ok(!revised.pages['/academic/'].includes('window.location.href = "/share/sound-files/"'))
    // Publication citations are independent of the blog listing.
    assert.equal(updated('.bibliography a[href="/share/sound-files/"]').length,1)
    assert.ok(sharePages(name)['/share/sound-files/'])
    sample('"false"')
    assert.throws(blog,/使用开关/)
    sample('false')

    // Reserved paths in one section can be valid slugs in another.
    const post='---\ntitle: 测试\n---\n内容'
    for (const [area,slug] of [['work','journal'],['journal','search'],['share','journal']] as const) {
      write('content/'+area+'/'+slug+'.md',post)
      assert.ok(collection(area).some(p=>p.slug===slug))
    }
    write('content/share/search.md',post)
    assert.throws(()=>collection('share'),/无效的网址短名/)
  } finally {
    process.chdir(cwd)
    fs.rmSync(tmp,{recursive:true,force:true})
  }
})
