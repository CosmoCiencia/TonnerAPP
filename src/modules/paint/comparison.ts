import type { PaintColor } from './palettes'

const WIDTH = 1080
const FOOTER = 168
const GAP = 6
const STRIPES = ['#ff7a00', '#ee1c25', '#a02a8e', '#0b5bd0']

const loadImage = (src: string) =>
  new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image()
    image.onload = () => resolve(image)
    image.onerror = () => reject(new Error('No se pudo armar la imagen.'))
    image.src = src
  })

function drawTag(context: CanvasRenderingContext2D, text: string, x: number, y: number) {
  context.font = "700 30px 'Manrope', sans-serif"
  const width = context.measureText(text).width + 44

  context.fillStyle = 'rgba(2, 11, 29, 0.74)'
  context.beginPath()
  // Los celulares viejos no saben dibujar esquinas redondas: ahí el letrero sale cuadrado.
  if (context.roundRect) context.roundRect(x, y, width, 56, 28)
  else context.rect(x, y, width, 56)
  context.fill()
  context.fillStyle = '#ffffff'
  context.fillText(text, x + 22, y + 29)
}

/** El antes y el después en una sola imagen, con el color usado y el logo de Tonner, lista para mandar. */
export async function buildComparison(beforeUrl: string, afterUrl: string, color: PaintColor) {
  const [before, after, logo] = await Promise.all([
    loadImage(beforeUrl),
    loadImage(afterUrl),
    loadImage('/brand/logo.webp'),
    document.fonts.load("700 30px 'Manrope'").catch(() => null),
    document.fonts.load("700 38px 'Sora'").catch(() => null),
  ])

  // Las fotos paradas van una al lado de la otra; las acostadas, una encima de la otra.
  const isSideBySide = after.naturalHeight >= after.naturalWidth
  const photoWidth = isSideBySide ? (WIDTH - GAP) / 2 : WIDTH
  const photoHeight = Math.round((photoWidth * after.naturalHeight) / after.naturalWidth)
  const photosHeight = isSideBySide ? photoHeight : photoHeight * 2 + GAP
  const second = isSideBySide ? { x: photoWidth + GAP, y: 0 } : { x: 0, y: photoHeight + GAP }

  const canvas = document.createElement('canvas')
  canvas.width = WIDTH
  canvas.height = photosHeight + FOOTER
  const context = canvas.getContext('2d')
  if (!context) throw new Error('No se pudo armar la imagen.')

  context.fillStyle = '#ffffff'
  context.fillRect(0, 0, canvas.width, canvas.height)
  context.textBaseline = 'middle'
  context.drawImage(before, 0, 0, photoWidth, photoHeight)
  context.drawImage(after, second.x, second.y, photoWidth, photoHeight)
  drawTag(context, 'Antes', 24, 24)
  drawTag(context, 'Después', second.x + 24, second.y + 24)

  STRIPES.forEach((stripe, index) => {
    context.fillStyle = stripe
    context.fillRect((WIDTH / STRIPES.length) * index, photosHeight, WIDTH / STRIPES.length, 10)
  })

  const middle = photosHeight + 10 + (FOOTER - 10) / 2
  context.fillStyle = color.hex
  context.beginPath()
  context.arc(86, middle, 46, 0, Math.PI * 2)
  context.fill()
  context.lineWidth = 3
  context.strokeStyle = 'rgba(21, 59, 120, 0.25)'
  context.stroke()

  const logoWidth = 250
  const logoHeight = (logoWidth * logo.naturalHeight) / logo.naturalWidth
  context.drawImage(logo, WIDTH - logoWidth - 36, middle - logoHeight / 2, logoWidth, logoHeight)

  const textWidth = WIDTH - 160 - logoWidth - 60
  context.fillStyle = '#143777'
  context.font = "700 38px 'Sora', 'Manrope', sans-serif"
  context.fillText(color.code || color.name, 160, middle - (color.code ? 22 : 0), textWidth)
  if (color.code) {
    context.fillStyle = '#3d5385'
    context.font = "600 30px 'Manrope', sans-serif"
    context.fillText(color.name, 160, middle + 26, textWidth)
  }

  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error('No se pudo armar la imagen.'))),
      'image/jpeg',
      0.9,
    )
  })
}
