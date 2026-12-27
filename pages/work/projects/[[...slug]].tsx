import Sea from '../../../themes/sea/Sea'
import { work } from '../../../themes/sea/lib/work'
import type { GetStaticProps } from 'next'

export function getStaticPaths() {
  return {
    paths:[{params:{slug:[]}}, ...work.projects.map(p=>({params:{slug:[p.slug]}}))],
    fallback:false,
  }
}
export const getStaticProps:GetStaticProps = ({params}) => ({
  props:{path:'/work/projects/'+(params?.slug?.length ? params.slug[0]+'/':'')},
})
export default Sea
