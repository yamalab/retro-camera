/**
 * 写ルンです風フィルムカメラ エフェクトパイプライン
 * Canvas APIを使用してフィルム特有の味わい深い写真加工を施す
 */

/** 全エフェクトを順番に適用するメインパイプライン */
export function applyFilmEffect(canvas: HTMLCanvasElement): void {
  const ctx = canvas.getContext('2d')!
  const { width, height } = canvas

  // 1. 色調補正（写ルンです特有のカラー）
  applyColorCorrection(ctx, width, height)

  // 2. トーンカーブ適用
  applyToneCurve(ctx, width, height)

  // 3. ビネット（周辺減光）
  applyVignette(ctx, width, height)

  // 4. フィルムグレイン
  applyFilmGrain(ctx, width, height)

  // 5. 光漏れ（ライトリーク）
  applyLightLeak(ctx, width, height)

  // 6. 色収差
  applyChromaticAberration(ctx, width, height)

  // 7. ソフトフォーカス
  applySoftFocus(ctx, width, height)

  // 8. 日付スタンプ
  applyDateStamp(ctx, width, height)
}

/** 色調補正: 彩度を落とし、暖色シフト、コントラスト調整 */
function applyColorCorrection(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number
): void {
  const imageData = ctx.getImageData(0, 0, width, height)
  const data = imageData.data

  for (let i = 0; i < data.length; i += 4) {
    let r = data[i]
    let g = data[i + 1]
    let b = data[i + 2]

    // 彩度を落とす (0.65倍)
    const gray = 0.299 * r + 0.587 * g + 0.114 * b
    const saturationFactor = 0.65
    r = gray + (r - gray) * saturationFactor
    g = gray + (g - gray) * saturationFactor
    b = gray + (b - gray) * saturationFactor

    // 暖色シフト: アンバー寄り
    r = Math.min(255, r + 15)
    g = Math.min(255, g + 5)
    b = Math.max(0, b - 20)

    // コントラスト調整: シャドウを持ち上げ、ハイライトを抑制
    r = clampShadowHighlight(r)
    g = clampShadowHighlight(g)
    b = clampShadowHighlight(b)

    data[i] = r
    data[i + 1] = g
    data[i + 2] = b
  }

  ctx.putImageData(imageData, 0, 0)
}

/** シャドウ持ち上げ・ハイライト抑制 */
function clampShadowHighlight(value: number): number {
  // シャドウを持ち上げ (0→20)、ハイライトを抑制 (255→240)
  return 20 + (value / 255) * 220
}

/** トーンカーブ: フィルム風の柔らかいカーブ */
function applyToneCurve(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number
): void {
  const imageData = ctx.getImageData(0, 0, width, height)
  const data = imageData.data

  // ルックアップテーブルを事前生成
  const lut = new Uint8Array(256)
  for (let i = 0; i < 256; i++) {
    const normalized = i / 255
    // フィルム風カーブ: シャドウ浮かせ、ハイライト飽和
    const curved =
      0.08 + 0.82 * (1 - Math.pow(1 - normalized, 1.4))
    lut[i] = Math.round(Math.min(255, Math.max(0, curved * 255)))
  }

  for (let i = 0; i < data.length; i += 4) {
    data[i] = lut[data[i]]
    data[i + 1] = lut[data[i + 1]]
    data[i + 2] = lut[data[i + 2]]
  }

  ctx.putImageData(imageData, 0, 0)
}

/** ビネット: 周辺減光（写ルンです特有の強めのビネット） */
function applyVignette(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number
): void {
  const cx = width / 2
  const cy = height / 2
  const maxRadius = Math.sqrt(cx * cx + cy * cy)

  const gradient = ctx.createRadialGradient(cx, cy, maxRadius * 0.3, cx, cy, maxRadius)
  gradient.addColorStop(0, 'rgba(0, 0, 0, 0)')
  gradient.addColorStop(0.5, 'rgba(0, 0, 0, 0.15)')
  gradient.addColorStop(0.8, 'rgba(0, 0, 0, 0.4)')
  gradient.addColorStop(1, 'rgba(0, 0, 0, 0.65)')

  ctx.save()
  ctx.globalCompositeOperation = 'multiply'
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, width, height)
  ctx.restore()
}

/** フィルムグレイン: ランダムノイズオーバーレイ */
function applyFilmGrain(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number
): void {
  const grainCanvas = document.createElement('canvas')
  grainCanvas.width = width
  grainCanvas.height = height
  const grainCtx = grainCanvas.getContext('2d')!

  const imageData = grainCtx.createImageData(width, height)
  const data = imageData.data

  for (let i = 0; i < data.length; i += 4) {
    const noise = Math.random() * 60 + 98 // 98-158 range centered around 128
    data[i] = noise
    data[i + 1] = noise
    data[i + 2] = noise
    data[i + 3] = 40 // subtle opacity
  }

  grainCtx.putImageData(imageData, 0, 0)

  ctx.save()
  ctx.globalCompositeOperation = 'overlay'
  ctx.drawImage(grainCanvas, 0, 0)
  ctx.restore()
}

/** 光漏れ: ランダムな位置・色のグラデーション */
function applyLightLeak(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number
): void {
  const leakColors = [
    { r: 255, g: 120, b: 50 },  // オレンジ
    { r: 255, g: 60, b: 60 },   // 赤
    { r: 255, g: 200, b: 50 },  // 黄
    { r: 255, g: 150, b: 100 }, // 暖色ピンク
  ]

  // 1-2個の光漏れを生成
  const leakCount = Math.random() > 0.5 ? 2 : 1

  ctx.save()
  ctx.globalCompositeOperation = 'screen'

  for (let i = 0; i < leakCount; i++) {
    const color = leakColors[Math.floor(Math.random() * leakColors.length)]
    // 光漏れは主に端から来る
    const edge = Math.random()
    let x: number, y: number

    if (edge < 0.25) {
      x = Math.random() * width * 0.3
      y = Math.random() * height
    } else if (edge < 0.5) {
      x = width - Math.random() * width * 0.3
      y = Math.random() * height
    } else if (edge < 0.75) {
      x = Math.random() * width
      y = Math.random() * height * 0.3
    } else {
      x = Math.random() * width
      y = height - Math.random() * height * 0.3
    }

    const radius = Math.max(width, height) * (0.3 + Math.random() * 0.4)
    const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius)

    const alpha = 0.08 + Math.random() * 0.12
    gradient.addColorStop(0, `rgba(${color.r}, ${color.g}, ${color.b}, ${alpha})`)
    gradient.addColorStop(0.5, `rgba(${color.r}, ${color.g}, ${color.b}, ${alpha * 0.4})`)
    gradient.addColorStop(1, `rgba(${color.r}, ${color.g}, ${color.b}, 0)`)

    ctx.fillStyle = gradient
    ctx.fillRect(0, 0, width, height)
  }

  ctx.restore()
}

/** 色収差: R/G/Bチャンネルを微妙にずらす */
function applyChromaticAberration(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number
): void {
  const imageData = ctx.getImageData(0, 0, width, height)
  const original = new Uint8ClampedArray(imageData.data)
  const data = imageData.data
  const cx = width / 2
  const cy = height / 2
  const maxDist = Math.sqrt(cx * cx + cy * cy)
  const maxShift = 3 // max pixel shift

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = (y * width + x) * 4
      const dx = x - cx
      const dy = y - cy
      const dist = Math.sqrt(dx * dx + dy * dy) / maxDist
      const shift = Math.round(dist * dist * maxShift)

      if (shift > 0) {
        // Shift red channel outward
        const rX = Math.min(width - 1, Math.max(0, x + Math.sign(dx) * shift))
        const rY = Math.min(height - 1, Math.max(0, y + Math.sign(dy) * shift))
        const rIdx = (rY * width + rX) * 4
        data[idx] = original[rIdx] // R

        // Shift blue channel inward
        const bX = Math.min(width - 1, Math.max(0, x - Math.sign(dx) * shift))
        const bY = Math.min(height - 1, Math.max(0, y - Math.sign(dy) * shift))
        const bIdx = (bY * width + bX) * 4
        data[idx + 2] = original[bIdx + 2] // B

        // Green stays in place
      }
    }
  }

  ctx.putImageData(imageData, 0, 0)
}

/** ソフトフォーカス: 全体に微妙なぼかし + 周辺部はさらに強め */
function applySoftFocus(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number
): void {
  // 全体のわずかなソフトフォーカス
  const tempCanvas = document.createElement('canvas')
  tempCanvas.width = width
  tempCanvas.height = height
  const tempCtx = tempCanvas.getContext('2d')!

  // 現在の画像をコピー
  tempCtx.drawImage(ctx.canvas, 0, 0)

  // ぼかし版を作成
  ctx.save()
  ctx.filter = 'blur(0.8px)'
  ctx.globalAlpha = 0.4
  ctx.drawImage(tempCanvas, 0, 0)
  ctx.restore()
}

/** 日付スタンプ: 右下にオレンジ色で日付表示 */
function applyDateStamp(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number
): void {
  const now = new Date()
  const year = String(now.getFullYear()).slice(-2)
  const month = String(now.getMonth() + 1).padStart(2, ' ')
  const day = String(now.getDate()).padStart(2, ' ')
  const dateStr = `'${year} ${month} ${day}`

  const fontSize = Math.max(14, Math.round(width * 0.04))

  ctx.save()

  // 微妙なボケ感を出すためにshadowで光滲みを再現
  ctx.shadowColor = 'rgba(255, 140, 0, 0.8)'
  ctx.shadowBlur = 2

  ctx.font = `${fontSize}px 'Share Tech Mono', 'Courier New', monospace`
  ctx.fillStyle = 'rgba(255, 140, 0, 0.85)'
  ctx.textAlign = 'right'
  ctx.textBaseline = 'bottom'

  const x = width - fontSize * 0.8
  const y = height - fontSize * 0.6

  ctx.fillText(dateStr, x, y)
  ctx.restore()
}
