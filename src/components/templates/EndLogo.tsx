import { easeOutBack, easeOutExpo, outroRing } from '../../lib/motion'
import type { LogoSettings } from '../../types'

type Props = {
  brandName: string
  deep: string
  ocean: string
  bright: string
  logo: LogoSettings
  progress: number
  /** Extra sting rings / flash for grid outro */
  cinematic?: boolean
}

/**
 * Dead-center brand sting — logo + name locked to frame center (not footer).
 */
export function EndLogo({
  brandName,
  deep,
  ocean,
  bright,
  logo,
  progress,
  cinematic = false,
}: Props) {
  const scale = (logo?.scale ?? 100) / 100
  const gap = Math.min(logo?.gap ?? 28, 36) * scale
  const circleSize = 240 * scale
  const p = Math.max(0, Math.min(1, progress))

  const markT = Math.min(1, p / 0.36)
  const markEase = easeOutBack(markT, 1.55)
  const settle = markT > 0.72 ? 1 + Math.sin(((markT - 0.72) / 0.28) * Math.PI) * 0.045 : 1
  const markScale = (0.18 + markEase * 0.82) * settle

  const nameT = p < 0.28 ? 0 : Math.min(1, (p - 0.28) / 0.38)
  const nameEase = easeOutExpo(nameT)

  const flash = p < 0.16 ? Math.sin((p / 0.16) * Math.PI) * 0.5 : 0
  const ringA = outroRing(Math.min(1, p / 0.65))
  const ringB = outroRing(Math.min(1, Math.max(0, (p - 0.06) / 0.65)))
  const holdPulse = p > 0.55 ? 1 + Math.sin((p - 0.55) * Math.PI * 2) * 0.012 : 1

  if (p <= 0.01) return null

  const label = brandName.trim() || 'Yegna Delivery.'
  const rawImg = (logo?.image || '').trim()
  const isBundledWordmark =
    rawImg === '/yegna-logo.png' ||
    rawImg === '/yegna-icon.png' ||
    rawImg.endsWith('/yegna-logo.png') ||
    rawImg.endsWith('/yegna-icon.png')
  const iconSrc = isBundledWordmark ? '' : rawImg
  const hasCustomLogo = Boolean(iconSrc)
  const fit = logo?.fit === 'contain' ? 'contain' : 'cover'

  return (
    <div className={`end-scene is-on ${cinematic ? 'is-cinematic' : ''}`}>
      <div className="end-dots" aria-hidden />

      {cinematic ? (
        <div className="end-fx" aria-hidden>
          <div className="end-flash" style={{ opacity: flash }} />
          <div
            className="end-sting-ring"
            style={{
              borderColor: bright,
              opacity: ringA.opacity * 0.65,
              transform: `translate(-50%, -50%) scale(${ringA.scale})`,
            }}
          />
          <div
            className="end-sting-ring is-soft"
            style={{
              borderColor: ocean,
              opacity: ringB.opacity * 0.4,
              transform: `translate(-50%, -50%) scale(${ringB.scale})`,
            }}
          />
          <div
            className="end-glow"
            style={{
              opacity: Math.min(1, p * 1.5) * 0.5,
              background: `radial-gradient(circle, ${bright}66 0%, transparent 68%)`,
            }}
          />
        </div>
      ) : null}

      {/* True optical center of the 9:16 frame */}
      <div
        className="end-center"
        style={{ transform: `translate(-50%, -50%) scale(${holdPulse})` }}
      >
        <div className="end-logo" style={{ gap: `${gap}px` }}>
          <div
            className={`end-circle ${hasCustomLogo ? `has-photo ${fit}` : ''}`}
            style={{
              width: `${circleSize}px`,
              height: `${circleSize}px`,
              background: `linear-gradient(155deg, ${bright} 0%, ${ocean} 48%, ${deep} 100%)`,
              opacity: Math.min(1, markT * 1.6),
              transform: `scale(${markScale})`,
              boxShadow: `0 32px 64px ${deep}40, 0 0 0 5px ${bright}28`,
            }}
          >
            {hasCustomLogo ? (
              <img
                className="end-circle-img end-circle-photo"
                src={iconSrc}
                alt=""
                style={{ objectFit: fit }}
              />
            ) : (
              <span
                className="end-mark"
                style={{
                  WebkitMaskImage: `url(${import.meta.env.BASE_URL}yegna-mark-centered.png)`,
                  maskImage: `url(${import.meta.env.BASE_URL}yegna-mark-centered.png)`,
                }}
                aria-hidden
              />
            )}
          </div>

          {logo?.showName !== false ? (
            <div
              className="end-name"
              style={{
                color: deep,
                fontSize: `${52 * scale}px`,
                letterSpacing: '0.06em',
                opacity: nameEase,
                transform: `translateY(${(1 - nameEase) * 22}px) scale(${0.92 + nameEase * 0.08})`,
              }}
            >
              {label}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  )
}
