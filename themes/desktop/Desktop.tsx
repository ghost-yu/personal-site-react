// Simone’s Computer © Simone Marzulli, MIT. Icons CC BY-NC-SA 4.0.
// This page uses the published desktop, animate.css and React95 style sheets.
import Head from 'next/head'
import { useEffect, useRef, useState } from 'react'
import { base } from '../../lib/site'
import { Button, Window, WindowContent, WindowHeader } from './Controls'
import { MainWindowBody } from './MainWindow'
import { PopupWindow } from './PopupWindow'
import { WindowBody, WindowTitle } from './WindowBody'
import {
  cestinoMessages, icon, life, prefs, profile, readScreen, session, slots, windows,
  type Screen, type WindowId,
} from './model'

const wallpapers = ['0.833a2cad.png', '1.b1f23a16.png', '2.a43a70ea.png'].map(name => life + 'static/media/' + name)
const styles = ['2.79cdeeb5.chunk.css', 'main.3dcec07b.chunk.css', 'windows.css']
const description = profile.name + '的散步日记，从桌面打开一篇日记。人物与经历均为虚构。'

function Fallback() {
  return <noscript>
    <div className="fallback-table">
      <table><tbody>
        <tr style={{ backgroundColor: '#a3a3a3' }}>
          <td style={{ backgroundColor: '#9b4fff', color: '#fff' }}>&nbsp;散步日记 <strong>(简版)</strong>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;</td>
          <td className="table-buttons">&#9650;</td><td className="table-buttons">&#9688;</td><td className="table-buttons">&otimes;</td>
        </tr>
        <tr style={{ backgroundColor: '#fff' }}>
          <td colSpan={4} style={{ paddingLeft: '10px', paddingRight: '10px' }}>
            <p>{profile.name}的散步日记 · 虚构示例</p>
            <ul>
              <li><a href={life + 'journal/'}>全部日记</a></li>
              {slots.map(id => <li key={id}><a href={profile.notes[id].link}>{profile.notes[id].title}</a></li>)}
              <li><a href={base}>回到主页</a></li>
            </ul>
          </td>
        </tr>
        <tr style={{ backgroundColor: '#a3a3a3' }}>
          <td colSpan={4}><strong>&copy; Simone Marzulli 2026</strong></td>
        </tr>
      </tbody></table>
    </div>
  </noscript>
}

function LoaderCursor() {
  const [frame, setFrame] = useState(0)
  useEffect(() => {
    const interval = window.setInterval(() => setFrame(n => (n + 1) % 4), 60)
    return () => window.clearInterval(interval)
  }, [])
  return <Head><style key="desktop-loader">{`* { cursor: url(${icon('pointers/loader/frame' + frame + '.gif')}), auto !important; }`}</style></Head>
}

function CRTSwitch({ crt, toggle }: { crt: boolean, toggle: () => void }) {
  const size = { height: '14px', width: '23px' }
  return (
    <div className="switch-container">
      <span className="crt-label">CRT</span>
      <div className="switch-button-container">
        <Button size="sm" onClick={toggle} active={crt} disabled={crt} aria-label="Enable CRT" style={size}> </Button>
        <Button size="sm" onClick={toggle} active={!crt} disabled={!crt} aria-label="Enable LCD" style={size}> </Button>
        {!crt && <div className="disabled-switch-bg" />}
      </div>
      <span className="lcd-label">LCD</span>
    </div>
  )
}

function initialCRT() {
  const value = prefs.get('crt')
  return value === null ? !window.matchMedia('(prefers-reduced-motion: reduce)').matches : value === 'true'
}

export function Kernal() {
  const top = useRef<HTMLDivElement>(null)
  const loaderTimer = useRef(0)
  const messageTimer = useRef(0)
  const frame = useRef(0)
  const [screen, setScreen] = useState<Screen>(()=>typeof window==='undefined'?'desktop':readScreen())
  const [wallpaper, setWallpaper] = useState(() => Math.abs(parseInt(prefs.get('diaryWallpaper') || '0', 10) || 0) % wallpapers.length)
  const [crt, setCRT] = useState(()=>typeof window==='undefined'||initialCRT())
  const [loader, setLoader] = useState(false)
  const [visible, setVisible] = useState(true)
  const [watermark, setWatermark] = useState(false)
  const [opened, setOpened] = useState<WindowId[]>([])
  const [message, setMessage] = useState(() => Math.abs(parseInt(session.get('messageCounter') || '0', 10) || 0) % cestinoMessages.length)
  const root = screen === 'desktop'
  const active = visible && opened.includes('credits')
  const shouldBeat = prefs.get('fixed') === 'true' && prefs.get('agentVisited') === null
  const watermarkString = ` - ${prefs.get('fixed') ? '' : 'Evaluation Copy.'} Build 9b9b0`

  useEffect(() => {
    function changeScreen() {
      // HashRouter canonicalizes both direct links and later fragment changes.
      if (!location.hash.startsWith('#/')) history.replaceState({}, '', '#/' + location.hash.slice(1))
      const next = readScreen()
      if (next !== 'desktop') setOpened([])
      setScreen(next)
    }
    function onKey(event: KeyboardEvent) {
      if (event.key === 'Escape') setOpened(stack => stack.slice(0, -1))
    }
    changeScreen()
    window.addEventListener('hashchange', changeScreen)
    window.addEventListener('popstate', changeScreen)
    document.addEventListener('keydown', onKey)
    return () => {
      cancelAnimationFrame(frame.current)
      window.clearTimeout(loaderTimer.current)
      window.clearTimeout(messageTimer.current)
      window.removeEventListener('hashchange', changeScreen)
      window.removeEventListener('popstate', changeScreen)
      document.removeEventListener('keydown', onKey)
    }
  }, [])

  function toggleBody() {
    if (shouldBeat) prefs.set('agentVisited', true)
    setVisible(!visible)
  }
  function toggleCRT() {
    prefs.set('crt', !crt)
    setCRT(!crt)
  }
  function changeWallpaper() {
    new Image().src = wallpapers[(wallpaper + 2) % wallpapers.length]!
    const next = (wallpaper + 1) % wallpapers.length
    prefs.set('diaryWallpaper', next)
    setWallpaper(next)
  }
  function focus(id: WindowId) {
    setOpened(stack => stack.includes(id) && stack[stack.length - 1] !== id
      ? [...stack.filter(item => item !== id), id] : stack)
  }
  function open(id: WindowId, subWindow = false) {
    if (screen === id) return
    if (opened.includes(id) && !subWindow) return focus(id)
    if (id === 'cestino' && session.get('messageCounter') === null) session.set('messageCounter', 0)
    setOpened(stack => [...stack.filter(item => item !== id), id])
    top.current?.scrollIntoView({ behavior: 'smooth' })
    if (!subWindow) {
      setLoader(true)
      window.clearTimeout(loaderTimer.current)
      loaderTimer.current = window.setTimeout(() => setLoader(false), 1200)
    }
  }
  function close(id: WindowId) {
    setOpened(stack => stack.filter(item => item !== id))
  }
  function advance() {
    const next = (message + 1) % cestinoMessages.length
    close('cestino')
    session.set('messageCounter', next)
    setMessage(next)
    if (next) messageTimer.current = window.setTimeout(() => open('cestino', true), 10)
  }
  function maximize(id: WindowId) {
    const query = new URLSearchParams(location.hash.split('?')[1]).toString()
    history.replaceState({}, '', '#/')
    close(id)
    frame.current = requestAnimationFrame(() => {
      location.hash = '/' + id + (query ? '?' + query : '')
    })
  }
  function exit() {
    if (root) location.assign(base)
    else location.hash = '/'
    if (!visible) toggleBody()
  }

  return <>
    <Head><style key="desktop-wallpaper">{`body { background: url(${wallpapers[wallpaper]}); background-color: #000000; }`}</style></Head>
    <div ref={top} />
    <div className="window-centered" style={{ display: 'block' }}>
      <div style={{ display: 'block' }}>
        <Window shadow style={{ width: '100%' }}>
          <WindowHeader focused={!opened.length || !visible}>
            <div className="window-header">
              <span>
                <span style={{ marginLeft: '-5px' }}>
                  {root && <Button size="sm" square active={active} title="关于这台电脑" onClick={() => open('credits')} disabled={!visible}>
                    <span style={{ transform: `translate(${active ? 0 : -1}px, -1px)` }}>{active ? '◖◗' : '●'}</span>
                  </Button>}
                </span>
                <span style={{ marginLeft: '5px' }}><WindowTitle id={screen} /></span>
              </span>
              <span className="window-title-buttons">
                <Button size="sm" square title="折叠或展开" onClick={toggleBody} className={shouldBeat ? 'animated infinite heartBeat delay-1s' : ''}>
                  <span style={{ transform: 'translateY(-1px)' }}>{visible ? '▲' : '▼'}</span>
                </Button>
                <Button size="sm" square title="换一张桌布" onClick={changeWallpaper} style={{ marginRight: '3px' }}>
                  <span style={{ transform: 'translateY(-1px)' }}>▦</span>
                </Button>
                <Button size="sm" square title={root ? '回到海浪主页' : '回到桌面'} onClick={exit}>
                  <span style={{ transform: 'translateY(-1px)' }}>{root ? '◓' : '↵'}</span>
                </Button>
              </span>
            </div>
          </WindowHeader>
          <WindowContent visible={visible}>
            <div id="windows-list">
              {[...windows.filter(id => !opened.includes(id)), ...opened].map(id =>
                <div key={id} id={id} style={{ position: 'relative' }} onClick={() => focus(id)}>
                  {opened.includes(id) && <PopupWindow id={id} focused={opened[opened.length - 1] === id}
                    message={message} focus={() => focus(id)} close={() => close(id)}
                    maximize={() => maximize(id)} advance={advance} />}
                </div>)}
              <div id="marker" style={{ position: 'relative' }} />
            </div>
            {screen === 'desktop' ? <MainWindowBody open={open} opened={opened} /> : <WindowBody id={screen} />}
            <div id="copyrightWatermark" className="copyright" onClick={() => { setWatermark(true); open('credits') }}>
              <span>&copy; Simone Marzulli<span className="extra-copyright-info"> {new Date().getFullYear()}{watermark ? watermarkString : ''}</span></span>
            </div>
            <CRTSwitch crt={crt} toggle={toggleCRT} />
          </WindowContent>
        </Window>
      </div>
    </div>
    {loader && <LoaderCursor />}
    {crt && <div className="scan-lines" />}
  </>
}

export default function Desktop() {
  const [mounted, setMounted] = useState(false)
  useEffect(() => { setMounted(true) }, [])
  return <>
    <Head>
      <title>{profile.name + '的电脑 · 散步日记'}</title>
      <meta name="viewport" content="width=device-width,initial-scale=1" />
      <meta name="description" content={description} />
      <link rel="icon" type="image/gif" href={life + 'laptop.gif'} />
      <noscript><style>{'body{background-image:url(data:image/gif;base64,R0lGODdhAQABAIABAACanGxFDiwAAAAAAQABAAACAkQBADs=)}table,td,th{border:1px solid #000}.table-buttons{text-align:center}.fallback-table{padding:5px}'}</style></noscript>
      {styles.map(name => <link key={name} href={life + 'static/css/' + name} rel="stylesheet" />)}
    </Head>
    <script type="application/json" id="public-desktop" dangerouslySetInnerHTML={{ __html: JSON.stringify(profile).replace(/</g, '\\u003c') }} />
    <Fallback />
    <div id="root">{mounted && <Kernal />}</div>
  </>
}
