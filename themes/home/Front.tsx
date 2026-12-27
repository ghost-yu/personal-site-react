// React port of imsyy Home 4.1.4, with its published scoped CSS and SVGs.
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Mousewheel, Pagination } from 'swiper/modules'
import { Swiper, SwiperSlide } from 'swiper/react'
import dayjs from 'dayjs'
import { url } from '../../lib/site'
import profile from '../../.generated/home.json'
import defaults from './siteLinks.json'
import social from './socialLinks.json'
import { useFade } from './Panels'
import icons from './icons.json'

const app={'data-v-a5e33502':''}, left={'data-v-82ebc9a3':''}, message={'data-v-4061792a':''}
const right={'data-v-56eb7ef8':''}, links={'data-v-9599239d':''}, platform={'data-v-095a4e71':''}
const func={'data-v-b3f49930':''}, quote={'data-v-28c8de00':''}, foot={'data-v-3b899f65':''}
const [name,domain]=profile.brand.split('.')
const logo=<><span {...message} className="bg">{name}</span><span {...message} className="sm">.{domain}</span></>
const gutter={marginLeft:-10,marginRight:-10}, inset={paddingRight:10,paddingLeft:10}
const sites=defaults.map(s=>s.icon==='Fire'?{...s,name:profile.featured_label,link:profile.featured}:s)
const weekdays=['星期日','星期一','星期二','星期三','星期四','星期五','星期六']
export const hide=(hidden:boolean)=>hidden?{display:'none'}:undefined
export const svg=(id:keyof typeof icons)=>({__html:icons[id]})

function Icon({id,size}:{id:keyof typeof icons,size:number}) {
  return <span {...(size===16?message:links)} className="xicon" style={{fontSize:size}} dangerouslySetInnerHTML={svg(id)}/>
}

// The original transitions finish fading out before replacing text.
function Fade({value,theme,children}:{value:string,theme:'fade'|'el-fade-in-linear',children:(value:string,className:string)=>ReactNode}) {
  const [shown,setShown]=useState(value)
  const [stage,setStage]=useState('')
  useEffect(()=>{
    if (value===shown) {setStage('');return}
    const ms=theme==='fade'?300:200
    setStage(theme+'-leave-active '+theme+'-leave-to')
    let enter:number,done:number
    const exit=window.setTimeout(()=>{
      setShown(value)
      setStage(theme+'-enter-from '+theme+'-enter-active')
      enter=requestAnimationFrame(()=>enter=requestAnimationFrame(()=>{
        setStage(theme+'-enter-active')
        done=window.setTimeout(()=>setStage(''),ms)
      }))
    },ms)
    return ()=>{clearTimeout(exit);cancelAnimationFrame(enter);clearTimeout(done)}
  },[value,theme])
  return children(shown,stage)
}

export function Left({mobile,box,onToggle}:{mobile:boolean,box:boolean,onToggle:()=>void}) {
  const [tip,setTip]=useState('随手翻翻')
  return <div {...left} {...app} className={mobile?'left hidden':'left'}>
    <div {...message} {...left} className="message">
      <div {...message} className="logo">
        <img {...message} className="logo-img" src={url(profile.avatar)} alt="logo"/>
        <div {...message} className={'name text-hidden'+(name.length>=6?' long':'')}>{logo}</div>
      </div>
      <div {...message} className="description cards" onClick={onToggle}>
        <div {...message} className="content">
          <Icon id="quote-left" size={16}/>
          <Fade value={box?'more':'intro'} theme="fade">{(state,cls)=>
            <div {...message} className={'text '+cls}>
              <p {...message}>{state==='more'?profile.more_heading:profile.heading}</p>
              <p {...message}>{state==='more'?profile.more_intro:profile.intro}</p>
            </div>}
          </Fade>
          <Icon id="quote-right" size={16}/>
        </div>
      </div>
    </div>
    <div {...platform} {...left} className="social">
      <div {...platform} className="link">
        {social.map(item=><a {...platform} key={item.name} href={url(item.url)} target="_blank" rel="noopener"
          onMouseEnter={()=>setTip(item.tip)} onMouseLeave={()=>setTip('随手翻翻')}>
          <img {...platform} className="icon" src={url(item.icon)} alt={item.name} height="24"/>
        </a>)}
      </div>
      <span {...platform} className="tip">{tip}</span>
    </div>
  </div>
}

type Alert=(message:string)=>void
function Quotes({notify}:{notify:Alert}) {
  const empty={hitokoto:'这里应该显示一句话',from:'無名'}
  const [entry,setEntry]=useState(empty)
  const number=useRef(0),timer=useRef<number>(0)
  const getQuote=async()=>{
    try {
      const list=await fetch(url('/demo/quotes.json')).then(res=>res.json())
      setEntry(list[number.current++%list.length])
    } catch { setEntry(empty); notify('一言获取失败') }
  }
  useEffect(()=>{void getQuote();return ()=>clearTimeout(timer.current)},[])
  const update=()=>{clearTimeout(timer.current);timer.current=window.setTimeout(getQuote,500)}
  return <div {...quote} {...func} className="hitokoto cards" onClick={e=>e.stopPropagation()}>
    <div {...quote} className="open-music" style={hide(true)}>
      <span {...quote} className="i-icon i-icon-music-menu" dangerouslySetInnerHTML={svg('music-menu')}/>
      <span {...quote}>打开音乐播放器</span>
    </div>
    <Fade value={JSON.stringify(entry)} theme="el-fade-in-linear">{(state,cls)=>{
      const current=JSON.parse(state)
      return <div {...quote} className={'content '+cls} onClick={update}>
        <span {...quote} className="text">{current.hitokoto}</span>
        <span {...quote} className="from">-「&nbsp;{current.from}&nbsp;」</span>
      </div>
    }}</Fade>
  </div>
}

function Clock({notify}:{notify:Alert}) {
  const [now,setNow]=useState(()=>dayjs())
  const [weather,setWeather]=useState<{city:string,kind:string,c:number,wind:string,power:number}>()
  useEffect(()=>{
    const id=setInterval(()=>setNow(dayjs()),1000)
    fetch(url('/demo/weather.json')).then(res=>res.json()).then(({result})=>{
      const d=result.condition
      setWeather({city:result.city.City||'未知地区',kind:d.day_weather,
        c:Math.round((Number(d.min_degree)+Number(d.max_degree))/2),
        wind:d.day_wind_direction.replace(/风?$/,'风'),power:d.day_wind_power})
    }).catch(()=>notify('天气数据获取失败'))
    return ()=>clearInterval(id)
  },[])
  return <div {...func} className="right cards">
    <div {...func} className="time">
      <div {...func} className="date">
        <span {...func}>{now.year()+'\u00a0年\u00a0'}</span><span {...func}>{now.format('MM')+'\u00a0月\u00a0'}</span>
        <span {...func}>{now.format('DD')+'\u00a0日\u00a0'}</span><span {...func} className="sm-hidden">{weekdays[now.day()]}</span>
      </div>
      <div {...func} className="text"><span {...func}>{now.format('HH:mm:ss')}</span></div>
    </div>
    <div {...func} className="weather">{weather?<><span>{weather.city}&nbsp;</span>
      <span>{weather.kind}&nbsp;</span><span>{weather.c}℃</span><span className="sm-hidden"> &nbsp;{weather.wind}&nbsp; </span>
      <span className="sm-hidden">{weather.power}&nbsp;级</span></>:<span>天气数据获取失败</span>}</div>
  </div>
}

function Links() {
  return <div {...links} {...right} className="links">
    <div {...links} className="line"><Icon size={20} id="Link"/><span {...links} className="title">网站列表</span></div>
    <Swiper {...links} modules={[Pagination,Mousewheel]} slidesPerView={1} spaceBetween={40} mousewheel
      pagination={{el:'.swiper-pagination',clickable:true,bulletElement:'div'}}>
      <SwiperSlide {...links}>
        <div {...links} className="el-row link-all" style={gutter}>
          {sites.map((item,i)=><div {...links} className="el-col el-col-8 is-guttered" key={item.icon} style={inset}>
            <div {...links} className="item cards" style={i<3?{marginBottom:20}:undefined}
              onClick={()=>window.open(url(item.link),'_blank','noopener')}>
              <Icon size={26} id={item.icon as keyof typeof icons}/>
              <span {...links} className="name text-hidden">{item.name}</span>
            </div>
          </div>)}
        </div>
      </SwiperSlide>
      <div {...links} className="swiper-pagination"/>
    </Swiper>
  </div>
}

export function Right({mobile,visible,notify}:{mobile:boolean,visible:boolean,notify:Alert}) {
  const [compact,setCompact]=useState(false)
  useEffect(()=>{
    const resize=()=>{if(innerWidth>=720)setCompact(false)}
    window.addEventListener('resize',resize)
    return ()=>window.removeEventListener('resize',resize)
  },[])
  return <div {...right} {...app} className={mobile?'right':'right hidden'} style={hide(!visible)}>
    <div {...right} className="logo text-hidden" onClick={()=>setCompact(!compact)}>
      <span {...right} className="bg">{name}</span><span {...right} className="sm">.{domain}</span>
    </div>
    <div {...func} {...right} className={compact?'function mobile':'function'}>
      <div {...func} className="el-row" style={gutter}>
        <div {...func} className="el-col el-col-12 is-guttered" style={inset}>
          <div {...func} className="left"><Quotes notify={notify}/></div>
        </div>
        <div {...func} className="el-col el-col-12 is-guttered" style={inset}><Clock notify={notify}/></div>
      </div>
    </div>
    <Links/>
  </div>
}

export function Footer({blur,hidden}:{blur:boolean,hidden:boolean}) {
  const year=new Date().getFullYear()
  const fade=useFade(!hidden,'fade')
  return <footer {...foot} {...app} id="footer" style={hide(fade.hidden)} className={(blur?'blur f-ter':'f-ter')+fade.transition}>
    <div {...foot} className="power">
      <span {...foot}><span {...foot} className={year>2026?'c-hidden':'hidden'}>Copyright&nbsp;</span> © {year>2026&&<span {...foot} className="site-start">2026 - </span>}{year} <a {...foot} href={url('/')}>{profile.name}</a></span>
      <span {...foot} className="hidden"> &amp;&nbsp;Made&nbsp;by <a {...foot} href="https://github.com/imsyy/home" target="_blank" rel="noopener">imsyy</a></span>
    </div>
  </footer>
}
