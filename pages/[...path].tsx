import Head from 'next/head'
import type { GetStaticProps } from 'next'
import { readFileSync } from 'node:fs'
import routes from '../.generated/templates.json'
import { splitTemplate, type Template } from '../lib/template'

// The native theme scripts own these DOM trees after first paint.
export const config = { runtime: 'nodejs', unstable_runtimeJS: false }
export const getStaticPaths = () => ({ paths: routes.map(p=>p.slice(0,-1)), fallback:false })
export const getStaticProps:GetStaticProps = ({params}) => {
  if (!Array.isArray(params?.path)) return {notFound:true}
  const path = '/'+params.path.join('/')+'/'
  if (!routes.includes(path)) return {notFound:true}
  const source = readFileSync('.generated/templates'+path+'index.html','utf8')
  return {props:{path, template:splitTemplate(source)}}
}

export default function ReadingPage({template}:{template:Template}) {
  const viewport=template.head.find(tag=>tag.attrs.name==='viewport')?.attrs.content
  return <>
    <Head>{viewport && <meta name="viewport" content={viewport}/>}</Head>
    <div data-theme-content="" dangerouslySetInnerHTML={{__html:template.body}} />
  </>
}
