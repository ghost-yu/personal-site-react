import { useEffect, useRef, useState } from 'react'
import { icon, life, profile } from './model'
import configUrls from './config-urls.json'
import { Cutout } from './Controls'

function Pizza() {
  const [visible, setVisible] = useState(false)
  const timer = useRef<number>(0)
  useEffect(() => () => window.clearTimeout(timer.current), [])
  return (
    <div className="Tooltip__Wrapper-crqm6i-1 ecPfsi"
      onMouseEnter={() => { timer.current = window.setTimeout(() => setVisible(true), 100) }}
      onMouseLeave={() => { window.clearTimeout(timer.current); setVisible(false) }}>
      <span className={'Tooltip__Tip-crqm6i-0 ' + (visible ? 'jIoykD' : 'dKHMjR')}>再来一片？</span>
      <img src={icon('slice.gif')} alt="pizza slice" />
    </div>
  )
}

export function CreditsBody() {
  const [activeTab, setActiveTab] = useState(0)
  const { notes } = profile
  return (
    <div className="credits-window">
      <div>
        <img src={icon('laptop.gif')} alt="电脑" className="mascot-picture" />
        这是{profile.name}的散步日记。
        <p>
          打开「{notes.platform.short}」「{notes.window.short}」或「{notes.lanterns.short}」看便笺。点标题栏上的 ▦ 可以换桌布，右下角的 LCD 可以关掉扫描线。
        </p>
      </div>
      <nav className="Tabs__StyledTabs-sc-11btqu5-0 flGfpT" style={{ paddingTop: '10px' }}>
        {['出处', '影像'].map((label, index) => <div key={label}
          className={'Tab__StyledTab-l07vtw-0 ' + (activeTab === index ? 'hRmhzk' : 'hKJMXD')}
          style={{ cursor: 'url(' + icon('pointers/cursor.gif') + '), auto' }}
          onClick={() => setActiveTab(index)}>{label}</div>)}
      </nav>
      <div className="TabBody__StyledTabBody-sc-1nj9ylo-0 jIatQF">
        <div style={{ marginTop: '-5px' }}>
          <Cutout style={{ backgroundColor: '#e9e8ff' }} shadow={false}>
            <ul style={{ display: activeTab === 0 ? 'block' : 'none' }}>
              <li className="list-content">桌面来自 <a href="https://simone.computer/" target="_blank" rel="noopener noreferrer">Simone’s Computer</a>，© 2026 Simone Marzulli。</li>
              <li className="list-content">沿用 <a href={configUrls.repositoryUrl} target="_blank" rel="noopener noreferrer">原版窗口与主题</a>，替换了内容、壁纸与链接，移除了联网应用。代码使用 <a href={life + 'static/media/LICENSE.6b96bfdd.txt'} target="_blank" rel="noopener noreferrer">MIT 许可</a>。</li>
              <li className="list-content">原作者的图标与动态图标原样使用，遵循 <a rel="license" href="https://creativecommons.org/licenses/by-nc-sa/4.0/deed.zh-hans">CC BY-NC-SA 4.0</a>。本站仅供非商业使用。</li>
              <li className="list-content"><a href={life + 'licenses/credits.txt'}>完整署名与许可</a></li>
            </ul>
            <ul style={{ display: activeTab === 1 ? 'block' : 'none' }}>
              <li className="list-content"><a href="https://unsplash.com/photos/8_9Rix4OvrM">站台</a> · Tom Grünbauer</li>
              <li className="list-content"><a href="https://unsplash.com/photos/wbqGYlFqZvo">夜窗</a> · Pedro Forester Da Silva</li>
              <li className="list-content"><a href="https://unsplash.com/photos/LrCfWqUssYU">灯笼</a> · MChe Lee</li>
              <li className="list-content"><a href="https://unsplash.com/license">Unsplash 许可</a></li>
              <li className="list-content">桌布来自 <a href={life + 'licenses/credits.txt'}>Subtle Patterns</a>，由 Caveman、Matteo Di Capua 和 Atle Mo 制作。原样使用，遵循 <a href="https://creativecommons.org/licenses/by-sa/3.0/">CC BY-SA 3.0</a>。</li>
            </ul>
          </Cutout>
        </div>
      </div>
      <div style={{ paddingTop: '15px', textAlign: 'center' }}><Pizza /></div>
    </div>
  )
}
