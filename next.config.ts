import type { NextConfig } from 'next'
import { base } from './lib/site'

const config: NextConfig = {
  output: 'export',
  basePath: base.slice(0, -1),
  trailingSlash: true,
  images: { unoptimized: true },
  // Bound worker memory while rendering image-heavy themes on CI and Windows.
  experimental: { cpus: 2 },
  poweredByHeader: false,
  devIndicators: false,
}
export default config
