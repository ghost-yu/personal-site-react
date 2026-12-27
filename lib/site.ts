// Only public paths belong here. No secrets are exposed to the client.
const prefix = (process.env.NEXT_PUBLIC_BASE_PATH || '').replace(/\/+$/, '')
if (!/^(?:\/[a-zA-Z0-9._-]+)*$/.test(prefix) || prefix.split('/').some(x => x === '.' || x === '..'))
  throw Error('Invalid NEXT_PUBLIC_BASE_PATH')

export const base = prefix + '/'
export const origin = new URL(process.env.NEXT_PUBLIC_SITE_ORIGIN || 'https://ghost-yu.github.io').origin
export const url = (path: string) => path.startsWith('/') && !path.startsWith('//') ? prefix + path : path
export const storageKey = (key: string) => prefix ? base + key : key
