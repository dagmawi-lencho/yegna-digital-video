/** Scrubbable motion helpers — all driven by 0…1 progress, not CSS wall-clock. */

export function clamp(v: number, a = 0, b = 1) {
  return Math.min(b, Math.max(a, v))
}

export function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t
}

export function easeOutCubic(t: number) {
  const x = clamp(t)
  return 1 - (1 - x) ** 3
}

export function easeOutQuad(t: number) {
  const x = clamp(t)
  return 1 - (1 - x) * (1 - x)
}

export function easeInCubic(t: number) {
  const x = clamp(t)
  return x * x * x
}

/** Expo out — snappy pro-editor settle */
export function easeOutExpo(t: number) {
  const x = clamp(t)
  return x === 1 ? 1 : 1 - 2 ** (-10 * x)
}

/** Smooth in-out for camera moves */
export function easeInOutCubic(t: number) {
  const x = clamp(t)
  return x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2
}

/** Strong overshoot — ChipChip-style pop */
export function easeOutBack(t: number, overshoot = 1.85) {
  const x = clamp(t)
  const c1 = overshoot
  const c3 = c1 + 1
  return 1 + c3 * (x - 1) ** 3 + c1 * (x - 1) ** 2
}

/** Elastic settle used for card / title landings */
export function easeOutElastic(t: number) {
  const x = clamp(t)
  if (x === 0 || x === 1) return x
  const c4 = (2 * Math.PI) / 2.8
  return 2 ** (-9 * x) * Math.sin((x * 9 - 0.75) * c4) + 1
}

/**
 * Classic card pop — matches liked export energy
 */
export function cardPop(progress: number) {
  const p = clamp(progress)
  if (p <= 0) {
    return { scale: 0.18, y: 140, opacity: 0, rotate: -8, blur: 6 }
  }

  let scale: number
  let y: number
  let rotate: number

  if (p < 0.55) {
    const t = easeOutBack(p / 0.55, 2.2)
    scale = lerp(0.18, 1.14, t)
    y = lerp(140, -18, t)
    rotate = lerp(-8, 2, t)
  } else {
    const t = easeOutElastic((p - 0.55) / 0.45)
    scale = lerp(1.14, 1, t)
    y = lerp(-18, 0, t)
    rotate = lerp(2, 0, t)
  }

  const opacity = clamp(p / 0.18)
  const blur = lerp(6, 0, easeOutCubic(clamp(p / 0.35)))

  return { scale, y, opacity, rotate, blur }
}

/** Nested layer pops slightly after the card shell */
export function layerPop(progress: number, delay = 0.12) {
  return cardPop(clamp((progress - delay) / (1 - delay)))
}

/** Classic hero punch */
export function heroPunch(local: number) {
  const p = clamp(local)
  if (p < 0.22) {
    const t = easeOutBack(p / 0.22, 2.4)
    return {
      scale: lerp(0.42, 1.1, t),
      y: lerp(60, 0, t),
      opacity: clamp(p / 0.08),
      rotate: lerp(5, 0, t),
      shake: 0,
      blur: 0,
    }
  }
  if (p < 0.38) {
    const t = (p - 0.22) / 0.16
    return {
      scale: lerp(1.1, 1, easeOutCubic(t)),
      y: 0,
      opacity: 1,
      rotate: 0,
      shake: 0,
      blur: 0,
    }
  }
  const breath = Math.sin((p - 0.38) * Math.PI * 2.2) * 0.01
  return { scale: 1 + breath, y: 0, opacity: 1, rotate: 0, shake: 0, blur: 0 }
}

/** White flash / light hit at the start of a beat (0…1 local) */
export function impactFlash(local: number) {
  const p = clamp(local)
  if (p > 0.16) return 0
  return Math.sin((p / 0.16) * Math.PI) * (1 - p / 0.16) * 0.85
}

/** Soft anamorphic-style light streak */
export function lightSweep(local: number, speed = 1) {
  const p = clamp(local * speed)
  return {
    x: lerp(-130, 130, easeInOutCubic(p)),
    opacity: Math.sin(p * Math.PI) * 0.28,
  }
}

/** Directional motion blur strength from hero velocity */
export function opticalBlur(local: number, exitLocal = 0) {
  const inBlur = local < 0.18 ? (1 - local / 0.18) * 7 : 0
  const outBlur = exitLocal > 0 ? exitLocal * 8 : 0
  return Math.max(inBlur, outBlur)
}

/** Micro film-gate weave (optical, not jitter spam) */
export function filmWeave(timeMs: number, amount = 1) {
  const t = timeMs / 1000
  return {
    x: Math.sin(t * 9.7) * 0.55 * amount + Math.sin(t * 3.1) * 0.25 * amount,
    y: Math.cos(t * 7.3) * 0.4 * amount,
  }
}

/** Anamorphic horizontal flare opacity on impact */
export function anamorphicFlare(flash: number) {
  return clamp(flash) * 0.85
}

/** Camera push-in for hero focus */
export function cameraPush(local: number) {
  const p = clamp(local)
  if (p < 0.28) return lerp(1.05, 1, easeOutExpo(p / 0.28))
  return 1 + Math.sin((p - 0.28) * Math.PI * 1.1) * 0.004
}

/** Soft vignette pulse strength */
export function vignettePulse(phaseLocal: number) {
  return 0.55 + Math.sin(clamp(phaseLocal) * Math.PI * 1.5) * 0.05
}

/** Title settles smaller during hero so product owns the frame */
export function titleHeroSettle(inHero: boolean, heroLocal: number) {
  if (!inHero) return { scale: 1, y: 0, opacity: 1 }
  const t = easeOutExpo(clamp(heroLocal / 0.18))
  return {
    scale: lerp(1, 0.68, t),
    y: lerp(0, -48, t),
    opacity: lerp(1, 0.88, t),
  }
}

/** Grid “lock” pulse when all four cards are held */
export function gridLockPulse(local: number) {
  if (local < 0.95) return 1
  return 1 + Math.sin(local * Math.PI * 3) * 0.008
}

/** Hero card exits — whip out before next cut */
export function heroExit(local: number) {
  const p = clamp(local)
  if (p < 0.78) return { scale: 1, opacity: 1, y: 0, rotate: 0, blur: 0 }
  const t = easeInCubic((p - 0.78) / 0.22)
  return {
    scale: lerp(1, 0.78, t),
    opacity: lerp(1, 0, t),
    y: lerp(0, -90, t),
    rotate: lerp(0, -3, t),
    blur: lerp(0, 6, t),
  }
}

/** Price slam on hero focus */
export function priceSlam(pop: number) {
  const p = clamp(pop)
  if (p < 0.3) {
    const t = easeOutBack(p / 0.3, 2.2)
    return { scale: lerp(0.5, 1.12, t), y: lerp(16, -4, t) }
  }
  if (p < 0.5) {
    const t = easeOutExpo((p - 0.3) / 0.2)
    return { scale: lerp(1.12, 1, t), y: lerp(-4, 0, t) }
  }
  return { scale: 1, y: 0 }
}

/** Outro brand sting ring expand */
export function outroRing(progress: number) {
  const p = clamp(progress)
  return {
    scale: lerp(0.15, 2.6, easeOutExpo(p)),
    opacity: p < 0.12 ? p / 0.12 : lerp(0.9, 0, (p - 0.12) / 0.88),
  }
}

/** Carousel center-card pop when a slide becomes active */
export function carouselFocusPop(slideLocal: number) {
  const p = clamp(slideLocal)
  if (p < 0.32) {
    const t = easeOutBack(p / 0.32, 2.1)
    return {
      scale: lerp(0.78, 1.08, t),
      y: lerp(40, -10, t),
      opacity: 1,
    }
  }
  if (p < 0.5) {
    const t = easeOutCubic((p - 0.32) / 0.18)
    return { scale: lerp(1.08, 1, t), y: lerp(-10, 0, t), opacity: 1 }
  }
  const breath = Math.sin(p * Math.PI * 2) * 0.01
  return { scale: 1 + breath, y: breath * -16, opacity: 1 }
}

/** Smooth carousel offset with anticipation + overshoot between slides */
export function carouselSlideEase(slideLocal: number) {
  const p = clamp(slideLocal)
  if (p < 0.62) return 0
  return easeOutBack((p - 0.62) / 0.38, 1.55)
}

export function titleDrop(progress: number) {
  const p = clamp(progress)
  const e = easeOutBack(p, 1.9)
  return {
    y: lerp(-260, 0, e),
    scale: lerp(0.55, 1, e),
    opacity: clamp(p * 1.6),
    blur: lerp(12, 0, easeOutCubic(p)),
    skew: lerp(5, 0, easeOutCubic(p)),
  }
}
