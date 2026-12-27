import { base } from '../../lib/site'
import { icon, prefs, profile, slots, type WindowId } from './model'
import { Anchor, Button, Cutout } from './Controls'

const icons = { platform: 'contact.gif', window: 'lightbulb.gif', lanterns: 'pizza.gif' }
const links = [
  ['回主页', '', 'links.gif'],
  ['学术简历', 'academic/', 'music.gif'],
  ['日记本', 'life/journal/', 'guestbook.png'],
  ['工作', 'work/', 'laptop.gif'],
  ['分享', 'share/', 'loopTV.gif'],
  ['末班车', 'share/night-route/', 'blog.gif'],
  ['声音地图', 'work/projects/night-bus/', 'development.gif'],
] as const

const buttonStyle = { width: '85px', height: '85px', display: 'inline-block' }
const displayDate = profile.latest.date.slice(0, 10).replace(/-/g, '.')

type Props = { opened: WindowId[], open: (id: WindowId) => void }

export function MainWindowBody({ opened, open }: Props) {
  const dark = typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches
  return <>
    <Cutout className="cut-out">
      <div className="last-row-icons">
        <Button id="cestino_icon" size="lg" square className="button-item"
          style={prefs.get('fixed') ? { ...buttonStyle, display: 'none' } : buttonStyle}
          onClick={() => open('cestino')} active={opened.includes('cestino')}>
          <img src={icon('trash.gif')} className="icon" alt="trash" />
          <figcaption className="icon-caption">废纸篓</figcaption>
        </Button>
      </div>
      <div className="first-row-icons">
        {slots.map(id => <Button key={id} size="lg" square className="button-item" style={buttonStyle}
          onClick={() => open(id)} active={opened.includes(id)}>
          <img src={icon(icons[id])} className="icon" alt="" />
          <figcaption className="icon-caption">{profile.notes[id].short}</figcaption>
        </Button>)}
        {links.map(([label, path, image]) => <Anchor key={path} href={base + path} aria-label={label}>
          <Button size="lg" square className="button-item" style={buttonStyle}>
            <img src={icon(image)} className="icon" alt="" />
            <figcaption className="icon-caption">{label}</figcaption>
          </Button>
        </Anchor>)}
      </div>
    </Cutout>
    <Cutout className="footer-cut-out">
      <div className="footer-buttons" style={{ float: 'left' }}>
        <Button fullWidth active={opened.includes('credits')} onClick={() => open('credits')}>
          <img src={icon(dark ? 'code_dark.gif' : 'code_light.gif')} className="small-icon" alt="code" />
          <figcaption>关于这台电脑</figcaption>
        </Button>
      </div>
      <div className="footer-buttons" style={{ float: 'right' }}>
        <Anchor href={profile.latest.link}>
          <Button fullWidth>
            <img src={icon('clock.png')} className="small-icon" alt="clock" />
            <figcaption>最近一篇 {displayDate}</figcaption>
          </Button>
        </Anchor>
      </div>
    </Cutout>
  </>
}
