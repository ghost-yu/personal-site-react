import { Fragment, useState } from 'react'
import { Button, Window, WindowContent, WindowHeader } from './Controls'
import { CestinoBody, WindowBody, WindowTitle } from './WindowBody'
import { Draggable, Tilt } from './Motion'
import type { WindowId } from './model'

type Props = {
  id: WindowId
  message: number
  focused: boolean
  focus: () => void
  close: () => void
  maximize: () => void
  advance: () => void
}

export function PopupWindow({ id, message, focused, focus, close, maximize, advance }: Props) {
  const [visible, setVisible] = useState(true)
  const [opening, setOpening] = useState(true)
  const trash = id === 'cestino'
  const Wrapper = trash ? Tilt : Fragment
  const animation = trash ? 'animated bounceIn faster' : 'animated zoomIn faster'
  const shadow = focused ? 'window-shadow-primary' : ''
  return (
    <Draggable focus={focus}>
      <div className="inner-popup-window-container">
        <Wrapper>
          <div className={shadow + ' ' + (opening ? animation : '')} onAnimationEnd={() => setOpening(false)}>
            <Window shadow={!focused}>
              <WindowHeader className="handle" focused={focused} trash={trash}>
                <div className="window-header popup-movable-header">
                  <span className="window-title-text"><WindowTitle id={id} message={message} /></span>
                  <span className="window-title-buttons">
                    {!trash && <>
                      <Button size="sm" square title="折叠或展开" onClick={() => setVisible(!visible)}>
                        <span style={{ transform: 'translateY(-1px)' }}>{visible ? '▲' : '▼'}</span>
                      </Button>
                      <Button size="sm" square title="单独打开" style={{ marginRight: '3px' }} onClick={maximize}>
                        <span style={{ transform: 'translateY(-1px)' }}>⌘</span>
                      </Button>
                    </>}
                    <Button size="sm" square title="关掉窗口" onClick={close}>
                      <span style={{ fontWeight: 'bold', transform: 'translateY(-1px)' }}>X</span>
                    </Button>
                  </span>
                </div>
              </WindowHeader>
              <WindowContent visible={visible}>
                {id === 'cestino' ? <CestinoBody message={message} advance={advance} /> : <WindowBody id={id} />}
              </WindowContent>
            </Window>
          </div>
        </Wrapper>
      </div>
    </Draggable>
  )
}
