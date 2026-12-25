import type { CSSProperties } from 'react'
import { cardPop, heroPunch, titleDrop } from '../../lib/motion'
import { GRID_CARD, GRID_SLOTS_4, HERO_CARD, gridTimeline } from '../../lib/timeline'
import type { TemplateData } from '../../types'
import { BrandWatermark } from './BrandWatermark'
import { EndLogo } from './EndLogo'
import { ProductCard } from './ProductCard'
import { StickerTitle } from './StickerTitle'

type Props = {
  data: TemplateData
  timeMs: number
}

/**
 * Classic grid template — matches the liked export
 * (pattern bg, sticker title, glass cards, simple hero, clean outro).
 */
export function GridTemplate({ data, timeMs }: Props) {
  const { colors, headline, headlineSize, brandName, products, currency, logo } = data
  const items = products.length ? products : []
  const tl = gridTimeline(timeMs, Math.max(1, items.length))
  const useExact = items.length === 4

  const style = {
    '--c-deep': colors.deep,
    '--c-ocean': colors.ocean,
    '--c-bright': colors.bright,
    '--c-sky': colors.sky,
    '--stroke': colors.ocean,
  } as CSSProperties

  const showTitle = tl.phase !== 'end'
  const showMain = tl.phase === 'grid' || tl.phase === 'hero'
  const title = titleDrop(tl.titleProgress)
  const bgScale =
    tl.phase === 'grid' ? 1 + Math.sin(tl.local * Math.PI) * 0.015 : 1.02

  return (
    <div className="stage grid-stage" style={style}>
      <div
        className="stage-bg"
        style={{
          backgroundImage: `url(${import.meta.env.BASE_URL}bg-grid-pattern.jpg?v=5)`,
          transform: `scale(${bgScale})`,
        }}
      />

      {tl.phase !== 'end' ? <BrandWatermark opacity={0.12} /> : null}

      <div className={`scene-layer ${showMain ? 'is-on' : ''}`}>
        <div className="title-slot">
          {showTitle ? (
            <div
              style={{
                opacity: title.opacity,
                transform: `translateY(${title.y}px) scale(${title.scale}) skewX(${title.skew}deg)`,
                filter: title.blur > 0.2 ? `blur(${title.blur}px)` : undefined,
              }}
            >
              <StickerTitle
                text={headline}
                deep={colors.deep}
                ocean={colors.ocean}
                bright={colors.sky}
                fontSize={headlineSize || 132}
              />
            </div>
          ) : null}
        </div>

        {tl.phase === 'grid' ? (
          useExact ? (
            <div className="product-grid-exact">
              {items.map((product, i) => {
                const p = tl.cardProgress(i)
                const pop = cardPop(p)
                const slot = GRID_SLOTS_4[i]
                return (
                  <div
                    key={product.id}
                    className="grid-pop-slot"
                    style={{
                      position: 'absolute',
                      left: slot.left,
                      top: slot.top,
                      width: GRID_CARD.width,
                      height: GRID_CARD.height,
                      opacity: pop.opacity,
                      transform: `translateY(${pop.y}px) rotate(${pop.rotate}deg) scale(${pop.scale})`,
                      filter: pop.blur > 0.3 ? `blur(${pop.blur}px)` : undefined,
                      zIndex: 2 + i,
                      transformOrigin: '50% 80%',
                    }}
                  >
                    <ProductCard
                      product={product}
                      index={i}
                      colors={colors}
                      currency={currency}
                      variant="grid"
                      pop={p}
                      style={{ width: '100%', height: '100%' }}
                    />
                  </div>
                )
              })}
            </div>
          ) : (
            <div className={`product-grid-flow ${items.length === 1 ? 'cols-1' : ''}`}>
              {items.map((product, i) => {
                const p = tl.cardProgress(i)
                const pop = cardPop(p)
                return (
                  <div
                    key={product.id}
                    style={{
                      opacity: pop.opacity,
                      transform: `translateY(${pop.y}px) rotate(${pop.rotate}deg) scale(${pop.scale})`,
                      filter: pop.blur > 0.3 ? `blur(${pop.blur}px)` : undefined,
                      transformOrigin: '50% 80%',
                    }}
                  >
                    <ProductCard
                      product={product}
                      index={i}
                      colors={colors}
                      currency={currency}
                      variant="grid"
                      pop={p}
                    />
                  </div>
                )
              })}
            </div>
          )
        ) : null}

        {tl.phase === 'hero' ? (
          <div className="hero-stage">
            {items.map((product, i) => {
              const offset = i - tl.heroIndex
              const isActive = offset === 0
              if (Math.abs(offset) > 1) return null

              const punch = isActive
                ? heroPunch(tl.local)
                : {
                    scale: 0.36,
                    y: 0,
                    opacity: 0.28,
                    rotate: 0,
                    shake: 0,
                    blur: 0,
                  }

              if (isActive) {
                return (
                  <div
                    key={product.id}
                    className="hero-pop-slot is-center"
                    style={{
                      width: HERO_CARD.width,
                      height: HERO_CARD.height,
                      opacity: punch.opacity,
                      transform: `translate(${punch.shake || 0}px, ${punch.y || 0}px) scale(${punch.scale})`,
                    }}
                  >
                    <ProductCard
                      product={product}
                      index={i}
                      colors={colors}
                      currency={currency}
                      variant="hero"
                      pop={Math.min(1, tl.local * 2.2)}
                    />
                  </div>
                )
              }

              return (
                <div
                  key={product.id}
                  className="hero-pop-slot is-side"
                  style={{
                    width: HERO_CARD.width,
                    height: HERO_CARD.height,
                    opacity: punch.opacity,
                    left: offset < 0 ? '-42%' : 'auto',
                    right: offset > 0 ? '-42%' : 'auto',
                    top: '54%',
                    transform: `translateY(-50%) scale(${punch.scale})`,
                    filter: 'blur(2px)',
                    zIndex: 1,
                  }}
                >
                  <ProductCard
                    product={product}
                    index={i}
                    colors={colors}
                    currency={currency}
                    variant="hero"
                    pop={0.85}
                  />
                </div>
              )
            })}
          </div>
        ) : null}
      </div>

      {tl.phase === 'end' ? (
        <EndLogo
          brandName={brandName}
          deep={colors.deep}
          ocean={colors.ocean}
          bright={colors.bright}
          logo={logo}
          progress={tl.logoProgress}
        />
      ) : null}
    </div>
  )
}
