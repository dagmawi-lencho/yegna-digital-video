import type { BrandColors } from '../../types'

type Props = {
  colors: BrandColors
  timeMs: number
  phase: 'intro' | 'grid' | 'hero' | 'end'
  flash: number
  sweepX: number
  sweepOpacity: number
  vignette: number
  cameraScale: number
  energy?: number
}

/**
 * Cinematic grade — grain, bloom, chromatic hit, designed light.
 */
export function GridFx({
  colors,
  timeMs,
  phase,
  flash,
  sweepX,
  sweepOpacity,
  vignette,
  cameraScale,
  energy = 1,
}: Props) {
  const t = timeMs / 1000
  const e = Math.max(0.3, Math.min(1, energy))
  const isHero = phase === 'hero'
  const grainShift = (timeMs / 40) % 100
  const chroma = flash * 3.2

  return (
    <div
      className="grid-fx"
      aria-hidden
      style={{ transform: `scale(${cameraScale})` }}
    >
      <div className="grid-fx-orbs">
        <span
          style={{
            background: `radial-gradient(circle, ${colors.sky} 0%, transparent 70%)`,
            opacity: (isHero ? 0.3 : 0.18) * e,
            transform: `translate(${Math.sin(t * 0.35) * 18}px, ${Math.cos(t * 0.28) * 14}px)`,
          }}
        />
        <span
          style={{
            background: `radial-gradient(circle, ${colors.bright} 0%, transparent 70%)`,
            opacity: (isHero ? 0.22 : 0.12) * e,
            transform: `translate(${Math.cos(t * 0.3) * 22}px, ${Math.sin(t * 0.32) * 16}px)`,
          }}
        />
      </div>

      <div
        className="grid-fx-keylight"
        style={{
          opacity: (isHero ? 0.58 : 0.38) * e,
          background: `radial-gradient(ellipse at 50% 0%, ${colors.bright}55 0%, transparent 58%)`,
        }}
      />

      {/* Soft bloom — hero only */}
      {isHero ? (
        <div
          className="grid-fx-bloom"
          style={{
            opacity: 0.22 + flash * 0.35,
            background: `radial-gradient(circle at 50% 48%, ${colors.sky}66 0%, ${colors.bright}33 35%, transparent 65%)`,
          }}
        />
      ) : null}

      <div
        className="grid-fx-sweep"
        style={{
          opacity: sweepOpacity * e,
          transform: `translateX(${sweepX}%) rotate(-12deg)`,
          background: `linear-gradient(90deg, transparent 0%, ${colors.sky}88 45%, #ffffffcc 50%, ${colors.sky}88 55%, transparent 100%)`,
        }}
      />

      {/* Impact flash */}
      <div
        className="grid-fx-flash"
        style={{
          opacity: flash * 0.48,
          background: `radial-gradient(circle at 50% 42%, #fff 0%, ${colors.sky}66 28%, transparent 62%)`,
        }}
      />

      {/* Anamorphic lens flare streak */}
      {flash > 0.03 ? (
        <div
          className="grid-fx-anamorphic"
          style={{
            opacity: flash * 0.75,
            background: `linear-gradient(90deg, transparent 0%, ${colors.sky}00 18%, ${colors.sky}aa 48%, #fff 50%, ${colors.bright}aa 52%, transparent 82%)`,
          }}
        />
      ) : null}

      {/* Chromatic aberration on impact — RGB split */}
      {flash > 0.02 ? (
        <div className="grid-fx-chroma" style={{ opacity: flash * 0.55 }}>
          <span
            className="r"
            style={{ transform: `translate(${-chroma}px, 0)` }}
          />
          <span
            className="b"
            style={{ transform: `translate(${chroma}px, 0)` }}
          />
        </div>
      ) : null}

      {/* Film contrast curve wash */}
      <div
        className="grid-fx-lut"
        style={{
          opacity: isHero ? 0.28 : 0.18,
        }}
      />

      {isHero ? <div className="grid-fx-dim" style={{ opacity: 0.2 }} /> : null}

      <div
        className="grid-fx-grain"
        style={{
          opacity: isHero ? 0.13 : 0.09,
          backgroundPosition: `${grainShift}% ${grainShift * 0.7}%`,
        }}
      />

      <div
        className="grid-fx-vignette"
        style={{
          opacity: vignette,
          boxShadow: `inset 0 0 ${isHero ? 240 : 180}px 60px rgba(3, 12, 22, ${
            0.62 + vignette * 0.2
          })`,
        }}
      />

      <div
        className="grid-fx-grade"
        style={{
          opacity: 0.24,
          background: `linear-gradient(180deg, ${colors.ocean}22 0%, transparent 35%, ${colors.deep}44 100%)`,
        }}
      />
    </div>
  )
}
