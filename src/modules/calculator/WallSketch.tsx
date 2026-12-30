import type { CSSProperties } from 'react'

const MAX_WIDTH = 216
const MAX_HEIGHT = 128
const MIN_WIDTH = 78
const MIN_HEIGHT = 44

type WallSketchProps = {
  height: number
  length: number
  areaLabel: string
  heightLabel: string
  lengthLabel: string
  isOpening: boolean
  isPainted: boolean
}

/** La pared con sus medidas: cambia de forma con lo que se escribe y se pinta al calcular. */
export default function WallSketch({
  height,
  length,
  areaLabel,
  heightLabel,
  lengthLabel,
  isOpening,
  isPainted,
}: WallSketchProps) {
  const ratio = height && length ? length / height : MAX_WIDTH / MAX_HEIGHT
  const scale = Math.min(MAX_WIDTH / ratio, MAX_HEIGHT)
  const style = {
    '--wall-width': `${Math.max(MIN_WIDTH, scale * ratio)}px`,
    '--wall-height': `${Math.max(MIN_HEIGHT, scale)}px`,
  } as CSSProperties

  return (
    <div
      className={`wall-sketch ${isPainted ? 'is-painted' : ''} ${isOpening ? 'is-opening' : ''}`}
      style={style}
      aria-hidden="true"
    >
      <div className="wall-sketch__height">
        <span>{heightLabel}</span>
      </div>
      <div className="wall-sketch__wall">
        <span className="wall-sketch__paint" />
        <strong>{areaLabel}</strong>
      </div>
      <div className="wall-sketch__length">
        <span>{lengthLabel}</span>
      </div>
    </div>
  )
}
