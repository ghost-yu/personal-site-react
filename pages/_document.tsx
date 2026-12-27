import Document, { Head, Html, Main, NextScript, type DocumentContext } from 'next/document'
import { createElement } from 'react'
import type { Template } from '../lib/template'

const names:Record<string,string> = {
  class:'className', charset:'charSet', crossorigin:'crossOrigin', referrerpolicy:'referrerPolicy',
  'http-equiv':'httpEquiv', fetchpriority:'fetchPriority', tabindex:'tabIndex'
}
function attributes(attrs:Record<string,string>) {
  return Object.fromEntries(Object.entries(attrs).map(([key,value]) => [
    names[key] || key, ['defer','async','nomodule'].includes(key) ? true : value
  ]))
}

export default class SiteDocument extends Document {
  static async getInitialProps(ctx:DocumentContext) {
    const props = await Document.getInitialProps(ctx)
    // Static reading themes rely on body > main and body > aside selectors.
    // Only remove the two React mount nodes when this route has no hydration.
    if (props.html.startsWith('<div id="__next"><div data-theme-content="">')) {
      props.html = props.html.slice('<div id="__next"><div data-theme-content="">'.length, -'</div></div>'.length)
    } else {
      props.html = props.html.replace('<div id="__next">','<div id="__next" style="display:contents">')
    }
    return props
  }
  render() {
    const {path,template} = this.props.__NEXT_DATA__.props.pageProps as {path?:string,template?:Template}
    const sea = path?.startsWith('/work/sea/') || path?.startsWith('/work/projects/')
    const html = template ? attributes(template.htmlAttrs) : sea
      ? {lang:'zh-CN','data-theme':'fox','data-themes':'fox cat lion owl bear penguin tortoise','data-mode':'light',className:'NkzXba_variable GXuRdq_variable'}
      : {lang:'zh-CN'}
    const body = template ? attributes(template.bodyAttrs) : {}
    return <Html {...html}>
      <Head>
        {template?.head.map(({tag,attrs,content},key) => {
          if (attrs.charset || attrs.name==='viewport') return null
          const props = {key,...attributes(attrs)}
          if(tag==='meta'||tag==='link'||tag==='base') return createElement(tag,props)
          if(tag==='title') return <title key={key}>{content}</title>
          return createElement(tag,{...props,dangerouslySetInnerHTML:{__html:content}})
        })}
      </Head>
      <body {...body}><Main /><NextScript /></body>
    </Html>
  }
}
