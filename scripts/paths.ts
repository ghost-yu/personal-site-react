import { base, origin, storageKey } from '../lib/site'

// Rewrite only root-relative references. Leave anchors and external CDNs intact.
export function localize(source:string, section='') {
  const refs = /(\b(?:href|action|src|srcset|poster|content)=["']?|\burl\(["']?|(?:[,]\s*)(?=\/academic\/assets\/))\/(?!\/)/gi
  return source
    .replace(refs, (_, attr) => attr + base)
    .replace(/((?:location\.href\s*=\s*|fetch\(|from\s*)["']|["'](?=\/life\/journal\/vendor\/))\/(?!\/)/g, (_, before)=>before+base)
    .replace(/(\bcontent=["']\s*\d+\s*;\s*url=)\/(?!\/)/gi,(_,attr)=>attr+base)
    .replace(/(location\.href\s*=\s*["'])https:\/\/ghost-yu\.github\.io\//g,(_,attr)=>attr+base)
    .replaceAll('https://ghost-yu.github.io/', origin+base)
    .replaceAll('    addBackToTop();', "    if (typeof addBackToTop === 'function') addBackToTop();")
    .replace(/(localStorage\.(?:get|set|remove)Item\(\s*["'])(theme|journal-display)(["'])/g,
      (_,before,key,after)=>before+storageKey(base!=='/' && key==='theme' && section ? section+'/'+key : key)+after)
    .replace(/(class="link">)\/share\//g, '$1'+base+'share/')
    .replaceAll('StackColorScheme',storageKey('StackColorScheme'))
    .replaceAll('&quot;journal-', '&quot;' + storageKey('journal-'))
}
