import type { CSSProperties } from 'react'
import { splitHeadlineLines } from './StickerTitle'

type Props = {
  text: string
  deep: string
  ocean: string
  sky: string
  fontSize?: number
  className?: string
}

/**
 * Clean extruded title — layered shadows only (no -webkit-text-stroke ghost).
 */
export function ProTitle({
  text,
  deep,
  ocean,
  sky,
  fontSize = 128,
  className = '',
}: Props) {
  const lines = splitHeadlineLines(text)

  return (
    <div className={`pro-title ${className}`}>
      {lines.map((line, i) => (
        <span
          key={i}
          className="pro-title-line"
          style={
            {
              fontSize,
              '--pt-deep': deep,
              '--pt-ocean': ocean,
              '--pt-sky': sky,
            } as CSSProperties
          }
        >
          {line}
        </span>
      ))}
    </div>
  )
}
