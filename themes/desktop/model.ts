// Adapted from Simone's Computer, © Simone Marzulli (MIT).
// See public/life/licenses/credits.txt for the original themes, icons and attribution.
import { storageKey, url } from '../../lib/site'
import profile from '../../.generated/desktop.json'
import messages from './cestino-messages.json'

export { profile }
export const cestinoMessages = messages.cestinoMessages
export const slots = ['platform', 'window', 'lanterns'] as const
export type Slot = typeof slots[number]
export type Fullscreen = Slot | 'credits'
export type WindowId = Fullscreen | 'cestino'
export type Screen = Fullscreen | 'desktop' | 'missing'
export const windows: WindowId[] = [...slots, 'credits', 'cestino']
export const life = url('/life/')
export const icon = (name: string) => life + 'static/icons/' + name

// Keep existing desktop settings at / and isolate previews on the same origin.
function preferences(session = false) {
  const storage = () => session ? window.sessionStorage : window.localStorage
  return {
    get(name: string) {
      try { return storage().getItem(storageKey(name)) } catch { return null }
    },
    set(name: string, value: number | boolean) {
      try { storage().setItem(storageKey(name), String(value)) } catch { /* Private browsing */ }
    },
  }
}

export const prefs = preferences()
export const session = preferences(true)

export function readScreen(): Screen {
  const hash = window.location.hash.slice(1).split(/[?#]/)[0] || ''
  let path: string
  try { path = decodeURI(hash).replace(/^\//, '').replace(/\/$/, '').toLowerCase() }
  catch { return 'missing' }
  if (!path) return 'desktop'
  if (path === 'credits') return path
  return slots.find(id => id === path) ?? 'missing'
}
