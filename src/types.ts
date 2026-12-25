export type TemplateId = 'grid' | 'carousel' | 'cafe'

export type ExportQuality = '720' | '1080' | '2k'

/** Fast = quicker file; Quality = sharper TikTok-ready export */
export type ExportMode = 'fast' | 'quality'

export const EXPORT_MODE_META: Record<
  ExportMode,
  { label: string; hint: string }
> = {
  quality: {
    label: 'HD',
    hint: '15fps · sharp · normal speed',
  },
  fast: {
    label: 'Draft',
    hint: '10fps · fastest download',
  },
}

export type BrandColors = {
  deep: string
  ocean: string
  bright: string
  sky: string
}

export type Product = {
  id: string
  name: string
  price: string
  image: string
}

export type LogoSettings = {
  image: string
  scale: number
  gap: number
  showName: boolean
  /** cover = fill circle edge-to-edge; contain = keep full logo with small padding */
  fit: 'cover' | 'contain'
}

export type TemplateData = {
  brandName: string
  headline: string
  /** Grid template title size in px (stage coords) */
  headlineSize: number
  currency: string
  products: Product[]
  colors: BrandColors
  logo: LogoSettings
  /** Cafe promo template — store profile */
  cafeName: string
  cafeLogo: string
  cafeTagline: string
}

export const DEFAULT_COLORS: BrandColors = {
  deep: '#071E33',
  ocean: '#146A9C',
  bright: '#1E88E5',
  sky: '#5CC8FF',
}

let _id = 10
export function newProduct(partial?: Partial<Product>): Product {
  _id += 1
  return {
    id: String(_id),
    name: 'አዲስ ምርት',
    price: '00',
    image: '',
    ...partial,
  }
}

export const DEFAULT_DATA: TemplateData = {
  brandName: 'Yegna Delivery.',
  headline: 'ምርጡን\nለእናንተ',
  headlineSize: 132,
  currency: 'ብር',
  colors: DEFAULT_COLORS,
  logo: {
    // empty = SVG icon in circle; name text is rendered once below
    image: '',
    scale: 110,
    gap: 32,
    showName: true,
    fit: 'cover',
  },
  cafeName: 'Blue Cup Café',
  cafeLogo: '',
  cafeTagline: 'Fresh · Fast · To your door',
  products: [
    { id: '1', name: 'ሽንኩርት', price: '25', image: '' },
    { id: '2', name: 'ቲማቲም', price: '35', image: '' },
    { id: '3', name: 'ድንች', price: '25', image: '' },
    { id: '4', name: 'ፓፓያ', price: '53', image: '' },
  ],
}

/** Match source video lengths */
export const TEMPLATE_META: Record<
  TemplateId,
  { label: string; defaultHeadline: string; durationMs: number }
> = {
  grid: {
    label: 'Grid showcase',
    defaultHeadline: 'ምርጡን\nለእናንተ',
    durationMs: 15680,
  },
  carousel: {
    label: 'Carousel offer',
    defaultHeadline: 'ልዩ ቅናሽ!',
    durationMs: 19150,
  },
  cafe: {
    label: 'Cafe delivery',
    defaultHeadline: 'From café\nto you',
    durationMs: 18000,
  },
}

export const EXPORT_SIZES: Record<
  ExportQuality,
  { width: number; height: number; label: string; bitrate: number; bitrateQuality: number }
> = {
  '720': {
    width: 720,
    height: 1280,
    label: '720p',
    bitrate: 6_000_000,
    bitrateQuality: 10_000_000,
  },
  '1080': {
    width: 1080,
    height: 1920,
    label: '1080p',
    bitrate: 12_000_000,
    bitrateQuality: 20_000_000,
  },
  '2k': {
    width: 1440,
    height: 2560,
    label: '2K',
    bitrate: 18_000_000,
    bitrateQuality: 28_000_000,
  },
}

export function accentForIndex(colors: BrandColors, i: number): string {
  // Prefer vivid brand blues for price/name (avoid near-black deep first)
  const list = [colors.ocean, colors.bright, colors.deep, colors.sky]
  return list[i % list.length]
}
