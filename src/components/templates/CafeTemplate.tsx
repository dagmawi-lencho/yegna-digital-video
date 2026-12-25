import type { CSSProperties } from 'react'
import { easeOutBack, titleDrop } from '../../lib/motion'
import { cafeTimeline } from '../../lib/timeline'
import type { TemplateData } from '../../types'
import { BrandWatermark } from './BrandWatermark'
import { DeliveryScooter } from './DeliveryScooter'
import { EndLogo } from './EndLogo'
import { splitHeadlineLines } from './StickerTitle'

type Props = {
  data: TemplateData
  timeMs: number
}

function clamp01(v: number) {
  return Math.min(1, Math.max(0, v))
}

export function CafeTemplate({ data, timeMs }: Props) {
  const {
    colors,
    headline,
    brandName,
    products,
    currency,
    logo,
    cafeName,
    cafeLogo,
    cafeTagline,
  } = data
  const items = products.length ? products : []
  const tl = cafeTimeline(timeMs, Math.max(1, items.length))

  const style = {
    '--c-deep': colors.deep,
    '--c-ocean': colors.ocean,
    '--c-bright': colors.bright,
    '--c-sky': colors.sky,
  } as CSSProperties

  const title = titleDrop(tl.titleProgress)
  const food = items[tl.foodIndex] ?? items[0]
  const foodIn = easeOutBack(clamp01(tl.foodLocal < 0.4 ? tl.foodLocal / 0.4 : 1), 1.65)
  const foodOut =
    tl.foodLocal > 0.82 ? clamp01((tl.foodLocal - 0.82) / 0.18) : 0

  const scooterX = -420 + tl.rideProgress * 1320
  const scooterBounce = Math.sin(tl.rideProgress * Math.PI * 7) * 8
  const storeIn = easeOutBack(tl.storeProgress, 1.55)
  const ctaIn = easeOutBack(tl.ctaProgress, 1.45)

  // Open-now “tap” cycle while store is up
  const tap =
    tl.phase === 'store' ? (Math.sin(tl.local * Math.PI * 6) + 1) / 2 : 0
  const tapScale = 1 - tap * 0.08
  const tapY = tap * 6

  return (
    <div className="stage cafe-stage" style={style}>
      <div className="cafe-bg" aria-hidden>
        <div className="cafe-bg-glow" />
        <div className="cafe-bg-orbs">
          <span style={{ background: colors.sky }} />
          <span style={{ background: colors.bright }} />
        </div>
        <div className="cafe-skyline">
          {Array.from({ length: 12 }).map((_, i) => (
            <span key={i} style={{ height: `${42 + ((i * 41) % 85)}%` }} />
          ))}
        </div>
        <div className="cafe-road">
          <div
            className="cafe-road-dash"
            style={{ backgroundPositionX: `${-tl.rideProgress * 480}px` }}
          />
        </div>
      </div>

      {tl.phase !== 'end' && tl.phase !== 'cta' ? (
        <BrandWatermark opacity={0.08} />
      ) : null}

      {tl.phase !== 'end' ? (
        <div className="cafe-layer is-on">
          {/* Intro + ride: single clean title (no sticker ghost duplicate) */}
          {(tl.phase === 'intro' || tl.phase === 'ride') && (
            <div
              className="cafe-top-title"
              style={{
                opacity: title.opacity,
                transform: `translateY(${title.y * 0.4}px) scale(${title.scale})`,
              }}
            >
              <h1 className="cafe-title">
                {splitHeadlineLines(headline).map((line, i) => (
                  <span key={i}>{line}</span>
                ))}
              </h1>
            </div>
          )}

          {/* Scooter — hide fully once store card is in */}
          {(tl.phase === 'intro' || tl.phase === 'ride') && (
            <div className="cafe-ride-stage">
              <div
                className="cafe-scooter-wrap"
                style={{
                  transform: `translate(${scooterX}px, ${scooterBounce}px) scale(${
                    tl.phase === 'intro' ? 0.8 + tl.local * 0.2 : 1
                  })`,
                }}
              >
                <DeliveryScooter
                  deep={colors.deep}
                  ocean={colors.ocean}
                  bright={colors.bright}
                  sky={colors.sky}
                  logoSrc={logo.image || `${import.meta.env.BASE_URL}yegna-mark-white.png`}
                />
              </div>
            </div>
          )}

          {/* Cafe profile — store phase only */}
          {tl.phase === 'store' ? (
            <div
              className="cafe-store-card"
              style={{
                opacity: Math.min(1, tl.storeProgress * 1.5),
                transform: `translate(-50%, -50%) scale(${0.78 + storeIn * 0.22}) translateY(${
                  (1 - storeIn) * 70
                }px)`,
              }}
            >
              <div className="cafe-store-ring" style={{ borderColor: colors.bright }}>
                {cafeLogo ? (
                  <img src={cafeLogo} alt="" />
                ) : (
                  <div className="cafe-store-fallback" style={{ background: colors.ocean }}>
                    {(cafeName || 'C').slice(0, 1).toUpperCase()}
                  </div>
                )}
              </div>
              <div className="cafe-store-meta">
                <h2>{cafeName || 'Your Café'}</h2>
                <p className="cafe-store-tag">{cafeTagline || 'Fresh food, fast delivery'}</p>
              </div>
              <div className="cafe-open-wrap">
                <span
                  className="cafe-tap-ring"
                  style={{
                    opacity: 0.15 + tap * 0.55,
                    transform: `scale(${0.85 + tap * 0.45})`,
                    borderColor: colors.bright,
                  }}
                />
                <button
                  type="button"
                  className="cafe-store-badge"
                  style={{
                    background: `linear-gradient(135deg, ${colors.bright}, ${colors.ocean})`,
                    transform: `translateY(${tapY}px) scale(${tapScale})`,
                    boxShadow:
                      tap > 0.55
                        ? `0 4px 0 ${colors.deep}`
                        : `0 12px 0 ${colors.deep}, 0 18px 28px rgba(7,30,51,0.35)`,
                  }}
                >
                  Open now
                </button>
                <span
                  className="cafe-tap-cursor"
                  aria-hidden
                  style={{
                    opacity: 0.4 + tap * 0.6,
                    transform: `translate(${12 + tap * 8}px, ${10 + tapY}px) scale(${
                      1 - tap * 0.12
                    })`,
                  }}
                />
              </div>
            </div>
          ) : null}

          {/* Food — photo locked in frame; name always below */}
          {tl.phase === 'menu' && food ? (
            <div className="cafe-food-stage">
              <p className="cafe-food-kicker" style={{ color: colors.sky }}>
                {cafeName || 'Menu'}
              </p>
              <div
                className="cafe-food-card"
                style={{
                  opacity: clamp01(foodIn * (1 - foodOut)),
                  transform: `translateX(${(1 - foodIn) * 180 - foodOut * 240}px) scale(${
                    0.9 + foodIn * 0.1
                  })`,
                }}
              >
                <div className="cafe-food-photo">
                  {food.image ? (
                    <img src={food.image} alt={food.name} />
                  ) : (
                    <div className="cafe-food-empty" style={{ background: colors.ocean }} />
                  )}
                </div>
                <div className="cafe-food-info">
                  <h3>{food.name}</h3>
                  <div className="cafe-food-price" style={{ color: colors.bright }}>
                    <span className="num">{food.price}</span>
                    <span className="cur">{currency}</span>
                  </div>
                </div>
              </div>
              <div className="cafe-food-dots">
                {items.map((p, i) => (
                  <span
                    key={p.id}
                    className={i === tl.foodIndex ? 'is-on' : ''}
                    style={{
                      background: i === tl.foodIndex ? colors.sky : 'rgba(255,255,255,0.22)',
                    }}
                  />
                ))}
              </div>
            </div>
          ) : null}

          {/* CTA — one headline + one clear line (no duplicate brand stack) */}
          {tl.phase === 'cta' ? (
            <div
              className="cafe-cta"
              style={{
                opacity: clamp01(tl.ctaProgress * 1.5),
                transform: `scale(${0.86 + ctaIn * 0.14})`,
              }}
            >
              <p className="cafe-cta-kicker">Order now</p>
              <h2 className="cafe-cta-title">
                {cafeName || 'Your café'}
                <span> with {brandName.replace(/\.$/, '')}</span>
              </h2>
              <div
                className="cafe-cta-pill"
                style={{
                  background: `linear-gradient(135deg, ${colors.bright}, ${colors.ocean})`,
                }}
              >
                Get delivery
              </div>
            </div>
          ) : null}
        </div>
      ) : null}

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
