// Original imsyy loading view, shared with the journal's home link preview.
const app={'data-v-a5e33502':''}, loader={'data-v-258ca535':''}
export function Loading({loaded=false,title}:{loaded?:boolean,title:string}){
  return (
    <div {...loader} {...app} id="loader-wrapper" className={loaded?'loaded':undefined}>
      <div {...loader} className="loader">
        <div {...loader} className="loader-circle"/>
        <div {...loader} className="loader-text"><span {...loader} className="name">{title}</span><span {...loader} className="tip"> 加载中 </span></div>
      </div>
      <div {...loader} className="loader-section section-left"/><div {...loader} className="loader-section section-right"/>
    </div>
  )
}
