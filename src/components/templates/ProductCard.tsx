import type { CSSProperties } from 'react'
import { accentForIndex, type BrandColors, type Product } from '../../types'

type Props = {
  product: Product
  index: number
  colors: BrandColors
  currency: string
  variant?: 'grid' | 'hero' | 'carousel'
  style?: CSSProperties
  className?: string
  active?: boolean
  /** 0…1 scrubbable pop for nested layers (image / labels) */
  pop?: number
}

export function ProductCard({
  product,
  index,
  colors,
  currency,
  variant = 'grid',
  style,
  className = '',
  active = false,
  pop = 1,
}: Props) {
  const accent = accentForIndex(colors, index)

  // Nested layer timing (image then labels) — scrubbable spring settle
  const imgT = Math.min(1, Math.max(0, (pop - 0.1) / 0.55))
  const labelT = Math.min(1, Math.max(0, (pop - 0.28) / 0.55))
  const imgOver = imgT < 1 ? Math.sin(imgT * Math.PI) * 0.1 : 0
  const imgScale = 0.4 + imgT * 0.6 + imgOver
  const imgY = (1 - imgT) * 36
  const labelY = (1 - labelT) * 48
  const labelScale = 0.55 + labelT * 0.45 + (labelT < 1 ? Math.sin(labelT * Math.PI) * 0.08 : 0)

  if (variant === 'carousel') {
    const nameT = Math.min(1, Math.max(0, pop / 0.45))
    const cImgT = Math.min(1, Math.max(0, (pop - 0.08) / 0.5))
    const cPriceT = Math.min(1, Math.max(0, (pop - 0.28) / 0.5))
    const imgBounce = cImgT < 1 ? Math.sin(cImgT * Math.PI) * 0.12 : 0

    return (
      <article
        className={`pcard pcard-carousel ${active ? 'is-active' : ''} ${className}`}
        style={
          {
            ...style,
            '--card-accent': colors.bright,
            '--card-ocean': colors.ocean,
            '--card-deep': colors.deep,
            '--card-sky': colors.sky,
          } as CSSProperties
        }
      >
        <header className="pcard-carousel-head">
          <h3
            className="pcard-name-top"
            style={{
              opacity: Math.min(1, nameT * 1.5),
              transform: `translateY(${(1 - nameT) * 28}px) scale(${0.88 + nameT * 0.12})`,
            }}
          >
            {product.name}
          </h3>
        </header>

        <div className="pcard-photo-frame">
          <div
            className="pcard-photo-stage"
            style={{
              opacity: Math.min(1, cImgT * 1.35),
              transform: `translateY(${(1 - cImgT) * 48}px) scale(${0.62 + cImgT * 0.38 + imgBounce})`,
            }}
          >
            <div className={`pcard-photo-float ${active ? 'is-live' : ''}`}>
              <div className="pcard-photo-halo" aria-hidden />
              <div className="pcard-photo-ring">
                <div className="pcard-photo-mat">
                  {product.image ? (
                    <img src={product.image} alt={product.name} />
                  ) : (
                    <div className="pcard-photo-empty" aria-hidden />
                  )}
                </div>
              </div>
              <span className="pcard-photo-gloss" aria-hidden />
            </div>
          </div>
        </div>

        <footer className="pcard-carousel-foot">
          <div
            className="pcard-price-carousel"
            style={{
              color: colors.bright,
              opacity: Math.min(1, cPriceT * 1.5),
              transform: `translateY(${(1 - cPriceT) * 32}px) scale(${0.72 + cPriceT * 0.38})`,
            }}
          >
            <span className="num">{product.price}</span>
            <span className="cur">{currency}</span>
          </div>
        </footer>
      </article>
    )
  }

  return (
    <article className={`pcard pcard-${variant} ${className}`} style={style}>
      <div
        className="pcard-media"
        style={{
          opacity: Math.min(1, imgT * 1.5),
          transform: `translateY(${imgY}px) scale(${imgScale})`,
        }}
      >
        {product.image ? (
          <img src={product.image} alt={product.name} />
        ) : (
          <div className="pcard-empty" aria-hidden />
        )}
      </div>

      <div
        className="pcard-labels"
        style={{
          opacity: Math.min(1, labelT * 1.6),
          transform: `translateY(${labelY}px) scale(${labelScale})`,
        }}
      >
        <div className="pcard-price" style={{ background: accent }}>
          <span className="num">{product.price}</span>
          <span className="cur">{currency}</span>
        </div>
        <div className="pcard-namebox">
          <span className="pcard-name" style={{ color: accent }}>
            {product.name}
          </span>
        </div>
      </div>
    </article>
  )
}
