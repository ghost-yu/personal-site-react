// Digital Garden link previews. Use the original tooltip layout and timing,
// reading local HTML without executing the target page's scripts or changing history.
(() => {
  const box = document.getElementById('tooltip-wrapper')
  const content = document.getElementById('tooltip-content')
  const folder = new URL('.', document.currentScript.src)
  const base = new URL('../../', folder).pathname
  const cache = new Map()
  let hideTimer, clearTimer, current

  function position(anchor) {
    const rect = Array.from(anchor.getClientRects()).at(-1)
    if (!rect) return
    const width = document.documentElement.clientWidth
    const height = innerHeight
    let top = height - rect.bottom >= box.offsetHeight + 12
      ? rect.bottom + 12 : rect.top - box.offsetHeight - 12
    let left = width - rect.right >= box.offsetWidth + 12
      ? rect.right + 12 : rect.left - box.offsetWidth - 12
    top = Math.max(10, Math.min(top, height - box.offsetHeight - 10))
    left = Math.max(10, Math.min(left, width - box.offsetWidth - 10))
    box.style.top = top + 'px'
    box.style.left = left + 'px'
  }

  function keep() {
    clearTimeout(hideTimer)
    clearTimeout(clearTimer)
  }
  function hide() {
    hideTimer = setTimeout(() => {
      current = null
      box.style.opacity = '0'
      clearTimer = setTimeout(() => {
        content.replaceChildren()
        box.style.display = 'none'
      }, 101)
    }, 100)
  }

  async function preview(target) {
    const path = target.pathname
    if (path === base || path === base + 'life/') {
      const cards = await fetch(new URL('previews.json', folder)).then(r => r.json())
      return cards[path]
    }
    if (/\.(?:pdf|png|jpg|jpeg|gif|webp|svg)$/i.test(path)) {
      const pdf = /\.pdf$/i.test(path)
      const node = document.createElement(pdf ? 'object' : 'img')
      if (pdf) {
        node.type = 'application/pdf'
        node.className = 'tooltip-pdf'
        node.data = target.href
      } else {
        node.src = target.href
        node.style.cssText = 'max-width:100%;height:auto;'
      }
      return node.outerHTML
    }
    const response = await fetch(target, {mode:'same-origin'})
    if (!response.ok) throw Error(response.statusText)
    const doc = new DOMParser().parseFromString(await response.text(), 'text/html')
    const region = doc.querySelector('.content') || doc.body
    region.querySelectorAll('script,noscript,link,style,template').forEach(n => n.remove())
    // Keep the original inline preview size. The interactive room sets its
    // viewport only when opened full-page.
    region.querySelector('svg#room')?.removeAttribute('viewBox')
    if (path.startsWith(base + 'academic/')) {
      // Match al-folio's copy_code.js markup in the static preview.
      for (const pre of region.querySelectorAll('.highlight pre')) {
        if (!pre.querySelector('code')) continue
        const wrapper = doc.createElement('div')
        wrapper.className = 'code-display-wrapper'
        pre.replaceWith(wrapper)
        wrapper.append(pre)
        wrapper.insertAdjacentHTML('beforeend', '<button class="copy" type="button" aria-label="Copy code to clipboard"><i class="fa-solid fa-clipboard"></i></button>')
      }
    }
    const h1 = doc.querySelector('h1')
    const heading = h1 ? '<div style="font-weight: bold; unicode-bidi: plaintext;">' + h1.innerHTML + '</div>' : ''
    for (const date of region.querySelectorAll('.human-date[data-date]')) {
      date.textContent = luxon.DateTime.fromISO(date.dataset.date).toFormat(TIMESTAMP_FORMAT)
    }
    return heading + region.innerHTML
  }

  async function show(event) {
    const anchor = event.currentTarget
    const target = new URL(anchor.href)
    if (target.origin !== location.origin || !target.pathname.startsWith(base)) return
    keep()
    current = anchor
    box.style.display = 'block'
    box.style.opacity = '0'
    position(anchor)
    const hash = target.hash.slice(1)
    target.hash = ''
    const key = target.href
    if (!cache.has(key)) cache.set(key, preview(target).catch(() => '<div>Preview not available for this file.</div>'))
    const html = await cache.get(key)
    if (current !== anchor) return
    content.innerHTML = html
    if (content.querySelector('[data-lucide]')) lucide.createIcons({attrs:{class:['svg-icon']}})
    box.scrollTop = 0
    setTimeout(() => {
      if (current !== anchor) return
      position(anchor)
      box.style.opacity = '1'
      if (hash) {
        const el = content.querySelector('#' + CSS.escape(decodeURIComponent(hash)))
        if (el) {
          el.classList.add('referred')
          el.scrollIntoView({behavior:'smooth'})
        }
      }
    }, 1)
  }

  window.addEventListener('load', () => {
    for (const a of document.querySelectorAll('.internal-link, .backlink-card a')) {
      a.addEventListener('mouseenter', show)
      a.addEventListener('mouseleave', hide)
    }
    box.addEventListener('mouseenter', keep)
    box.addEventListener('mouseleave', hide)
  })
})()
