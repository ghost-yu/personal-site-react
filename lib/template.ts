import { load } from 'cheerio'

// Preserve whitespace, import maps, inline scripts and the order of blocking styles.
// Text from the CMS is escaped before it is placed in a reviewed theme template.
export function splitTemplate(source:string) {
  const $=load(source)
  const head = $('head').children().toArray().map(el=>({
    tag:el.name,
    attrs:{...el.attribs},
    content:el.name==='title' ? $(el).text() : $(el).html() ?? ''
  }))
  const body = source.match(/<body\b[^>]*>([\s\S]*?)<\/body\s*>/i)?.[1] ?? $('body').html() ?? ''
  return {htmlAttrs:{...$('html')[0].attribs},bodyAttrs:{...$('body')[0].attribs},head,body}
}
export type Template = ReturnType<typeof splitTemplate>
