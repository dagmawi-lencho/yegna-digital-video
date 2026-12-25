type Props = {
  deep: string
  ocean: string
  bright: string
  sky: string
  logoSrc?: string
}

/** Stylized courier + scooter in brand blues (Envato-ad energy). */
export function DeliveryScooter({ deep, ocean, bright, sky, logoSrc }: Props) {
  return (
    <svg
      className="cafe-scooter"
      viewBox="0 0 420 280"
      width="420"
      height="280"
      aria-hidden
    >
      <defs>
        <linearGradient id="scootBody" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={sky} />
          <stop offset="55%" stopColor={bright} />
          <stop offset="100%" stopColor={ocean} />
        </linearGradient>
        <linearGradient id="scootShade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={deep} stopOpacity="0.15" />
          <stop offset="100%" stopColor={deep} stopOpacity="0.55" />
        </linearGradient>
      </defs>

      {/* Ground shadow */}
      <ellipse cx="210" cy="252" rx="150" ry="14" fill={deep} opacity="0.28" />

      {/* Rear wheel */}
      <circle cx="95" cy="210" r="42" fill={deep} />
      <circle cx="95" cy="210" r="28" fill={ocean} />
      <circle cx="95" cy="210" r="10" fill={sky} />

      {/* Front wheel */}
      <circle cx="330" cy="210" r="42" fill={deep} />
      <circle cx="330" cy="210" r="28" fill={ocean} />
      <circle cx="330" cy="210" r="10" fill={sky} />

      {/* Deck / body */}
      <path
        d="M78 188 C120 168, 180 160, 250 162 L300 164 C320 166, 340 178, 348 198 L300 198 C250 176, 160 178, 100 198 Z"
        fill="url(#scootBody)"
      />
      <path
        d="M78 188 C120 168, 180 160, 250 162 L300 164 C320 166, 340 178, 348 198 L300 198 C250 176, 160 178, 100 198 Z"
        fill="url(#scootShade)"
      />

      {/* Stem + handle */}
      <path
        d="M300 164 L318 95"
        stroke={deep}
        strokeWidth="10"
        strokeLinecap="round"
      />
      <path
        d="M292 92 H348"
        stroke={bright}
        strokeWidth="12"
        strokeLinecap="round"
      />

      {/* Delivery box with brand mark */}
      <rect x="128" y="78" width="96" height="78" rx="16" fill={deep} />
      <rect x="136" y="86" width="80" height="62" rx="12" fill={ocean} />
      {logoSrc ? (
        <image
          href={logoSrc}
          x="152"
          y="96"
          width="48"
          height="48"
          preserveAspectRatio="xMidYMid meet"
        />
      ) : (
        <circle cx="176" cy="117" r="18" fill={sky} opacity="0.95" />
      )}

      {/* Rider body */}
      <ellipse cx="214" cy="108" rx="22" ry="24" fill="#d7ebf8" />
      <circle cx="214" cy="78" r="26" fill="#f2d4b8" />
      {/* Helmet */}
      <path
        d="M188 78 C190 52, 238 52, 240 78 C240 96, 188 96, 188 78 Z"
        fill={bright}
      />
      <path
        d="M188 78 C190 68, 238 68, 240 78"
        fill={sky}
        opacity="0.5"
      />
      {/* Torso */}
      <path
        d="M188 108 C192 148, 236 148, 240 108 L228 160 L200 160 Z"
        fill={ocean}
      />
      {/* Arm to handle */}
      <path
        d="M236 120 C268 118, 300 108, 318 98"
        stroke="#f2d4b8"
        strokeWidth="14"
        strokeLinecap="round"
        fill="none"
      />
      {/* Legs */}
      <path
        d="M205 158 C198 190, 150 200, 130 198"
        stroke={deep}
        strokeWidth="16"
        strokeLinecap="round"
        fill="none"
      />
      <path
        d="M222 160 C230 188, 250 198, 270 196"
        stroke={deep}
        strokeWidth="16"
        strokeLinecap="round"
        fill="none"
      />

      {/* Motion dashes */}
      <g opacity="0.45" stroke={sky} strokeWidth="6" strokeLinecap="round">
        <line x1="20" y1="150" x2="52" y2="150" />
        <line x1="10" y1="172" x2="48" y2="172" />
        <line x1="28" y1="194" x2="58" y2="194" />
      </g>
    </svg>
  )
}
