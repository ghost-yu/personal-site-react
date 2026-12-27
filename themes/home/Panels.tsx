import dayjs from 'dayjs'
import { useEffect, useLayoutEffect, useRef, useState, type PropsWithChildren } from 'react'
import { createPortal } from 'react-dom'
import icons from './icons.json'

// imsyy Home 4.1.4. Keep the original scoped attributes and Element Plus markup.
type Preferences = { coverType: string, siteStartShow: boolean, footerBlur: boolean }
type PanelProps = Preferences & {
  visible: boolean
  name: string
  brand: string
  onClose: () => void
  onSettings: () => void
  onChange: (values: Partial<Preferences>) => void
}

const box = { 'data-v-c4d61ea2': '' }
const capsule = { 'data-v-8806a880': '' }
const settings = { 'data-v-eecf9f90': '' }
const controls = { 'data-v-c3bf0227': '' }
const iconHTML = (key: keyof typeof icons) => ({ __html: icons[key] })
const units = [['day', '今日'], ['week', '本周'], ['month', '本月'], ['year', '本年']] as const
const start = new Date('2026-12-26')
const log = [
  '采用 Vue 进行重构', '音乐歌单支持快速自定义', '壁纸支持个性化设置', '音乐播放器支持音量控制',
  '修复天气 API', '时光胶囊显示错误', '移动端动画及细节', '图标更换为 IconPark',
]

function siteDateStatistics(now: Date) {
  let years = now.getFullYear() - start.getFullYear()
  let months = now.getMonth() - start.getMonth()
  let days = now.getDate() - start.getDate()
  if (days < 0) {
    months--
    days += new Date(now.getFullYear(), now.getMonth() - 1, 0).getDate()
  }
  if (months < 0) {
    years--
    months += 12
  }
  return `本站已经苟活了 ${years} 年 ${months} 月 ${days} 天`
}

function TimeCapsule({ siteStartShow }: Pick<Preferences, 'siteStartShow'>) {
  const [now, setNow] = useState(() => dayjs())
  useEffect(() => {
    const timer = window.setInterval(() => setNow(dayjs()), 1000)
    return () => window.clearInterval(timer)
  }, [])
  return (
    <div {...capsule} {...box} className="time-capsule">
      <div {...capsule} className="title">
        <span {...capsule} className="i-icon i-icon-hourglass-full" dangerouslySetInnerHTML={iconHTML('hourglass-full')} />
        <span {...capsule}>时光胶囊</span>
      </div>
      <div {...capsule} className="all-capsule">
        {units.map(([unit, title]) => {
          const begin = now.startOf(unit)
          const period = unit === 'day' ? 'hour' : 'day'
          const suffix = unit === 'day' ? '小时' : '天'
          const total = now.endOf(unit).diff(begin, period) + 1
          const elapsed = now.diff(begin, period)
          const passed = unit === 'week' ? (elapsed + 6) % 7 : elapsed
          const percentage = Number((passed / total * 100).toFixed(2))
          return <div {...capsule} className="capsule-item" key={unit}>
            <div {...capsule} className="item-title">
              <span {...capsule} className="percentage">{title + '已度过 '}<strong {...capsule}>{passed}</strong>{' ' + suffix}</span>
              <span {...capsule} className="remaining">{` 剩余\u00a0${total - passed}\u00a0${suffix}`}</span>
            </div>
            <div {...capsule} className="el-progress el-progress--line el-progress--text-inside" role="progressbar"
              aria-valuenow={percentage} aria-valuemin={0} aria-valuemax={100}>
              <div className="el-progress-bar">
                <div className="el-progress-bar__outer" style={{ height: '20px' }}>
                  <div className="el-progress-bar__inner" style={{ width: percentage + '%', animationDuration: '3s' }}>
                    <div className="el-progress-bar__innerText"><span>{percentage + '%'}</span></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        })}
        {siteStartShow && <div {...capsule} className="capsule-item start">
          <div {...capsule} className="item-title">{siteDateStatistics(now.toDate())}</div>
        </div>}
      </div>
    </div>
  )
}

export function useFade(show: boolean, name = 'el-fade-in-linear') {
  const [phase, setPhase] = useState(show ? 'shown' : 'hidden')
  useLayoutEffect(() => {
    if ((!show && phase === 'hidden') || (show && phase === 'shown')) return
    const direction = show ? 'enter' : 'leave'
    setPhase(direction + '-from')
    let timer = 0
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => {
        setPhase(direction + '-to')
        timer = window.setTimeout(() => setPhase(show ? 'shown' : 'hidden'), name === 'el-fade-in-linear' ? 200 : 300)
      })
    })
    return () => { cancelAnimationFrame(frame); window.clearTimeout(timer) }
  }, [show])
  const transition = phase === 'hidden' || phase === 'shown' ? '' : ` ${name}-${phase.split('-')[0]}-active ${name}-${phase}`
  return { transition, hidden: phase === 'hidden' }
}

export function Box({ visible, onClose, onSettings, siteStartShow, name }: PanelProps) {
  const [hover, setHover] = useState(false)
  const fade = useFade(hover && visible)
  const style = fade.hidden ? { display: 'none' } : undefined
  return (
    <div {...box} data-v-a5e33502="" className="box cards" style={visible ? undefined : { display: 'none' }}
      onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}>
      <span {...box} className={'i-icon i-icon-close-one close' + fade.transition} style={style}
        onClick={onClose} dangerouslySetInnerHTML={iconHTML('close-one')} />
      <span {...box} className={'i-icon i-icon-setting-two setting' + fade.transition} style={style}
        onClick={onSettings} dangerouslySetInnerHTML={iconHTML('setting-two')} />
      <div {...box} className="content">
        <TimeCapsule siteStartShow={siteStartShow} />
        <div data-v-11a063f6="" {...box} className="more-content">{name + '的虚构小站。天气为示例，时钟显示本机时间。'}</div>
      </div>
    </div>
  )
}

function Collapse({ id, title, active, toggle, children }: PropsWithChildren<{
  id: number, title: string, active: boolean, toggle: () => void
}>) {
  const wrap = useRef<HTMLDivElement>(null)
  const previous = useRef(active)
  useLayoutEffect(() => {
    const node = wrap.current!
    if (active === previous.current) {
      node.style.display = active ? '' : 'none'
      return
    }
    previous.current = active
    const prefix = 'el-collapse-transition-' + (active ? 'enter' : 'leave')
    node.style.display = ''
    node.style.overflow = 'hidden'
    node.style.maxHeight = active ? '0px' : node.scrollHeight + 'px'
    node.classList.add(prefix + '-active', prefix + '-from')
    const frame = requestAnimationFrame(() => {
      node.classList.replace(prefix + '-from', prefix + '-to')
      node.style.maxHeight = active ? node.scrollHeight + 'px' : '0px'
    })
    function finish() {
      node.style.display = active ? '' : 'none'
      node.style.maxHeight = node.style.overflow = ''
      node.classList.remove(prefix + '-active', prefix + '-from', prefix + '-to')
    }
    const timer = window.setTimeout(finish, 350)
    return () => { cancelAnimationFrame(frame); window.clearTimeout(timer); finish() }
  }, [active])
  const state = active ? ' is-active' : ''
  const headId = 'el-collapse-head-' + id
  const panelId = 'el-collapse-content-' + id
  return (
    <div {...controls} className={'el-collapse-item' + state}>
      <button id={headId} className={'el-collapse-item__header' + state} aria-expanded={active}
        aria-controls={panelId} aria-describedby={panelId} tabIndex={0} type="button" onClick={toggle}>
        {title}<i className={'el-icon el-collapse-item__arrow' + state} dangerouslySetInnerHTML={iconHTML('arrow')} />
      </button>
      <div ref={wrap} id={panelId} role="region" className="el-collapse-item__wrap" aria-hidden={!active} aria-labelledby={headId}>
        <div className="el-collapse-item__content">{children}</div>
      </div>
    </div>
  )
}

function Switch({ label, value, change }: { label: string, value: boolean, change: () => void }) {
  const icon = value ? 'check-small' : 'close-small'
  return <div {...controls} className="item">
    <span {...controls} className="text">{label}</span>
    <div {...controls} className={'el-switch' + (value ? ' is-checked' : '')} onClick={change}>
      <input className="el-switch__input" type="checkbox" role="switch" aria-label={label} aria-checked={value}
        aria-disabled="false" checked={value} readOnly onKeyDown={e => { if (e.key === 'Enter') change() }} />
      <span className="el-switch__core">
        <div className="el-switch__inner">
          <i className="el-icon is-icon"><span className={'i-icon i-icon-' + icon} dangerouslySetInnerHTML={iconHTML(icon)} /></i>
        </div>
        <div className="el-switch__action" />
      </span>
    </div>
  </div>
}

function Choices({ coverType, siteStartShow, footerBlur, onChange }: PanelProps) {
  const [open, setOpen] = useState(1)
  const [focus, setFocus] = useState('')
  return <div {...controls} {...settings} className="setting">
    <div {...controls} className="el-collapse collapse">
      <Collapse id={1} title="个性壁纸" active={open === 1} toggle={() => setOpen(open === 1 ? 0 : 1)}>
        <div {...controls} className="bg-set">
          <div {...controls} className="el-radio-group" role="radiogroup" aria-label="radio-group">
            {['海浪视频', '海面静帧', '站台', '夜窗'].map((text, i) => {
              const value = String(i)
              const selected = value === coverType ? ' is-checked' : ''
              const focused = focus === value ? ' is-focus' : ''
              return <label {...controls} key={text} className={'el-radio' + focused + ' is-bordered' + selected + ' el-radio--large'}>
                <span className={'el-radio__input' + selected}>
                  <input className="el-radio__original" type="radio" name="coverType" value={value} checked={value === coverType}
                    onFocus={() => setFocus(value)} onBlur={() => setFocus('')} onChange={() => onChange({ coverType: value })} />
                  <span className="el-radio__inner" />
                </span>
                <span className="el-radio__label">{text}</span>
              </label>
            })}
          </div>
        </div>
      </Collapse>
      <Collapse id={3} title="个性化调整" active={open === 3} toggle={() => setOpen(open === 3 ? 0 : 3)}>
        <Switch label="建站日期显示" value={siteStartShow} change={() => onChange({ siteStartShow: !siteStartShow })} />
        <Switch label="底栏背景模糊" value={footerBlur} change={() => onChange({ footerBlur: !footerBlur })} />
      </Collapse>
    </div>
  </div>
}

function Repository({ visible }: { visible: boolean }) {
  const [hover, setHover] = useState(false)
  const trigger = useRef<HTMLSpanElement>(null)
  const tip = useRef<HTMLDivElement>(null)
  const hide = useRef(0)
  const fade = useFade(hover && visible, 'el-fade-in')
  const enter = () => { window.clearTimeout(hide.current); setHover(true) }
  const leave = () => { hide.current = window.setTimeout(() => setHover(false), 200) }
  useEffect(() => () => window.clearTimeout(hide.current), [])
  useLayoutEffect(() => {
    if (fade.hidden) return
    const node = trigger.current!
    const popup = tip.current!
    const place = () => {
      const rect = node.getBoundingClientRect()
      const x = Math.round(rect.right + window.scrollX + 10)
      const y = Math.round(rect.top + window.scrollY + (rect.height - popup.offsetHeight) / 2)
      popup.style.transform = `translate(${x}px, ${y}px)`
    }
    place()
    node.addEventListener('transitionend', place)
    window.addEventListener('resize', place)
    return () => {
      node.removeEventListener('transitionend', place)
      window.removeEventListener('resize', place)
    }
  }, [fade.hidden])
  return <>
    <span {...settings} ref={trigger} className="i-icon i-icon-github-one github el-tooltip__trigger el-tooltip__trigger"
      onMouseEnter={enter} onMouseLeave={leave} onClick={() => window.open('https://github.com/imsyy/home')}
      dangerouslySetInnerHTML={iconHTML('github-one')} />
    {!fade.hidden && createPortal(
      <div ref={tip} className={'el-popper is-dark' + fade.transition} role="tooltip" tabIndex={-1}
        data-popper-placement="right" style={{ zIndex: 2002, position: 'absolute', inset: '0px auto auto 0px' }}
        onMouseEnter={enter} onMouseLeave={leave}><span>Github 源代码仓库</span></div>,
      document.body,
    )}
  </>
}

export function Settings(props: PanelProps) {
  const [hover, setHover] = useState(false)
  const fade = useFade(hover && props.visible)
  const [domain, suffix = ''] = (props.brand || 'imsyy.top').replace(/^https?:\/\//, '').split('.')
  const gutter = { paddingRight: '20px', paddingLeft: '20px' }
  return (
    <div {...settings} data-v-a5e33502="" className="set" onClick={e => e.stopPropagation()}
      onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}>
      <span {...settings} className={'i-icon i-icon-close-one close' + fade.transition} style={fade.hidden ? { display: 'none' } : undefined}
        onClick={props.onClose} dangerouslySetInnerHTML={iconHTML('close-one')} />
      <div {...settings} className="el-row" style={{ marginLeft: '-20px', marginRight: '-20px' }}>
        <div {...settings} className="el-col el-col-12 is-guttered left" style={gutter}>
          <div {...settings} className="logo text-hidden">
            <span {...settings} className="bg">{domain}</span>
            <span {...settings} className="sm">{'.' + suffix}</span>
          </div>
          <div {...settings} className="version">
            <div {...settings} className="num">v&nbsp;4.1.4</div>
            <Repository visible={props.visible} />
          </div>
          <div {...settings} className="el-card is-always-shadow update">
            <div className="el-card__header">
              <div {...settings} className="card-header"><span {...settings}>更新日志</span></div>
            </div>
            <div className="el-card__body">
              <div {...settings} className="upnote">
                {log.map((text, i) => {
                  const kind = i < 4 ? 'add-one' : 'bug'
                  return <div {...settings} key={text} className="uptext">
                    <span {...settings} className={'i-icon i-icon-' + kind} dangerouslySetInnerHTML={iconHTML(kind)} />{' ' + text}
                  </div>
                })}
              </div>
            </div>
          </div>
        </div>
        <div {...settings} className="el-col el-col-12 is-guttered right" style={gutter}>
          <div {...settings} className="title">
            <span {...settings} className="i-icon i-icon-setting-two" dangerouslySetInnerHTML={iconHTML('setting-two')} />
            <span {...settings} className="name">全局设置</span>
          </div>
          <Choices {...props} />
        </div>
      </div>
    </div>
  )
}
