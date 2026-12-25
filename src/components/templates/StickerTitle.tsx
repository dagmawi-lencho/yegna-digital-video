import type { CSSProperties } from 'react'

type Props = {
  text: string
  deep: string
  ocean: string
  bright: string
  className?: string
  fontSize?: number
}

/** Split headline into lines: Enter / \\n or HTML &lt;br&gt; */
export function splitHeadlineLines(text: string): string[] {
  return text
    .replace(/<br\s*\/?>/gi, '\n')
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
}

/** White fill + thick brand-color border (ChipChip style) */
export function StickerTitle({
  text,
  deep,
  ocean,
  bright: _bright,
  className = '',
  fontSize = 128,
}: Props) {
  const lines = splitHeadlineLines(text)
  // Border uses ocean (main brand), soft depth uses deep
  const border = ocean
  const depth = deep

  return (
    <div
      className={`sticker-title ${className}`}
      style={
        {
          '--t-border': border,
          '--t-depth': depth,
        } as CSSProperties
      }
    >
      {lines.map((line, i) => (
        <span
          key={i}
          className="sticker-line"
          style={{ fontSize, animationDelay: `${i * 90}ms` }}
        >
          <span className="sticker-border" aria-hidden>
            {line}
          </span>
          <span className="sticker-fill">{line}</span>
        </span>
      ))}
    </div>
  )
}
