// imsyy Home 4.1.4 · React adaptation. See assets/licenses/imsyy-home.txt.
import Head from 'next/head'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { storageKey, url } from '../../lib/site'
import { Box, Settings } from './Panels'
import { Footer, Left, Right, hide, svg } from './Front'
import { Loading } from './Loading'
import cursorInit from './cursor'
import profile from '../../.generated/home.json'

const app={'data-v-a5e33502':''}, cover={'data-v-57f6d62f':''}
const dates:Record<string,string>={'4.4':'清明节','5.12':'汶川大地震纪念日','7.7':'中国人民抗日战争纪念日','9.18':'九·一八事变纪念日','12.13':'南京大屠杀死难者国家公祭日'}
const video=url('/sample_video.mp4'),still=url('/background.png')
const preferences={coverType:'0',siteStartShow:false,footerBlur:true}
const dataKey=storageKey('data')
function saved() {
  try {
    const data=JSON.parse(localStorage.getItem(dataKey)||'{}')
    return {...preferences,...data,coverType:/^[0-3]$/.test(data.coverType)?String(data.coverType):'0'} as typeof preferences
  } catch {return preferences}
}
type Notice={id:number,text:string,icon:'info'|'spa-candle'|'success'|'error',duration:number,count:number,welcome?:string}
function Message({notice:n,index,close}:{notice:Notice,index:number,close:()=>void}) {
  const [stage,setStage]=useState(' el-message-fade-enter-from')
  const timer=useRef(0)
  const start=()=>{timer.current=window.setTimeout(()=>{setStage(' el-message-fade-leave-to');window.setTimeout(close,300)},n.duration)}
  const stop=()=>clearTimeout(timer.current)
  useEffect(()=>{
    requestAnimationFrame(()=>requestAnimationFrame(()=>setStage('')))
    start()
    const key=(e:KeyboardEvent)=>{if(e.key==='Escape')close()}
    document.addEventListener('keydown',key)
    return ()=>{stop();document.removeEventListener('keydown',key)}
  },[n.count])
  const symbol=n.icon==='success'?'success-picture':n.icon
  return <div id={'message_'+n.id} className={'el-message el-message--info'+stage} role="alert"
    style={{top:16+56*index,zIndex:2000+n.id}} onMouseEnter={stop} onMouseLeave={start}>
    {n.count>1&&<div className="el-badge el-message__badge"><sup className="el-badge__content el-badge__content--primary">{n.count}</sup></div>}
    <i className="el-icon el-message__icon el-message-icon--info"
      dangerouslySetInnerHTML={n.icon==='info'?svg('info'):{__html:`<span class="i-icon i-icon-${symbol}">${svg(n.icon).__html}</span>`}}/>
    <p className="el-message__content">{n.welcome&&<strong>{n.welcome}</strong>}{n.text}</p>
  </div>
}

function Visible({show,children}:{show:boolean,children:(cls:string)=>ReactNode}) {
  const [present,setPresent]=useState(show)
  const [cls,setClass]=useState('')
  useEffect(()=>{
    if(show===present){setClass('');return}
    if(show) {
      setPresent(true);setClass('fade-enter-from fade-enter-active')
      requestAnimationFrame(()=>requestAnimationFrame(()=>setClass('fade-enter-active')))
    } else setClass('fade-leave-to fade-leave-active')
    const id=setTimeout(()=>{setPresent(show);setClass('')},300)
    return ()=>clearTimeout(id)
  },[show])
  return present?children(cls):null
}

function Gateway(){
  const [pref,setPref]=useState(saved)
  const [loaded,setLoaded]=useState(false)
  const [wallpaper,setWallpaper]=useState(false)
  const [mobile,setMobile]=useState(false)
  const [box,setBox]=useState(false)
  const [settings,setSettings]=useState(false)
  const [notices,setNotices]=useState<Notice[]>([])
  const [fallback,setFallback]=useState(false)
  const [motion]=useState(()=>!matchMedia('(prefers-reduced-motion: reduce)').matches)
  const bg=fallback?still:[motion?video:still,still,url('/images/platform.jpg'),url('/images/window.jpg')][Number(pref.coverType)]
  const nextId=useRef(0),loadTimer=useRef(0)
  function notify(text:string,icon:Notice['icon']='info',duration=3000,welcome?:string,group=false) {
    const id=++nextId.current
    setNotices(list=>group&&list.some(n=>n.text===text)?list.map(n=>n.text===text?{...n,count:n.count+1}:n):
      [...list,{id,text,icon,duration,welcome,count:1}])
  }
  function hello() {
    const now=new Date(),h=now.getHours()
    const greeting=['凌晨好','早上好','上午好','中午好','下午好','傍晚好','晚上好','夜深了'][[6,9,12,14,17,19,22,24].findIndex(t=>h<t)]
    notify(' 欢迎来到我的主页','info',3000,greeting)
    const event=dates[(now.getMonth()+1)+'.'+now.getDate()]
    if(event){
      document.documentElement.style.filter='grayscale(100%)'
      notify('今天是'+event,'spa-candle',14000)
    }
  }
  function ready(){
    loadTimer.current=window.setTimeout(()=>setLoaded(true),Math.floor(Math.random()*301)+300)
  }
  useEffect(()=>{
    if (bg===video) ready()
    return ()=>clearTimeout(loadTimer.current)
  },[bg])
  useEffect(()=>{
    try {
      localStorage.setItem(dataKey,JSON.stringify({
        musicVolume:0,musicClick:false,playerLrcShow:true,playerAutoplay:false,playerLoop:'all',playerOrder:'list',...pref,
      }))
    } catch {}
    const cursor=cursorInit()
    return ()=>cursor.destroy()
  },[])
  useEffect(()=>{
    function resize(){
      if(innerWidth<721){setBox(false);setSettings(false)}
      if(innerWidth>=720)setMobile(false)
    }
    function context(e:MouseEvent){
      e.preventDefault()
      notify('为了浏览体验，本站禁用右键','info',2000,undefined,true)
    }
    function middle(e:MouseEvent){
      if(e.button===1){
        setWallpaper(!wallpaper)
        notify('已'+(wallpaper?'退出':'开启')+'壁纸展示状态','info',3000,undefined,true)
      }
    }
    window.addEventListener('resize',resize)
    document.addEventListener('contextmenu',context)
    window.addEventListener('mousedown',middle)
    return ()=>{
      window.removeEventListener('resize',resize)
      document.removeEventListener('contextmenu',context)
      window.removeEventListener('mousedown',middle)
    }
  },[wallpaper])
  const panels={...pref,name:profile.name,brand:profile.brand,onSettings:()=>setSettings(true),
    onChange:(value:Partial<typeof preferences>)=>{
      const updated={...pref,...value}
      setPref(updated)
      try {localStorage.setItem(dataKey,JSON.stringify({...saved(),...updated}))}catch {}
      if(value.coverType!==undefined) {
        setFallback(false)
        notify('壁纸更换成功','success')
      }
    }}
  return <>
    <Loading loaded={loaded} title={profile.title}/>
    <div {...cover} {...app} className={wallpaper?'cover show':'cover'}>
      {bg===video?<video {...cover} className="bg" style={hide(!loaded)} src={bg} poster={still} autoPlay muted loop playsInline
        aria-hidden="true" onError={()=>setFallback(true)} onAnimationEnd={hello}/>:
        <img {...cover} className="bg" style={hide(!loaded)} src={bg} alt="cover" onLoad={ready} onAnimationEnd={hello}
          onError={()=>{notify('壁纸加载失败，已临时切换回默认','error');if(bg===still)hello();else setFallback(true)}}/>}
      <div {...cover} className={wallpaper?'gray hidden':'gray'}/>
      <Visible show={wallpaper&&pref.coverType!=='3'}>{cls=><a {...cover} className={'down '+cls} href={bg} target="_blank" rel="noopener">{bg===video?'海浪视频':'下载壁纸'}</a>}</Visible>
    </div>
    <Visible show={loaded}>{cls=><main {...app} id="main" className={cls}>
      <div {...app} className="container" style={hide(wallpaper)}>
        <section {...app} className="all" style={hide(settings)}>
          <Left mobile={mobile} box={box} onToggle={()=>innerWidth>=721?setBox(!box):notify('当前页面宽度不足以开启盒子','error',3000,undefined,true)}/>
          <Right mobile={mobile} visible={!box} notify={msg=>notify(msg,'error')}/>
          <Box {...panels} visible={box} onClose={()=>setBox(false)}/>
        </section>
        <section {...app} className="more" style={hide(!settings)} onClick={()=>setSettings(false)}>
          <Settings {...panels} visible={settings} onClose={()=>setSettings(false)}/>
        </section>
      </div>
      <span {...app} className="xicon menu" style={{fontSize:24,...hide(wallpaper)}} onClick={()=>setMobile(!mobile)}>
        <span {...app} className={'i-icon i-icon-'+(mobile?'close-small':'hamburger-button')} dangerouslySetInnerHTML={svg(mobile?'close-small':'hamburger-button')}/>
      </span>
      <Footer blur={pref.footerBlur} hidden={wallpaper||settings}/>
    </main>}</Visible>
    {createPortal(notices.map((n,i)=><Message key={n.id} notice={n} index={i} close={()=>setNotices(xs=>xs.filter(x=>x.id!==n.id))}/>),document.body)}
  </>
}

export default function Home() {
  const [mounted,setMounted]=useState(false)
  useEffect(()=>setMounted(true),[])
  return <>
    <Head>
      <title>{profile.title}</title>
      <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
      <meta name="description" content={profile.name+'的虚构个人主页，记录沿途听到的声音。'}/>
      <meta name="keywords" content={profile.name+',生活,声音,旅行'}/>
      <meta name="author" content={profile.name}/>
      <meta name="theme-color" content="#424242"/>
      <link rel="icon" href={url('/images/icon/logo.png')}/>
      <link rel="apple-touch-icon" href={url('/images/icon/apple-touch-icon.png')}/>
      <link rel="bookmark" href={url('/images/icon/apple-touch-icon.png')}/>
      <link rel="apple-touch-icon-precomposed" sizes="200x200" href={url('/images/icon/apple-touch-icon.png')}/>
      <link rel="stylesheet" href={url('/assets/index-b0ada3f8.css')}/>
      <link rel="stylesheet" href={url('/assets/xicon.css')}/>
    </Head>
    <div id="app">{mounted&&<Gateway/>}</div>
    <noscript><div style={{textAlign:'center'}}>请开启 JavaScript</div></noscript>
  </>
}
