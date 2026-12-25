import { getFontEmbedCSS, toCanvas } from 'html-to-image'
import { Muxer, ArrayBufferTarget } from 'mp4-muxer'
import type { ExportMode, ExportQuality } from '../types'
import { EXPORT_SIZES } from '../types'

function wait(ms: number) {
  return new Promise<void>((r) => setTimeout(r, ms))
}

async function withTimeout<T>(promise: Promise<T>, ms: number, label: string): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined
  try {
    return await Promise.race([
      promise,
      new Promise<T>((_, reject) => {
        timer = setTimeout(() => reject(new Error(label)), ms)
      }),
    ])
  } finally {
    if (timer) clearTimeout(timer)
  }
}

function canUseWebCodecs(): boolean {
  return typeof VideoEncoder !== 'undefined' && typeof VideoFrame !== 'undefined'
}

function even(n: number) {
  return Math.max(2, Math.round(n / 2) * 2)
}

function captureSize(
  width: number,
  height: number,
  quality: ExportQuality,
  mode: ExportMode,
) {
  if (mode === 'quality') return { cw: even(width), ch: even(height) }
  const scale = quality === '2k' ? 0.6 : quality === '1080' ? 0.75 : 0.9
  return { cw: even(width * scale), ch: even(height * scale) }
}

function fpsFor(_quality: ExportQuality, mode: ExportMode) {
  // 24fps HQ was too heavy / flaky on some GPUs — 15 is smooth + reliable
  return mode === 'quality' ? 15 : 10
}

function filenameMp4(label: string, mode: string) {
  return `yegna-template-${label}-${mode}.mp4`
}

function filenameWebm(label: string, mode: string) {
  return `yegna-template-${label}-${mode}.webm`
}

export type RecordOptions = {
  element: HTMLElement
  quality: ExportQuality
  mode?: ExportMode
  durationMs: number
  fps?: number
  onProgress?: (ratio: number, label: string) => void
  setTime: (timeMs: number) => void
  flush: () => Promise<void>
}

async function captureFrame(
  element: HTMLElement,
  width: number,
  height: number,
  fontEmbedCSS?: string,
): Promise<HTMLCanvasElement> {
  return toCanvas(element, {
    width,
    height,
    pixelRatio: 1,
    cacheBust: false,
    backgroundColor: '#071E33',
    ...(fontEmbedCSS ? { fontEmbedCSS } : { preferredFontFormat: 'woff2' as const }),
  })
}

async function parkElement(element: HTMLElement) {
  const prev = {
    position: element.style.position,
    left: element.style.left,
    top: element.style.top,
    opacity: element.style.opacity,
    zIndex: element.style.zIndex,
    pointerEvents: element.style.pointerEvents,
    transform: element.style.transform,
  }
  element.style.position = 'fixed'
  element.style.left = '0'
  element.style.top = '0'
  element.style.opacity = '1'
  element.style.visibility = 'visible'
  element.style.zIndex = '2147483646'
  element.style.pointerEvents = 'none'
  element.style.transform = 'none'
  element.classList.add('is-exporting')
  document.documentElement.classList.add('is-exporting')
  return () => {
    element.classList.remove('is-exporting')
    document.documentElement.classList.remove('is-exporting')
    element.style.position = prev.position
    element.style.left = prev.left
    element.style.top = prev.top
    element.style.opacity = prev.opacity
    element.style.visibility = ''
    element.style.zIndex = prev.zIndex
    element.style.pointerEvents = prev.pointerEvents
    element.style.transform = prev.transform
  }
}

async function paintFrame(
  timeMs: number,
  setTime: (t: number) => void,
  flush: () => Promise<void>,
) {
  setTime(timeMs)
  await withTimeout(flush(), 300, 'Frame paint timeout').catch(() => undefined)
}

async function pickEncoderConfig(
  width: number,
  height: number,
  bitrate: number,
  fps: number,
): Promise<VideoEncoderConfig> {
  const codecs = [
    'avc1.42001f', // baseline 3.1 — most compatible
    'avc1.420028', // baseline 4.0
    'avc1.4d001e', // main
    'avc1.64001f', // high
  ]
  const hwModes: HardwareAcceleration[] = ['prefer-hardware', 'prefer-software', 'no-preference']

  for (const codec of codecs) {
    for (const hardwareAcceleration of hwModes) {
      const config: VideoEncoderConfig = {
        codec,
        width,
        height,
        bitrate,
        framerate: fps,
        hardwareAcceleration,
      }
      try {
        const { supported } = await VideoEncoder.isConfigSupported(config)
        if (supported) return config
      } catch {
        /* try next */
      }
    }
  }

  // Last resort: smaller encode size (still drawn from full canvas via scale)
  const sw = even(Math.min(width, 720))
  const sh = even(Math.round((sw / width) * height))
  for (const hardwareAcceleration of hwModes) {
    const config: VideoEncoderConfig = {
      codec: 'avc1.42001f',
      width: sw,
      height: sh,
      bitrate: Math.min(bitrate, 8_000_000),
      framerate: fps,
      hardwareAcceleration,
    }
    try {
      const { supported } = await VideoEncoder.isConfigSupported(config)
      if (supported) return config
    } catch {
      /* continue */
    }
  }

  throw new Error('No H.264 encoder available. Use Chrome or Edge, then try 720p.')
}

async function recordMp4(opts: {
  element: HTMLElement
  durationMs: number
  fps: number
  width: number
  height: number
  bitrate: number
  label: string
  mode: ExportMode
  quality: ExportQuality
  fontEmbedCSS?: string
  setTime: (t: number) => void
  flush: () => Promise<void>
  onProgress?: (ratio: number, label: string) => void
}) {
  const {
    element,
    durationMs,
    fps,
    width,
    height,
    bitrate,
    label,
    mode,
    quality,
    fontEmbedCSS,
    setTime,
    flush,
    onProgress,
  } = opts

  onProgress?.(0.03, 'Checking video encoder…')
  const encConfig = await pickEncoderConfig(width, height, bitrate, fps)
  const outW = encConfig.width
  const outH = encConfig.height
  const { cw, ch } = captureSize(width, height, quality, mode)

  const frameCount = Math.max(2, Math.round((durationMs / 1000) * fps))
  const frameDurationUs = Math.round(1_000_000 / fps)

  const target = new ArrayBufferTarget()
  const muxer = new Muxer({
    target,
    video: {
      codec: 'avc',
      width: outW,
      height: outH,
      frameRate: fps,
    },
    fastStart: 'in-memory',
    firstTimestampBehavior: 'offset',
  })

  let encoderError: Error | null = null
  const encoder = new VideoEncoder({
    output: (chunk, meta) => muxer.addVideoChunk(chunk, meta),
    error: (e) => {
      encoderError = e instanceof Error ? e : new Error(String(e))
    },
  })

  try {
    encoder.configure(encConfig)
  } catch (e) {
    encoder.close()
    throw e instanceof Error ? e : new Error('Encoder configure failed')
  }

  const drawCanvas = document.createElement('canvas')
  drawCanvas.width = outW
  drawCanvas.height = outH
  const ctx = drawCanvas.getContext('2d', { alpha: false })
  if (!ctx) {
    encoder.close()
    throw new Error('Canvas not supported')
  }
  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = 'high'

  let lastSnap: HTMLCanvasElement | null = null
  const progressEvery = Math.max(1, Math.floor(frameCount / 50))

  try {
    for (let i = 0; i < frameCount; i++) {
      if (encoderError) throw encoderError
      while (encoder.encodeQueueSize > 6) {
        await wait(6)
        if (encoderError) throw encoderError
      }

      const timeMs = (i / (frameCount - 1)) * durationMs
      await paintFrame(timeMs, setTime, flush)

      if (i % progressEvery === 0 || i === frameCount - 1) {
        onProgress?.(
          (i + 1) / frameCount,
          `Rendering ${i + 1}/${frameCount} · ${label} · ${fps}fps`,
        )
      }

      try {
        const snap = await withTimeout(
          captureFrame(element, cw, ch, fontEmbedCSS),
          6000,
          `Frame ${i + 1} timed out`,
        )
        lastSnap = snap
        ctx.fillStyle = '#071E33'
        ctx.fillRect(0, 0, outW, outH)
        ctx.drawImage(snap, 0, 0, outW, outH)
      } catch (err) {
        console.warn('Frame capture issue', err)
        ctx.fillStyle = '#071E33'
        ctx.fillRect(0, 0, outW, outH)
        if (lastSnap) ctx.drawImage(lastSnap, 0, 0, outW, outH)
      }

      const frame = new VideoFrame(drawCanvas, {
        timestamp: i * frameDurationUs,
        duration: frameDurationUs,
      })
      encoder.encode(frame, { keyFrame: i % Math.max(1, fps) === 0 })
      frame.close()
    }

    await encoder.flush()
  } finally {
    try {
      if (encoder.state !== 'closed') encoder.close()
    } catch {
      /* ignore */
    }
  }

  if (encoderError) throw encoderError

  muxer.finalize()
  const buffer = target.buffer
  if (!buffer || buffer.byteLength < 2000) {
    throw new Error('MP4 file was empty')
  }

  return {
    blob: new Blob([buffer], { type: 'video/mp4' }),
    filename: filenameMp4(label, mode),
  }
}

/** Last-resort WebM with correct duration via forced frame pacing timestamps on canvas stream — still may vary; used only if MP4 fails. */
async function recordWebmFallback(opts: {
  element: HTMLElement
  durationMs: number
  fps: number
  width: number
  height: number
  bitrate: number
  label: string
  mode: ExportMode
  quality: ExportQuality
  fontEmbedCSS?: string
  setTime: (t: number) => void
  flush: () => Promise<void>
  onProgress?: (ratio: number, label: string) => void
}) {
  const {
    element,
    durationMs,
    fps,
    width,
    height,
    bitrate,
    label,
    mode,
    quality,
    fontEmbedCSS,
    setTime,
    flush,
    onProgress,
  } = opts

  const w = even(Math.min(width, 720))
  const h = even(Math.round((w / width) * height))
  const { cw, ch } = captureSize(w, h, quality, 'fast')
  const frameCount = Math.max(2, Math.round((durationMs / 1000) * fps))

  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d', { alpha: false })
  if (!ctx) throw new Error('Canvas not supported')

  // Build frames into a blob via WebM recorder BUT stamp each frame at fixed interval
  // by briefly waiting only the remainder of 1000/fps (cap wait) — duration stays ~real
  const mime = MediaRecorder.isTypeSupported('video/webm;codecs=vp9')
    ? 'video/webm;codecs=vp9'
    : MediaRecorder.isTypeSupported('video/webm;codecs=vp8')
      ? 'video/webm;codecs=vp8'
      : 'video/webm'

  const stream = canvas.captureStream(fps)
  const recorder = new MediaRecorder(stream, {
    mimeType: mime,
    videoBitsPerSecond: Math.min(bitrate, 8_000_000),
  })
  const chunks: BlobPart[] = []
  recorder.ondataavailable = (e) => {
    if (e.data.size) chunks.push(e.data)
  }
  const stopped = new Promise<Blob>((resolve, reject) => {
    recorder.onstop = () => {
      if (!chunks.length) reject(new Error('Empty recording'))
      else resolve(new Blob(chunks, { type: mime }))
    }
    recorder.onerror = () => reject(new Error('Recording failed'))
  })

  recorder.start(100)
  const frameInterval = 1000 / fps
  const start = performance.now()
  let lastSnap: HTMLCanvasElement | null = null

  for (let i = 0; i < frameCount; i++) {
    const timeMs = (i / (frameCount - 1)) * durationMs
    await paintFrame(timeMs, setTime, flush)
    onProgress?.((i + 1) / frameCount, `Fallback ${i + 1}/${frameCount} · WebM`)

    try {
      const snap = await withTimeout(captureFrame(element, cw, ch, fontEmbedCSS), 5000, 'timeout')
      lastSnap = snap
      ctx.fillStyle = '#071E33'
      ctx.fillRect(0, 0, w, h)
      ctx.drawImage(snap, 0, 0, w, h)
    } catch {
      ctx.fillStyle = '#071E33'
      ctx.fillRect(0, 0, w, h)
      if (lastSnap) ctx.drawImage(lastSnap, 0, 0, w, h)
    }

    // Pace to real-time so WebM duration ≈ video length (not hours of slow-mo)
    const target = start + (i + 1) * frameInterval
    const delay = target - performance.now()
    if (delay > 0) await wait(Math.min(delay, frameInterval))
  }

  await wait(100)
  recorder.stop()
  stream.getTracks().forEach((t) => t.stop())
  const blob = await withTimeout(stopped, 15000, 'Finalize timed out')
  return { blob, filename: filenameWebm(label, mode) }
}

export async function recordTemplateVideo({
  element,
  quality,
  mode = 'quality',
  durationMs,
  fps,
  onProgress,
  setTime,
  flush,
}: RecordOptions): Promise<{ blob: Blob; filename: string }> {
  const size = EXPORT_SIZES[quality]
  const width = size.width
  const height = size.height
  const bitrate = mode === 'quality' ? size.bitrateQuality : size.bitrate
  const label = size.label
  const resolvedFps = fps ?? fpsFor(quality, mode)
  const restore = await parkElement(element)

  try {
    await document.fonts.ready
    onProgress?.(0.01, 'Preparing download…')
    let fontEmbedCSS: string | undefined
    try {
      fontEmbedCSS = await withTimeout(getFontEmbedCSS(element), 6000, 'Font embed timed out')
    } catch {
      fontEmbedCSS = undefined
    }
    await wait(20)

    const shared = {
      element,
      durationMs,
      fps: resolvedFps,
      width,
      height,
      bitrate,
      label,
      mode,
      quality,
      fontEmbedCSS,
      setTime,
      flush,
      onProgress,
    }

    if (canUseWebCodecs()) {
      try {
        onProgress?.(0.02, `Encoding MP4 · ${label}`)
        return await recordMp4(shared)
      } catch (err) {
        console.warn('MP4 encode failed, trying WebM fallback', err)
        onProgress?.(0.02, 'MP4 failed — trying WebM fallback…')
      }
    }

    // If 1080/2k MP4 failed, retry MP4 at 720 before WebM
    if (canUseWebCodecs() && quality !== '720') {
      try {
        onProgress?.(0.02, 'Retrying MP4 at 720p…')
        const s720 = EXPORT_SIZES['720']
        return await recordMp4({
          ...shared,
          width: s720.width,
          height: s720.height,
          bitrate: s720.bitrateQuality,
          label: s720.label,
          quality: '720',
        })
      } catch (err) {
        console.warn('720p MP4 also failed', err)
      }
    }

    if (typeof MediaRecorder === 'undefined') {
      throw new Error('Download needs Chrome or Edge. Open http://localhost:5173 in Chrome.')
    }

    return await recordWebmFallback(shared)
  } finally {
    restore()
  }
}

export function downloadBlob(blob: Blob, filename: string) {
  if (blob.size < 1000) {
    throw new Error('File too small — export failed. Try Chrome + 720p + Draft mode.')
  }
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.rel = 'noopener'
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 5000)
}
