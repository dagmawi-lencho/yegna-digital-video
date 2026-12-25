import { carouselSlideEase } from './motion'

export type GridPhase = 'intro' | 'grid' | 'hero' | 'end'

export type GridTimeline = {
  phase: GridPhase
  local: number
  heroIndex: number
  cardProgress: (index: number) => number
  logoProgress: number
  titleProgress: number
}

/**
 * Classic grid timing (matches liked export ~15.68s):
 * 0–0.9s    title + 4 cards pop
 * 0.9–2.9s  hold all four
 * 2.9–13.6s hero tour
 * 13.6–14s  brief grid
 * 14–15.68s end logo
 */
export function gridTimeline(timeMs: number, productCount: number): GridTimeline {
  const t = Math.max(0, timeMs)
  const n = Math.max(1, productCount)

  const POP_MS = 900
  const HOLD_MS = 2000
  const GRID_END = POP_MS + HOLD_MS // 2900
  const HERO_END = 13600
  const END_START = 14000

  if (t < POP_MS) {
    const local = t / POP_MS
    return {
      phase: 'grid',
      local,
      heroIndex: 0,
      cardProgress: (i) => {
        const start = (i % 4) * 0.12
        return Math.min(1, Math.max(0, (local - start) / 0.45))
      },
      logoProgress: 0,
      titleProgress: Math.min(1, t / 420),
    }
  }

  if (t < GRID_END) {
    return {
      phase: 'grid',
      local: 1,
      heroIndex: 0,
      cardProgress: () => 1,
      logoProgress: 0,
      titleProgress: 1,
    }
  }

  const heroStart = GRID_END
  if (t < HERO_END) {
    const heroDur = (HERO_END - heroStart) / n
    const elapsed = t - heroStart
    const heroIndex = Math.min(n - 1, Math.floor(elapsed / heroDur))
    const local = (elapsed - heroIndex * heroDur) / heroDur
    return {
      phase: 'hero',
      local,
      heroIndex,
      cardProgress: () => 1,
      logoProgress: 0,
      titleProgress: 1,
    }
  }

  if (t < END_START) {
    return {
      phase: 'grid',
      local: 1,
      heroIndex: 0,
      cardProgress: () => 1,
      logoProgress: 0,
      titleProgress: 1,
    }
  }

  return {
    phase: 'end',
    local: Math.min(1, (t - END_START) / 1680),
    heroIndex: 0,
    cardProgress: () => 1,
    logoProgress: Math.min(1, (t - END_START) / 700),
    titleProgress: 0,
  }
}

export type CarouselTimeline = {
  phase: 'intro' | 'main' | 'end'
  local: number
  activeIndex: number
  titleProgress: number
  logoProgress: number
  slideLocal: number
  floatIndex: number
}

/**
 * Timing from video_2026-08-06_17-12-18.mp4 (19.15s)
 */
export function carouselTimeline(timeMs: number, productCount: number): CarouselTimeline {
  const t = Math.max(0, timeMs)
  const n = Math.max(1, productCount)

  if (t < 900) {
    return {
      phase: 'intro',
      local: t / 900,
      activeIndex: 0,
      titleProgress: Math.min(1, t / 500),
      logoProgress: 0,
      slideLocal: 0,
      floatIndex: 0,
    }
  }

  const mainEnd = 16200
  if (t < mainEnd) {
    const mainT = t - 900
    const slot = (mainEnd - 900) / n
    const activeIndex = Math.min(n - 1, Math.floor(mainT / slot))
    const slideLocal = (mainT - activeIndex * slot) / slot
    const ease = carouselSlideEase(slideLocal)
    return {
      phase: 'main',
      local: mainT / (mainEnd - 900),
      activeIndex,
      titleProgress: 1,
      logoProgress: 0,
      slideLocal,
      floatIndex: activeIndex + ease,
    }
  }

  return {
    phase: 'end',
    local: Math.min(1, (t - mainEnd) / 2950),
    activeIndex: Math.max(0, n - 1),
    titleProgress: 0,
    logoProgress: Math.min(1, (t - mainEnd) / 800),
    slideLocal: 1,
    floatIndex: Math.max(0, n - 1),
  }
}

export type CafePhase = 'intro' | 'ride' | 'store' | 'menu' | 'cta' | 'end'

export type CafeTimeline = {
  phase: CafePhase
  local: number
  rideProgress: number
  storeProgress: number
  foodIndex: number
  foodLocal: number
  ctaProgress: number
  logoProgress: number
  titleProgress: number
}

/**
 * Cafe delivery promo (~18s)
 */
export function cafeTimeline(timeMs: number, productCount: number): CafeTimeline {
  const t = Math.max(0, timeMs)
  const n = Math.max(1, productCount)

  if (t < 1200) {
    return {
      phase: 'intro',
      local: t / 1200,
      rideProgress: 0,
      storeProgress: 0,
      foodIndex: 0,
      foodLocal: 0,
      ctaProgress: 0,
      logoProgress: 0,
      titleProgress: Math.min(1, t / 500),
    }
  }

  if (t < 4500) {
    const local = (t - 1200) / 3300
    return {
      phase: 'ride',
      local,
      rideProgress: local,
      storeProgress: 0,
      foodIndex: 0,
      foodLocal: 0,
      ctaProgress: 0,
      logoProgress: 0,
      titleProgress: 1,
    }
  }

  if (t < 7500) {
    const local = (t - 4500) / 3000
    return {
      phase: 'store',
      local,
      rideProgress: 1,
      storeProgress: Math.min(1, local / 0.35),
      foodIndex: 0,
      foodLocal: 0,
      ctaProgress: 0,
      logoProgress: 0,
      titleProgress: 1,
    }
  }

  if (t < 14500) {
    const menuT = t - 7500
    const slot = 7000 / n
    const foodIndex = Math.min(n - 1, Math.floor(menuT / slot))
    const foodLocal = (menuT - foodIndex * slot) / slot
    return {
      phase: 'menu',
      local: menuT / 7000,
      rideProgress: 1,
      storeProgress: 1,
      foodIndex,
      foodLocal,
      ctaProgress: 0,
      logoProgress: 0,
      titleProgress: 1,
    }
  }

  if (t < 16200) {
    const local = (t - 14500) / 1700
    return {
      phase: 'cta',
      local,
      rideProgress: 1,
      storeProgress: 1,
      foodIndex: Math.max(0, n - 1),
      foodLocal: 1,
      ctaProgress: Math.min(1, local / 0.4),
      logoProgress: 0,
      titleProgress: 1,
    }
  }

  return {
    phase: 'end',
    local: Math.min(1, (t - 16200) / 1800),
    rideProgress: 1,
    storeProgress: 1,
    foodIndex: 0,
    foodLocal: 1,
    ctaProgress: 1,
    logoProgress: Math.min(1, (t - 16200) / 700),
    titleProgress: 0,
  }
}

export const GRID_SLOTS_4 = [
  { left: 62, top: 448 },
  { left: 574, top: 448 },
  { left: 62, top: 1100 },
  { left: 574, top: 1100 },
] as const

export const GRID_CARD = { width: 444, height: 590 } as const
export const HERO_CARD = { width: 724, height: 998 } as const
export const CAROUSEL_CARD = { width: 626, height: 780 } as const
