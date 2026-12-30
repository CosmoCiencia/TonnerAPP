import { useEffect, useRef, useState, type CSSProperties, type ChangeEvent } from 'react'
import { Camera, Images } from 'lucide-react'

import { TONNER_LINES, type TonnerLineKey } from '../../data/tonnerLines'
import { useAppContent } from '../../services/appContent'
import { useLoaded } from '../../services/useLoaded'
import { paintPhoto } from './paintApi'
import PaintCompare from './PaintCompare'
import { getPaintPalettes } from './paintColors'
import type { PaintColor } from './palettes'

const LOADING_COLOR: PaintColor = { name: 'Cargando colores', code: '', hex: '#ffffff' }

export default function PaintScreen() {
  const appContent = useAppContent()
  const cameraInputRef = useRef<HTMLInputElement | null>(null)
  const galleryInputRef = useRef<HTMLInputElement | null>(null)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [resultUrl, setResultUrl] = useState<string | null>(null)
  const [activeMaterialKey, setActiveMaterialKey] = useState<TonnerLineKey>('arquitectonica')
  const [pickedColor, setPickedColor] = useState<PaintColor | null>(null)
  const [isPainting, setIsPainting] = useState(false)
  const [flashActive, setFlashActive] = useState(false)
  const [paintError, setPaintError] = useState<string | null>(null)
  const palettes = useLoaded(getPaintPalettes)
  const palette = palettes?.[activeMaterialKey] ?? []
  const isSameColor = (color: PaintColor) => color.code === pickedColor?.code && color.hex === pickedColor.hex
  const selectedColor = palette.find(isSameColor) ?? palette[0] ?? LOADING_COLOR

  useEffect(() => {
    if (!resultUrl) return
    return () => URL.revokeObjectURL(resultUrl)
  }, [resultUrl])

  const handleMaterialChange = (materialKey: TonnerLineKey) => {
    setActiveMaterialKey(materialKey)
    setPaintError(null)
  }

  const cycleMaterial = (direction: -1 | 1) => {
    const currentIndex = TONNER_LINES.findIndex((line) => line.key === activeMaterialKey)
    handleMaterialChange(TONNER_LINES[(currentIndex + direction + TONNER_LINES.length) % TONNER_LINES.length].key)
  }

  const handleImageChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file || isPainting) return

    setSelectedFile(file)
    setResultUrl(null)
    setPaintError(null)
    setFlashActive(true)
    window.setTimeout(() => setFlashActive(false), 250)

    if (window.navigator.vibrate) {
      window.navigator.vibrate(40)
    }

    const reader = new FileReader()
    reader.onload = () => {
      setPreviewUrl(typeof reader.result === 'string' ? reader.result : null)
    }
    reader.readAsDataURL(file)
  }

  const handleApplyColor = async () => {
    if (!selectedFile || isPainting) return

    setIsPainting(true)
    setPaintError(null)

    try {
      setResultUrl(URL.createObjectURL(await paintPhoto(selectedFile, selectedColor.hex)))
    } catch (error) {
      setPaintError(error instanceof Error ? error.message : 'No se pudo pintar la foto. Intenta de nuevo.')
    } finally {
      setIsPainting(false)
    }
  }

  return (
    <main className="paint-page">
      <div className="paint-app">
        <section className="paint-hero">
          <p>¿Qué material vas a pintar hoy?</p>
          <div className="paint-materials">
            <button type="button" aria-label="Anterior" onClick={() => cycleMaterial(-1)}>
              ‹
            </button>
            {appContent.paint.materials.map((material) => (
              <button
                key={material.key}
                type="button"
                className={`paint-material ${material.key === activeMaterialKey ? 'is-active' : ''}`}
                aria-pressed={material.key === activeMaterialKey}
                onClick={() => handleMaterialChange(material.key)}
              >
                <span>
                  <img src={material.icon} alt="" />
                </span>
                <small>{material.label}</small>
              </button>
            ))}
            <button type="button" aria-label="Siguiente" onClick={() => cycleMaterial(1)}>
              ›
            </button>
          </div>
        </section>

        <section className="paint-main">
          <input
            ref={cameraInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            hidden
            onChange={handleImageChange}
          />
          <input ref={galleryInputRef} type="file" accept="image/*" hidden onChange={handleImageChange} />

          <div
            className={`paint-preview ${isPainting ? 'scanning' : ''}`}
            style={{ '--paint-tone': selectedColor.hex } as CSSProperties}
          >
            {previewUrl && resultUrl ? (
              <PaintCompare key={resultUrl} before={previewUrl} after={resultUrl} />
            ) : previewUrl ? (
              <img src={previewUrl} className="active-preview" alt="Tu foto" decoding="async" />
            ) : (
              <button
                type="button"
                className="paint-empty"
                aria-label="Tomar una foto para pintar"
                onClick={() => cameraInputRef.current?.click()}
              >
                <span className="paint-camera" aria-hidden="true" />
              </button>
            )}
            {isPainting ? <span className="paint-coat" aria-hidden="true" /> : null}
          </div>

          <div className="paint-sources">
            <button type="button" disabled={isPainting} onClick={() => cameraInputRef.current?.click()}>
              <Camera aria-hidden="true" />
              Tomar foto
            </button>
            <button type="button" disabled={isPainting} onClick={() => galleryInputRef.current?.click()}>
              <Images aria-hidden="true" />
              Elegir foto
            </button>
          </div>

          <section className="paint-colors">
            <h2>Colores {palette.length ? `(${palette.length})` : ''}</h2>
            <div className="color-grid">
              {palette.map((color, index) => (
                <button
                  key={`${color.code}-${index}`}
                  type="button"
                  className={`color-card ${color === selectedColor ? 'active' : ''}`}
                  aria-label={`${color.code} ${color.name}`}
                  title={`${color.code} · ${color.name}`}
                  onClick={() => setPickedColor(color)}
                >
                  <span className="swatch" style={{ background: color.hex }}>
                    <span />
                  </span>
                  <span className="color-card__meta">
                    <strong>{color.code}</strong>
                    <small>{color.name}</small>
                  </span>
                </button>
              ))}
            </div>
            <article className="paint-selected-color">
              <span className="paint-selected-color__swatch" style={{ background: selectedColor.hex }} />
              <span>
                <strong>{selectedColor.code}</strong>
                <small>{selectedColor.name}</small>
              </span>
            </article>
            {paintError ? <p className="paint-error">{paintError}</p> : null}
            <button
              className="paint-apply-panel"
              type="button"
              disabled={!selectedFile || isPainting}
              onClick={handleApplyColor}
            >
              {isPainting ? 'Pintando tu foto...' : resultUrl ? 'Pintar con este color' : 'Pintar mi foto'}
            </button>
          </section>
        </section>
      </div>

      <div className={`flash-overlay ${flashActive ? 'flash-active' : ''}`} />
    </main>
  )
}
