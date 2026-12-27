// Serve only the files of the last verified export, under its deployment path.
import { createServer } from 'node:http'
import { createReadStream, globSync, lstatSync, readFileSync } from 'node:fs'
import { extname } from 'node:path'

const {base}=JSON.parse(readFileSync('.generated/deployment.json','utf8'))
const files=new Set(globSync('**/*',{cwd:'out'}).filter(f=>lstatSync('out/'+f).isFile()).map(f=>f.replaceAll('\\','/')))
const mime:Record<string,string>={
  html:'text/html; charset=utf-8',js:'text/javascript',mjs:'text/javascript',css:'text/css',
  json:'application/json',xml:'application/xml',webmanifest:'application/manifest+json',pdf:'application/pdf',
  png:'image/png',ico:'image/x-icon',gif:'image/gif',jpg:'image/jpeg',jpeg:'image/jpeg',avif:'image/avif',
  webp:'image/webp',svg:'image/svg+xml',woff:'font/woff',woff2:'font/woff2',ttf:'font/ttf',otf:'font/otf',
  mp4:'video/mp4',mp3:'audio/mpeg',ogg:'audio/ogg',wav:'audio/wav',txt:'text/plain; charset=utf-8'
}
const port=Number(process.env.PORT||3000)
createServer((req,res)=>{
  const address=new URL('http://localhost'+req.url)
  let path:string
  try {path=decodeURIComponent(address.pathname)} catch {res.writeHead(400).end();return}
  const relative=path.slice(base.length)
  if (path===base.slice(0,-1)||path.startsWith(base)&&!path.endsWith('/')&&files.has(relative+'/index.html')) {
    res.writeHead(301,{Location:address.pathname+'/'+address.search});res.end();return
  }
  const file=relative+(path.endsWith('/')?'index.html':'')
  if (!path.startsWith(base)||!files.has(file)) {res.writeHead(404).end('404');return}
  const size=lstatSync('out/'+file).size
  const range=req.headers.range?.match(/^bytes=(\d+)-(\d*)$/)
  const start=range?Number(range[1]):0,end=range?.[2]?Math.min(size-1,Number(range[2])):size-1
  if(range&&start>end){res.writeHead(416,{'Content-Range':'bytes */'+size}).end();return}
  if(range) res.setHeader('Content-Range',`bytes ${start}-${end}/${size}`)
  res.writeHead(range?206:200,{
    'Accept-Ranges':'bytes','Content-Length':end-start+1,
    'Content-Type':mime[extname(file).slice(1).toLowerCase()]||'application/octet-stream'
  })
  if(req.method==='HEAD'||!size){res.end();return}
  const stream=createReadStream('out/'+file,{start,end})
  res.on('close',()=>stream.destroy())
  stream.pipe(res)
}).listen(port,'127.0.0.1',()=>console.log(`http://127.0.0.1:${port}${base}`))
