import fs from 'node:fs'
import { write } from './data'

// These are generated images, feeds and rebased public assets only. Every
// HTML document, including the old Stack error page, comes from Next export.
for(const file of fs.globSync('**/*',{cwd:'.generated/public'})) {
  const source='.generated/public/'+file
  if(!fs.statSync(source).isFile())continue
  if(file.endsWith('.html')) throw Error('静态资源不能覆盖路由 '+file)
  write('out/'+file,fs.readFileSync(source))
}
write('out/.nojekyll','')
fs.renameSync('out/life/404/index.html','out/life/404.html')
fs.rmdirSync('out/life/404')
