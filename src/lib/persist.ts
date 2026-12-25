import {
  DEFAULT_COLORS,
  DEFAULT_DATA,
  type ExportQuality,
  type LogoSettings,
  type Product,
  type TemplateData,
  type TemplateId,
} from '../types'

const STORAGE_KEY = 'yegna-motion-studio-v2'
const LEGACY_OUTRO_KEY = 'yegna-motion-outro-v1'

export type SavedStudioState = {
  template: TemplateId
  quality: ExportQuality
  data: TemplateData
}

function isLogoSettings(value: unknown): value is LogoSettings {
  if (!value || typeof value !== 'object') return false
  const v = value as Record<string, unknown>
  return (
    typeof v.image === 'string' &&
    typeof v.scale === 'number' &&
    typeof v.gap === 'number' &&
    typeof v.showName === 'boolean' &&
    (v.fit === 'cover' || v.fit === 'contain')
  )
}

function sanitizeProduct(raw: unknown, index: number): Product | null {
  if (!raw || typeof raw !== 'object') return null
  const p = raw as Record<string, unknown>
  if (typeof p.name !== 'string' || typeof p.price !== 'string') return null
  return {
    id: typeof p.id === 'string' ? p.id : `p-${index + 1}`,
    name: p.name,
    price: p.price,
    // Only keep persistable data URLs / http(s); drop dead blob: links
    image:
      typeof p.image === 'string' && !p.image.startsWith('blob:') ? p.image : '',
  }
}

function sanitizeData(raw: unknown): TemplateData | null {
  if (!raw || typeof raw !== 'object') return null
  const d = raw as Record<string, unknown>
  if (typeof d.brandName !== 'string' || typeof d.headline !== 'string') return null
  if (typeof d.currency !== 'string' || !isLogoSettings(d.logo)) return null
  if (!Array.isArray(d.products) || d.products.length < 1) return null

  const products = d.products
    .map((p, i) => sanitizeProduct(p, i))
    .filter((p): p is Product => Boolean(p))
  if (!products.length) return null

  const colors =
    d.colors && typeof d.colors === 'object'
      ? { ...DEFAULT_COLORS, ...(d.colors as object) }
      : { ...DEFAULT_COLORS }

  const headlineSizeRaw = Number(d.headlineSize)
  const headlineSize =
    Number.isFinite(headlineSizeRaw) && headlineSizeRaw > 0
      ? Math.min(200, Math.max(60, Math.round(headlineSizeRaw)))
      : DEFAULT_DATA.headlineSize

  return {
    brandName: d.brandName,
    headline: d.headline,
    headlineSize,
    currency: d.currency,
    cafeName: typeof d.cafeName === 'string' ? d.cafeName : DEFAULT_DATA.cafeName,
    cafeLogo:
      typeof d.cafeLogo === 'string' && !d.cafeLogo.startsWith('blob:')
        ? d.cafeLogo
        : '',
    cafeTagline:
      typeof d.cafeTagline === 'string' ? d.cafeTagline : DEFAULT_DATA.cafeTagline,
    colors: {
      deep: String((colors as { deep?: string }).deep || DEFAULT_COLORS.deep),
      ocean: String((colors as { ocean?: string }).ocean || DEFAULT_COLORS.ocean),
      bright: String((colors as { bright?: string }).bright || DEFAULT_COLORS.bright),
      sky: String((colors as { sky?: string }).sky || DEFAULT_COLORS.sky),
    },
    logo: {
      ...DEFAULT_DATA.logo,
      ...d.logo,
      image: d.logo.image.startsWith('blob:') ? '' : d.logo.image,
    },
    products,
  }
}

function loadLegacyOutro(): Partial<TemplateData> | null {
  try {
    const raw = localStorage.getItem(LEGACY_OUTRO_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as { brandName?: string; logo?: LogoSettings }
    if (typeof parsed.brandName !== 'string' || !isLogoSettings(parsed.logo)) return null
    return {
      brandName: parsed.brandName,
      logo: {
        ...DEFAULT_DATA.logo,
        ...parsed.logo,
        image: parsed.logo.image.startsWith('blob:') ? '' : parsed.logo.image,
      },
    }
  } catch {
    return null
  }
}

export function loadStudioState(): SavedStudioState | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as Partial<SavedStudioState>
    const data = sanitizeData(parsed.data)
    if (!data) return null
    const template: TemplateId =
      parsed.template === 'carousel' || parsed.template === 'cafe'
        ? parsed.template
        : 'grid'
    const quality =
      parsed.quality === '1080' || parsed.quality === '2k' || parsed.quality === '720'
        ? parsed.quality
        : '720'
    return { template, quality, data }
  } catch {
    return null
  }
}

export function saveStudioState(state: SavedStudioState) {
  try {
    const payload: SavedStudioState = {
      template: state.template,
      quality: state.quality,
      data: {
        ...state.data,
        colors: { ...state.data.colors },
        logo: {
          ...state.data.logo,
          image: state.data.logo.image.startsWith('blob:') ? '' : state.data.logo.image,
        },
        cafeLogo:
          typeof state.data.cafeLogo === 'string' &&
          !state.data.cafeLogo.startsWith('blob:')
            ? state.data.cafeLogo
            : '',
        products: state.data.products.map((p) => ({
          ...p,
          image: p.image.startsWith('blob:') ? '' : p.image,
        })),
      },
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload))
  } catch (err) {
    console.warn('Could not save studio settings (storage full?)', err)
  }
}

export function clearStudioState() {
  try {
    localStorage.removeItem(STORAGE_KEY)
    localStorage.removeItem(LEGACY_OUTRO_KEY)
  } catch {
    /* ignore */
  }
}

/** @deprecated — kept for App migration path */
export function saveOutroSettings(data: Pick<TemplateData, 'brandName' | 'logo'>) {
  const current = loadStudioState()
  const base = current?.data ?? { ...DEFAULT_DATA, products: DEFAULT_DATA.products.map((p) => ({ ...p })) }
  saveStudioState({
    template: current?.template ?? 'grid',
    quality: current?.quality ?? '720',
    data: {
      ...base,
      brandName: data.brandName,
      logo: data.logo,
    },
  })
}

export function createInitialTemplateData(): TemplateData {
  const saved = loadStudioState()
  if (saved) return saved.data

  const legacy = loadLegacyOutro()
  return {
    ...DEFAULT_DATA,
    colors: { ...DEFAULT_COLORS },
    logo: { ...DEFAULT_DATA.logo, ...(legacy?.logo ?? {}) },
    brandName: legacy?.brandName ?? DEFAULT_DATA.brandName,
    products: DEFAULT_DATA.products.map((p) => ({ ...p })),
  }
}

export function createInitialTemplateId(): TemplateId {
  const t = loadStudioState()?.template
  if (t === 'grid' || t === 'carousel' || t === 'cafe') return t
  return 'grid'
}

export function createInitialQuality(): ExportQuality {
  return loadStudioState()?.quality ?? '720'
}
