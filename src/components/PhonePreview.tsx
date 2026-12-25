import { useLayoutEffect, useRef, useState, type RefObject } from 'react'
import type { TemplateData, TemplateId } from '../types'
import { CafeTemplate } from './templates/CafeTemplate'
import { CarouselTemplate } from './templates/CarouselTemplate'
import { GridTemplate } from './templates/GridTemplate'

type Props = {
  template: TemplateId
  data: TemplateData
  timeMs: number
}

const BASE_W = 1080
const BASE_H = 1920

const TEMPLATE_HINT: Record<TemplateId, string> = {
  grid: 'Grid',
  carousel: 'Carousel',
  cafe: 'Cafe delivery',
}

export function TemplateStage({
  template,
  data,
  timeMs,
  stageRef,
}: {
  template: TemplateId
  data: TemplateData
  timeMs: number
  stageRef?: RefObject<HTMLDivElement | null>
}) {
  return (
    <div ref={stageRef}>
      {template === 'grid' ? (
        <GridTemplate data={data} timeMs={timeMs} />
      ) : template === 'carousel' ? (
        <CarouselTemplate data={data} timeMs={timeMs} />
      ) : (
        <CafeTemplate data={data} timeMs={timeMs} />
      )}
    </div>
  )
}

export function PhonePreview({ template, data, timeMs }: Props) {
  const frameRef = useRef<HTMLDivElement>(null)
  const [scale, setScale] = useState(0.333)

  useLayoutEffect(() => {
    const el = frameRef.current
    if (!el) return
    const update = () => {
      const sw = el.clientWidth / BASE_W
      const sh = el.clientHeight / BASE_H
      setScale(Math.min(sw, sh))
    }
    update()
    const ro = new ResizeObserver(update)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  return (
    <div className="preview-stage">
      <div className="phone-shell">
        <div className="phone-frame" ref={frameRef}>
          <div className="stage-scaler">
            <div
              style={{
                width: BASE_W,
                height: BASE_H,
                transform: `scale(${scale})`,
                transformOrigin: 'top left',
              }}
            >
              <TemplateStage template={template} data={data} timeMs={timeMs} />
            </div>
          </div>
        </div>
        <p className="hint">Exact 9:16 · {TEMPLATE_HINT[template]} · TikTok ready</p>
      </div>
    </div>
  )
}
