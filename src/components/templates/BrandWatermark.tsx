type Props = {
  /** Overall strength of the mark (0–1) */
  opacity?: number
  brandName?: string
}

/**
 * One soft Yegna logo in the background — subtle copyright ownership mark.
 */
export function BrandWatermark({ opacity = 0.14 }: Props) {
  return (
    <div className="brand-watermark" style={{ opacity }} aria-hidden>
      <img
        className="brand-watermark-logo"
        src={`${import.meta.env.BASE_URL}yegna-mark-white.png`}
        alt=""
        draggable={false}
      />
    </div>
  )
}
