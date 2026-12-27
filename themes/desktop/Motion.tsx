import { useEffect, useRef, useState, type MouseEvent as ReactMouseEvent, type PropsWithChildren } from 'react'

// Original react-tilt defaults from Simone's Computer. The legacy library
// calls findDOMNode, so track the same wrapper with a React ref instead.
export function Tilt({ children }: PropsWithChildren) {
  const wrapper = useRef<HTMLDivElement>(null)
  const rect = useRef<DOMRect | null>(null)
  const frame = useRef(0)
  const timer = useRef(0)

  useEffect(() => () => {
    cancelAnimationFrame(frame.current)
    window.clearTimeout(timer.current)
  }, [])

  function transition() {
    const el = wrapper.current!
    window.clearTimeout(timer.current)
    el.style.transition = '1000ms cubic-bezier(.03,.98,.52,.99)'
    timer.current = window.setTimeout(() => { el.style.transition = '' }, 1000)
  }
  function enter() {
    const el = wrapper.current!
    rect.current = el.getBoundingClientRect()
    transition()
  }
  function move({ clientX, clientY }: ReactMouseEvent) {
    const el = wrapper.current!
    const bounds = rect.current
    if (!bounds) return
    cancelAnimationFrame(frame.current)
    frame.current = requestAnimationFrame(() => {
      const x = Math.min(1, Math.max(0, (clientX - bounds.left) / el.offsetWidth))
      const y = Math.min(1, Math.max(0, (clientY - bounds.top) / el.offsetHeight))
      const pitch = (y * 35 - 17.5).toFixed(2)
      const yaw = (17.5 - x * 35).toFixed(2)
      el.style.transform = `perspective(1000px) rotateX(${pitch}deg) rotateY(${yaw}deg) scale3d(1.1, 1.1, 1.1)`
    })
  }
  function leave() {
    const el = wrapper.current!
    transition()
    cancelAnimationFrame(frame.current)
    frame.current = requestAnimationFrame(() => {
      el.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)'
    })
  }
  return <div ref={wrapper} onMouseEnter={enter} onMouseMove={move} onMouseLeave={leave}>{children}</div>
}

export function Draggable({ children, focus }: PropsWithChildren<{ focus: () => void }>) {
  const container = useRef<HTMLDivElement>(null)
  const [position, setPosition] = useState({ x: 0, y: 0 })
  const [active, setActive] = useState(false)
  const [moved, setMoved] = useState(false)
  const onFocus = useRef(focus)
  onFocus.current = focus

  useEffect(() => {
    const el = container.current!
    const handle = el.querySelector<HTMLElement>('.handle')!
    let origin: { x: number, y: number } | null = null
    let previous = { x: 0, y: 0 }
    let identifier: number | undefined

    function point(e: MouseEvent | TouchEvent) {
      return 'changedTouches' in e
        ? Array.from(e.changedTouches).find(touch => touch.identifier === identifier)
        : e
    }
    function start(e: MouseEvent | TouchEvent) {
      if (origin || (e.target as HTMLElement).closest('button') || ('button' in e && e.button !== 0)) return
      identifier = 'changedTouches' in e ? e.changedTouches[0]?.identifier : undefined
      const cursor = point(e)
      if (!cursor) return
      e.preventDefault()
      origin = { x: cursor.pageX - previous.x, y: cursor.pageY - previous.y }
      setActive(true)
      onFocus.current()
      document.addEventListener('mousemove', move)
      document.addEventListener('mouseup', stop)
      document.addEventListener('touchmove', move, { passive: false })
      document.addEventListener('touchend', stop)
      document.addEventListener('touchcancel', stop)
      window.addEventListener('blur', stop)
    }
    function move(e: MouseEvent | TouchEvent) {
      if (!origin) return
      const cursor = point(e)
      if (!cursor) return
      if (e.cancelable) e.preventDefault()
      previous = { x: cursor.pageX - origin.x, y: cursor.pageY - origin.y }
      setPosition(previous)
      setMoved(true)
    }
    function stop() {
      origin = null
      setActive(false)
      clear()
    }
    function clear() {
      document.removeEventListener('mousemove', move)
      document.removeEventListener('mouseup', stop)
      document.removeEventListener('touchmove', move)
      document.removeEventListener('touchend', stop)
      document.removeEventListener('touchcancel', stop)
      window.removeEventListener('blur', stop)
    }
    handle.addEventListener('mousedown', start)
    handle.addEventListener('touchstart', start, { passive: false })
    return () => {
      handle.removeEventListener('mousedown', start)
      handle.removeEventListener('touchstart', start)
      clear()
    }
  }, [])

  const classes = ['popup-window-container', 'react-draggable']
  if (active) classes.push('react-draggable-dragging')
  if (moved) classes.push('react-draggable-dragged')
  return <div ref={container} className={classes.join(' ')}
    style={{ touchAction: 'none', transform: `translate(${position.x}px, ${position.y}px)` }}>{children}</div>
}
