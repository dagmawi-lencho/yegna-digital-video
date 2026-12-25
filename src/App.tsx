import { useEffect, useRef, useState } from 'react'
import { EditorPanel } from './components/EditorPanel'
import { PhonePreview, TemplateStage } from './components/PhonePreview'
import {
  clearStudioState,
  createInitialQuality,
  createInitialTemplateData,
  createInitialTemplateId,
  saveStudioState,
} from './lib/persist'
import { downloadBlob, recordTemplateVideo } from './lib/recordVideo'
import {
  DEFAULT_COLORS,
  DEFAULT_DATA,
  EXPORT_SIZES,
  TEMPLATE_META,
  type ExportMode,
  type ExportQuality,
  type TemplateData,
  type TemplateId,
} from './types'

export default function App() {
  const [template, setTemplate] = useState<TemplateId>(() => createInitialTemplateId())
  const [data, setData] = useState<TemplateData>(() => createInitialTemplateData())
  const [timeMs, setTimeMs] = useState(0)
  const [playing, setPlaying] = useState(true)
  const [quality, setQuality] = useState<ExportQuality>(() => createInitialQuality())
  // Default Draft so first download succeeds quickly; switch to HD for final
  const [exportMode, setExportMode] = useState<ExportMode>('fast')
  const [exporting, setExporting] = useState(false)
  const [exportProgress, setExportProgress] = useState(0)
  const [exportStatus, setExportStatus] = useState('')
  const [exportTimeMs, setExportTimeMs] = useState(0)
  const [exportTick, setExportTick] = useState(0)

  const exportStageRef = useRef<HTMLDivElement>(null)
  const exportResolveRef = useRef<(() => void) | null>(null)
  const pendingExportTime = useRef(0)
  const rafRef = useRef(0)
  const startRef = useRef(0)

  const durationMs = TEMPLATE_META[template].durationMs
  const exportSize = EXPORT_SIZES[quality]
  const exportScale = exportSize.width / 1080

  useEffect(() => {
    const root = document.documentElement
    root.style.setProperty('--brand-deep', data.colors.deep)
    root.style.setProperty('--brand-ocean', data.colors.ocean)
    root.style.setProperty('--brand-bright', data.colors.bright)
    root.style.setProperty('--brand-sky', data.colors.sky)
  }, [data.colors])

  // Auto-save full studio (logo, outro text, products, colors, template…)
  useEffect(() => {
    const id = window.setTimeout(() => {
      saveStudioState({ template, quality, data })
    }, 250)
    return () => window.clearTimeout(id)
  }, [template, quality, data])

  useEffect(() => {
    if (!playing || exporting) return
    startRef.current = performance.now() - (timeMs % durationMs)
    const tick = (now: number) => {
      setTimeMs((now - startRef.current) % durationMs)
      rafRef.current = requestAnimationFrame(tick)
    }
    rafRef.current = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafRef.current)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing, exporting, durationMs, template])

  useEffect(() => {
    if (!exportResolveRef.current) return
    const done = exportResolveRef.current
    exportResolveRef.current = null
    requestAnimationFrame(() => requestAnimationFrame(done))
  }, [exportTimeMs, exportTick])

  const replay = () => {
    setTimeMs(0)
    setPlaying(true)
  }

  const onTemplateChange = (id: TemplateId) => {
    setTemplate(id)
    setData((prev) => {
      const next = {
        ...prev,
        headline: TEMPLATE_META[id].defaultHeadline,
      }
      // Seed cafe-friendly menu names when opening Cafe template first time
      if (id === 'cafe' && !prev.cafeName) {
        next.cafeName = DEFAULT_DATA.cafeName
        next.cafeTagline = DEFAULT_DATA.cafeTagline
      }
      return next
    })
    setTimeMs(0)
    setPlaying(true)
  }

  const onResetSaved = () => {
    clearStudioState()
    setTemplate('grid')
    setQuality('720')
    setData({
      ...DEFAULT_DATA,
      colors: { ...DEFAULT_COLORS },
      logo: { ...DEFAULT_DATA.logo },
      cafeName: DEFAULT_DATA.cafeName,
      cafeLogo: '',
      cafeTagline: DEFAULT_DATA.cafeTagline,
      products: DEFAULT_DATA.products.map((p) => ({ ...p })),
    })
    setTimeMs(0)
    setPlaying(true)
    setExportStatus('Cleared saved settings')
  }

  const onDownload = async () => {
    const el = exportStageRef.current
    if (!el || exporting) return

    setExporting(true)
    setPlaying(false)
    setExportProgress(0)
    setExportStatus('Preparing export…')

    const setTime = (t: number) => {
      pendingExportTime.current = t
      setExportTimeMs(t)
      setExportTick((n) => n + 1)
    }

    const flush = () =>
      new Promise<void>((resolve) => {
        // Always clear any previous waiter so we never deadlock
        const prev = exportResolveRef.current
        if (prev) {
          exportResolveRef.current = null
          prev()
        }
        exportResolveRef.current = resolve
        setExportTick((n) => n + 1)
        // Safety: never hang more than 300ms on a paint
        window.setTimeout(() => {
          if (exportResolveRef.current === resolve) {
            exportResolveRef.current = null
            resolve()
          }
        }, 300)
      })

    try {
      const { blob, filename } = await recordTemplateVideo({
        element: el,
        quality,
        mode: exportMode,
        durationMs,
        setTime,
        flush,
        onProgress: (ratio, label) => {
          setExportProgress(ratio)
          setExportStatus(label)
        },
      })
      downloadBlob(blob, filename)
      setExportStatus(`Downloaded ${filename}`)
    } catch (err) {
      console.error(err)
      const msg = err instanceof Error ? err.message : 'Export failed'
      setExportStatus(`Download failed: ${msg}`)
      window.alert(`Download failed:\n${msg}\n\nTip: use Chrome + 720p + Draft mode, then try again.`)
    } finally {
      setExporting(false)
      setPlaying(true)
      setTimeMs(0)
      setExportTimeMs(0)
      exportResolveRef.current = null
    }
  }

  return (
    <div className="app-shell">
      <EditorPanel
        template={template}
        data={data}
        quality={quality}
        exportMode={exportMode}
        exporting={exporting}
        exportProgress={exportProgress}
        exportStatus={exportStatus}
        onTemplateChange={onTemplateChange}
        onChange={setData}
        onQualityChange={setQuality}
        onExportModeChange={setExportMode}
        onReplay={replay}
        onDownload={onDownload}
        onResetColors={() =>
          setData((prev) => ({ ...prev, colors: { ...DEFAULT_COLORS } }))
        }
        onResetSaved={onResetSaved}
      />

      <PhonePreview template={template} data={data} timeMs={timeMs} />

      <div className="export-mount" aria-hidden>
        <div
          ref={exportStageRef}
          style={{
            width: exportSize.width,
            height: exportSize.height,
            overflow: 'hidden',
            background: data.colors.deep,
          }}
        >
          <div
            style={{
              width: 1080,
              height: 1920,
              transform: `scale(${exportScale})`,
              transformOrigin: 'top left',
            }}
          >
            <TemplateStage
              template={template}
              data={data}
              timeMs={exporting ? exportTimeMs : 0}
            />
          </div>
        </div>
      </div>
    </div>
  )
}
