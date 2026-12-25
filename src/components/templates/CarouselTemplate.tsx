import type { CSSProperties } from 'react'
import {
  carouselFocusPop,
  carouselSlideEase,
  easeOutBack,
  titleDrop,
} from '../../lib/motion'
import { CAROUSEL_CARD, carouselTimeline } from '../../lib/timeline'
import type { TemplateData } from '../../types'
import { BrandWatermark } from './BrandWatermark'
import { EndLogo } from './EndLogo'
import { ProductCard } from './ProductCard'
import { StickerTitle } from './StickerTitle'

type Props = {
  data: TemplateData
  timeMs: number
}

export function CarouselTemplate({ data, timeMs }: Props) {
  const { colors, headline, brandName, products, currency, logo } = data
  const items = products.length ? products : []
  const n = Math.max(1, items.length)
  const tl = carouselTimeline(timeMs, n)

  const style = {
    '--c-deep': colors.deep,
    '--c-ocean': colors.ocean,
    '--c-bright': colors.bright,
    '--c-sky': colors.sky,
    '--stroke': colors.deep,
  } as CSSProperties

  const title = titleDrop(tl.titleProgress)
  const slideEase = carouselSlideEase(tl.slideLocal)
  // Smooth coverflow position: hold, then spring to next
  const floatIndex = tl.activeIndex + slideEase

  // First entrance of the whole deck
  const deckIn = tl.phase === 'main' ? Math.min(1, tl.local * 8) : 0
  const deckPop = easeOutBack(deckIn, 2)

  return (
    <div className="stage carousel-stage" style={style}>
      <div
        className="stage-bg"
        style={{
          backgroundImage: `url(${import.meta.env.BASE_URL}bg-carousel.jpg?v=5)`,
          transform: `scale(${tl.phase === 'intro' ? 1 + tl.local * 0.06 : 1.02})`,
        }}
      />

      {tl.phase !== 'end' ? <BrandWatermark opacity={0.11} /> : null}

      <div className={`scene-layer ${tl.phase === 'main' ? 'is-on' : ''}`}>
        <div className="title-slot title-slot-carousel">
          {tl.titleProgress > 0 && tl.titleProgress < 0.9 ? (
            <>
              <div
                className="title-trail"
                style={{
                  opacity: (1 - tl.titleProgress) * 0.4,
                  transform: `translateY(${title.y - 80}px) scale(${title.scale})`,
                  filter: `blur(${10 + title.blur}px)`,
                }}
                aria-hidden
              >
                <StickerTitle
                  text={headline}
                  deep={colors.deep}
                  ocean={colors.ocean}
                  bright={colors.sky}
                  fontSize={118}
                  className="sticker-title--carousel"
                />
              </div>
              <div
                className="title-trail"
                style={{
                  opacity: (1 - tl.titleProgress) * 0.55,
                  transform: `translateY(${title.y - 40}px) scale(${title.scale})`,
                  filter: `blur(${5 + title.blur * 0.5}px)`,
                }}
                aria-hidden
              >
                <StickerTitle
                  text={headline}
                  deep={colors.deep}
                  ocean={colors.ocean}
                  bright={colors.sky}
                  fontSize={118}
                  className="sticker-title--carousel"
                />
              </div>
            </>
          ) : null}

          <div
            className="title-fall"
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
              fontSize={118}
              className="sticker-title--carousel"
            />
          </div>
        </div>

        <div
          className="carousel-3d"
          style={{
            opacity: deckPop,
            transform: `scale(${0.7 + deckPop * 0.3}) translateY(${(1 - deckPop) * 80}px)`,
          }}
        >
          <div className="carousel-3d-inner">
            {items.map((product, i) => {
              let offset = i - floatIndex
              // wrap shortest path
              if (n > 2) {
                while (offset > n / 2) offset -= n
                while (offset < -n / 2) offset += n
              }
              const abs = Math.abs(offset)
              if (abs > 2.2) return null

              const isFront = abs < 0.5
              const focus = isFront
                ? carouselFocusPop(tl.slideLocal < 0.62 ? tl.slideLocal : 0.5)
                : { scale: 1, y: 0, opacity: 1 }

              // Coverflow geometry — stronger depth like original
              const x = offset * 370
              const rot = offset * -32
              const baseScale = isFront ? 1 : abs < 1.2 ? 0.78 : 0.62
              const opacity = isFront ? 1 : abs < 1.2 ? 0.88 : 0.38
              const z = isFront ? 40 : 10 - abs * 10
              const scale = baseScale * focus.scale
              const y = focus.y + abs * 18

              // Layer pop stronger when card is front
              const layerPop = isFront
                ? Math.min(1, 0.55 + tl.slideLocal * 0.9)
                : 0.75

              return (
                <div
                  key={product.id}
                  className={`carousel-3d-slot ${isFront ? 'is-front' : ''}`}
                  style={{
                    width: CAROUSEL_CARD.width,
                    opacity,
                    zIndex: Math.round(20 - abs * 5),
                    transform: `translate(-50%, -50%) translate3d(${x}px, ${y}px, ${z}px) rotateY(${rot}deg) scale(${scale})`,
                    filter: isFront ? undefined : `blur(${Math.min(2.5, abs * 0.9)}px)`,
                  }}
                >
                  <ProductCard
                    product={product}
                    index={i}
                    colors={colors}
                    currency={currency}
                    variant="carousel"
                    active={isFront}
                    pop={layerPop}
                  />
                </div>
              )
            })}
          </div>
        </div>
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
