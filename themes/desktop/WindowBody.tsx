import { useEffect, useState } from 'react'
import { Button, Cutout } from './Controls'
import { CreditsBody } from './Credits'
import { cestinoMessages, icon, life, profile, type Screen, type Slot, type WindowId } from './model'

export function WindowTitle({ id, message = 0 }: { id: Screen | WindowId, message?: number }) {
  if (id === 'desktop') return <span>{profile.name}的电脑</span>
  if (id === 'missing') return <span>找不到便笺</span>
  if (id === 'credits') return <>关于这台电脑</>
  if (id === 'cestino') return <>
    <img src={icon('trash.gif')} alt="main icon" style={{ height: '15px' }} /> 废纸篓 {message + 1}/{cestinoMessages.length}
  </>
  return <>
    <img src={icon('guestbook.png')} alt="" style={{ height: '15px' }} /> 散步日记 · {profile.notes[id].short}
  </>
}

function AboutBody({ id }: { id: Slot }) {
  const [loaded, setLoaded] = useState(false)
  const entry = profile.notes[id]
  return (
    <div className="text-container">
      <img src={icon('guestbook.png')} alt={entry.alt} className="avatar-picture" style={{ display: loaded ? 'none' : 'block' }} />
      <img src={entry.photo} alt={entry.alt} className="avatar-picture" style={{ display: loaded ? 'block' : 'none' }} onLoad={() => setLoaded(true)} />
      <span style={{ fontWeight: 'bold', fontSize: '1.5em' }}>{entry.title}</span>
      {entry.paragraphs.map((line, index) => <p key={index}>{line}</p>)}
      <p>{entry.date} · <a href={entry.link}>图文版</a> · <a href={life + 'journal/'}>全部日记</a></p>
    </div>
  )
}

function NotFoundBody() {
  const [color, setColor] = useState('#000000')
  useEffect(() => {
    const timer = window.setInterval(() => setColor('#' + Math.floor(Math.random() * 0x1000000).toString(16).padStart(6, '0')), 100)
    return () => window.clearInterval(timer)
  }, [])
  return <>
    <h1 style={{ textAlign: 'center', color }}>404</h1>
    <h2>这里没有这张便笺。</h2>
    <h3>点右上角的回车符号回到桌面。</h3>
  </>
}

export function CestinoBody({ message, advance }: { message: number, advance: () => void }) {
  const item = cestinoMessages[message]!
  return (
    <div className="cestino-message-container">
      <div>
        <div style={{ float: 'left', paddingRight: '20px' }}>
          <img src={icon('spiderwindow.gif')} alt="spider window icon" style={{ height: '70px' }} />
        </div>
        <span className="cestino-message-text">{item.message}</span>
      </div>
      <div className="action-button-container">
        <Cutout>
          <div><Button fullWidth onClick={advance} style={{ width: '150px' }}>{item.button}</Button></div>
        </Cutout>
      </div>
    </div>
  )
}

export function WindowBody({ id }: { id: Exclude<Screen, 'desktop'> }) {
  if (id === 'credits') return <CreditsBody />
  if (id === 'missing') return <NotFoundBody />
  return <AboutBody key={id} id={id} />
}
