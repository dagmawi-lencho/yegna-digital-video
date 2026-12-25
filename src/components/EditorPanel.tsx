import type {
  BrandColors,
  ExportMode,
  ExportQuality,
  LogoSettings,
  Product,
  TemplateData,
  TemplateId,
} from '../types'
import {
  DEFAULT_DATA,
  EXPORT_MODE_META,
  EXPORT_SIZES,
  TEMPLATE_META,
  newProduct,
} from '../types'

type Props = {
  template: TemplateId
  data: TemplateData
  quality: ExportQuality
  exportMode: ExportMode
  exporting: boolean
  exportProgress: number
  exportStatus: string
  onTemplateChange: (id: TemplateId) => void
  onChange: (data: TemplateData) => void
  onQualityChange: (q: ExportQuality) => void
  onExportModeChange: (m: ExportMode) => void
  onReplay: () => void
  onDownload: () => void
  onResetColors: () => void
  onResetSaved: () => void
}

export function EditorPanel({
  template,
  data,
  quality,
  exportMode,
  exporting,
  exportProgress,
  exportStatus,
  onTemplateChange,
  onChange,
  onQualityChange,
  onExportModeChange,
  onReplay,
  onDownload,
  onResetColors,
  onResetSaved,
}: Props) {
  const update = <K extends keyof TemplateData>(key: K, value: TemplateData[K]) => {
    onChange({ ...data, [key]: value })
  }

  const updateColor = (key: keyof BrandColors, value: string) => {
    update('colors', { ...data.colors, [key]: value })
  }

  const updateLogo = (patch: Partial<LogoSettings>) => {
    update('logo', { ...DEFAULT_DATA.logo, ...data.logo, ...patch })
  }

  const updateProduct = (id: string, patch: Partial<Product>) => {
    update(
      'products',
      data.products.map((p) => (p.id === id ? { ...p, ...patch } : p)),
    )
  }

  const onFile = (file: File | undefined, apply: (url: string) => void) => {
    if (!file) return
    // Always data URL so images survive browser refresh
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') apply(reader.result)
    }
    reader.readAsDataURL(file)
  }

  return (
    <aside className="panel">
      <header>
        <p className="eyebrow">Motion template studio</p>
        <h1 className="brand-mark">Match the video</h1>
        <p className="lede">
          Grid, carousel, or cafe delivery promo — brand blues, Amharic titles, editable products.
          Cafe template includes scooter journey + store profile.
        </p>
      </header>

      <section className="panel-section">
        <h2 className="section-title">Template</h2>
        <div className="segmented">
          <button
            type="button"
            className={template === 'grid' ? 'active' : ''}
            onClick={() => onTemplateChange('grid')}
          >
            Grid
          </button>
          <button
            type="button"
            className={template === 'carousel' ? 'active' : ''}
            onClick={() => onTemplateChange('carousel')}
          >
            Carousel
          </button>
          <button
            type="button"
            className={template === 'cafe' ? 'active' : ''}
            onClick={() => onTemplateChange('cafe')}
          >
            Cafe
          </button>
        </div>
        <div className="chip-row">
          <button
            type="button"
            className="chip"
            onClick={() => update('headline', TEMPLATE_META.grid.defaultHeadline)}
          >
            Amharic grid title
          </button>
          <button
            type="button"
            className="chip"
            onClick={() => update('headline', TEMPLATE_META.carousel.defaultHeadline)}
          >
            Amharic offer title
          </button>
          <button
            type="button"
            className="chip"
            onClick={() => update('headline', TEMPLATE_META.cafe.defaultHeadline)}
          >
            Cafe title
          </button>
        </div>
      </section>

      <section className="panel-section">
        <h2 className="section-title">Copy</h2>
        <div className="field-grid">
          <div className="field">
            <label htmlFor="brandName">Brand name (outro text — saved)</label>
            <input
              id="brandName"
              value={data.brandName}
              onChange={(e) => update('brandName', e.target.value)}
            />
          </div>
          <div className="field">
            <label htmlFor="headline">Headline (line break = new line)</label>
            <textarea
              id="headline"
              rows={3}
              value={data.headline}
              onChange={(e) => update('headline', e.target.value)}
              placeholder={'ምርጡን\nለእናንተ'}
              spellCheck={false}
            />
            <p className="lede" style={{ margin: '0.35rem 0 0', fontSize: '0.75rem' }}>
              Press Enter for a new line (like HTML &lt;br&gt;). Example: line 1 “ምርጡን”, line 2
              “ለእናንተ”.
            </p>
          </div>
          {template === 'grid' ? (
            <div className="field">
              <label htmlFor="headlineSize">
                Title size ({data.headlineSize ?? 132}px)
              </label>
              <input
                id="headlineSize"
                type="range"
                min={60}
                max={200}
                step={2}
                value={data.headlineSize ?? 132}
                onChange={(e) => update('headlineSize', Number(e.target.value))}
              />
            </div>
          ) : null}
          <div className="field">
            <label htmlFor="currency">Currency label</label>
            <input
              id="currency"
              value={data.currency}
              onChange={(e) => update('currency', e.target.value)}
              placeholder="ብር / Birr"
            />
          </div>
        </div>
      </section>

      {template === 'cafe' ? (
        <section className="panel-section">
          <h2 className="section-title">Cafe / store profile</h2>
          <p className="lede" style={{ margin: '0 0 0.75rem', fontSize: '0.8rem' }}>
            Upload the café logo and name — shown as a store profile before food slides.
          </p>
          <div className="thumb-row">
            <div className="thumb">
              {data.cafeLogo ? <img src={data.cafeLogo} alt="" /> : 'Cafe'}
            </div>
            <div className="actions">
              <label className="btn btn-ghost file-btn">
                Upload cafe logo
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) =>
                    onFile(e.target.files?.[0], (url) => update('cafeLogo', url))
                  }
                />
              </label>
              {data.cafeLogo ? (
                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={() => update('cafeLogo', '')}
                >
                  Clear
                </button>
              ) : null}
            </div>
          </div>
          <div className="field">
            <label htmlFor="cafeName">Cafe name</label>
            <input
              id="cafeName"
              value={data.cafeName}
              onChange={(e) => update('cafeName', e.target.value)}
              placeholder="Blue Cup Café"
            />
          </div>
          <div className="field">
            <label htmlFor="cafeTagline">Cafe tagline</label>
            <input
              id="cafeTagline"
              value={data.cafeTagline}
              onChange={(e) => update('cafeTagline', e.target.value)}
              placeholder="Fresh · Fast · To your door"
            />
          </div>
        </section>
      ) : null}

      <section className="panel-section">
        <h2 className="section-title">Brand colors</h2>
        <div className="color-row">
          {(
            [
              ['deep', 'Deep'],
              ['ocean', 'Ocean'],
              ['bright', 'Bright'],
              ['sky', 'Sky'],
            ] as const
          ).map(([key, label]) => (
            <label key={key} className="color-swatch">
              <input
                type="color"
                value={data.colors[key]}
                onChange={(e) => updateColor(key, e.target.value)}
                aria-label={label}
              />
              <span>{label}</span>
              <span>{data.colors[key]}</span>
            </label>
          ))}
        </div>
        <button type="button" className="btn btn-ghost" onClick={onResetColors}>
          Reset favorite blues
        </button>
      </section>

      <section className="panel-section">
        <h2 className="section-title">End logo</h2>
        <p className="lede" style={{ margin: '0 0 0.75rem', fontSize: '0.8rem' }}>
          Auto-saves in this browser: logo, outro text, products, colors, and template.
        </p>
        <div className="thumb-row">
          <div className="thumb">
            {data.logo?.image ? <img src={data.logo.image} alt="" /> : 'Logo'}
          </div>
          <div className="actions">
            <label className="btn btn-ghost file-btn">
              Upload logo
              <input
                type="file"
                accept="image/*"
                onChange={(e) =>
                  onFile(e.target.files?.[0], (url) =>
                    updateLogo({ image: url, showName: true }),
                  )
                }
              />
            </label>
            {data.logo?.image ? (
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => updateLogo({ image: '' })}
              >
                Clear
              </button>
            ) : null}
          </div>
        </div>
        <div className="field">
          <label htmlFor="logoScale">Logo size ({data.logo?.scale ?? 100}%)</label>
          <input
            id="logoScale"
            type="range"
            min={50}
            max={180}
            value={data.logo?.scale ?? 100}
            onChange={(e) => updateLogo({ scale: Number(e.target.value) })}
          />
        </div>
        <div className="field">
          <label htmlFor="logoGap">Logo spacing ({data.logo?.gap ?? 28}px)</label>
          <input
            id="logoGap"
            type="range"
            min={8}
            max={80}
            value={data.logo?.gap ?? 28}
            onChange={(e) => updateLogo({ gap: Number(e.target.value) })}
          />
        </div>
        <label className="check-row">
          <input
            type="checkbox"
            checked={data.logo?.showName !== false}
            onChange={(e) => updateLogo({ showName: e.target.checked })}
          />
          Show brand name under logo
        </label>
        <label className="check-row">
          <input
            type="checkbox"
            checked={(data.logo?.fit ?? 'cover') === 'cover'}
            onChange={(e) =>
              updateLogo({ fit: e.target.checked ? 'cover' : 'contain' })
            }
          />
          Fill circle (crop edges to remove empty space)
        </label>
      </section>

      <section className="panel-section">
        <h2 className="section-title">Products ({data.products.length})</h2>
        {data.products.map((product, index) => (
          <div className="product-card-edit" key={product.id}>
            <header>
              <span>Product {index + 1}</span>
              <button
                type="button"
                className="btn btn-ghost"
                style={{ padding: '0.3rem 0.55rem', fontSize: '0.75rem' }}
                disabled={data.products.length <= 1}
                onClick={() =>
                  update(
                    'products',
                    data.products.filter((p) => p.id !== product.id),
                  )
                }
              >
                Remove
              </button>
            </header>
            <div className="thumb-row">
              <div className="thumb">
                {product.image ? <img src={product.image} alt="" /> : 'No image'}
              </div>
              <div className="actions">
                <label className="btn btn-ghost file-btn">
                  Upload image
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) =>
                      onFile(e.target.files?.[0], (url) =>
                        updateProduct(product.id, { image: url }),
                      )
                    }
                  />
                </label>
                {product.image ? (
                  <button
                    type="button"
                    className="btn btn-ghost"
                    onClick={() => updateProduct(product.id, { image: '' })}
                  >
                    Clear
                  </button>
                ) : null}
              </div>
            </div>
            <div className="field">
              <label>Name (Amharic / English)</label>
              <input
                value={product.name}
                onChange={(e) => updateProduct(product.id, { name: e.target.value })}
              />
            </div>
            <div className="field">
              <label>Price</label>
              <input
                value={product.price}
                onChange={(e) => updateProduct(product.id, { price: e.target.value })}
              />
            </div>
          </div>
        ))}
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => update('products', [...data.products, newProduct()])}
        >
          + Add product
        </button>
      </section>

      <section className="panel-section">
        <h2 className="section-title">Download MP4 video</h2>
        <div className="export-box">
          <div className="field">
            <label htmlFor="quality">Resolution (9:16)</label>
            <select
              id="quality"
              value={quality}
              onChange={(e) => onQualityChange(e.target.value as ExportQuality)}
              disabled={exporting}
            >
              {(Object.keys(EXPORT_SIZES) as ExportQuality[]).map((key) => (
                <option key={key} value={key}>
                  {EXPORT_SIZES[key].label} — {EXPORT_SIZES[key].width}×
                  {EXPORT_SIZES[key].height}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label htmlFor="exportMode">Export mode</label>
            <select
              id="exportMode"
              value={exportMode}
              onChange={(e) => onExportModeChange(e.target.value as ExportMode)}
              disabled={exporting}
            >
              {(Object.keys(EXPORT_MODE_META) as ExportMode[]).map((key) => (
                <option key={key} value={key}>
                  {EXPORT_MODE_META[key].label} — {EXPORT_MODE_META[key].hint}
                </option>
              ))}
            </select>
          </div>
          <div className="actions">
            <button
              type="button"
              className="btn btn-primary"
              onClick={onDownload}
              disabled={exporting}
            >
              {exporting ? 'Rendering MP4…' : 'Download MP4'}
            </button>
            <button type="button" className="btn btn-ghost" onClick={onReplay} disabled={exporting}>
              Replay
            </button>
          </div>
          {exporting ? (
            <>
              <div className="progress-line" style={{ width: '100%' }}>
                <span style={{ width: `${Math.round(exportProgress * 100)}%` }} />
              </div>
              <p className="export-status">{exportStatus}</p>
            </>
          ) : (
            <p className="lede" style={{ margin: 0, fontSize: '0.8rem' }}>
              Use <strong>Chrome</strong>. Start with <strong>Draft + 720p</strong> (most reliable).
              For final TikTok post: <strong>HD + 1080p</strong>. Watch the progress bar.
            </p>
          )}
          <button
            type="button"
            className="btn btn-ghost"
            style={{ marginTop: '0.75rem', width: '100%' }}
            onClick={onResetSaved}
            disabled={exporting}
          >
            Clear saved settings
          </button>
        </div>
      </section>
    </aside>
  )
}
