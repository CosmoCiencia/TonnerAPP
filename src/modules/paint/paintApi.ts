import { Capacitor, CapacitorHttp } from '@capacitor/core'

import { base64ToBlob, fileToBase64, prepareIosImage } from './photo'

const PAINT_API_URL = (import.meta.env.VITE_TONNER_PAINT_API_URL?.trim() ?? '').replace(/\/+$/, '')
const PAINT_TIMEOUT_MS = 120_000

class PaintRequestError extends Error {}

const sendPaintRequest = async (file: File, color: string, signal: AbortSignal): Promise<Blob> => {
  const url = `${PAINT_API_URL}/paint`

  if (Capacitor.getPlatform() === 'ios') {
    let uploadFile = file

    try {
      uploadFile = await prepareIosImage(file)
    } catch (error) {
      console.warn('TonnerPaint: no se pudo normalizar la foto; se enviará el archivo original.', error)
    }

    const encodedImage = await fileToBase64(uploadFile)
    const response = await CapacitorHttp.request({
      url,
      method: 'POST',
      headers: { 'Content-Type': 'multipart/form-data' },
      data: [
        {
          key: 'image',
          value: encodedImage,
          type: 'base64File',
          contentType: uploadFile.type || 'application/octet-stream',
          fileName: uploadFile.name || 'tonnerpaint-image',
        },
        { key: 'color', value: color, type: 'string' },
        { key: 'opacity', value: '0.6', type: 'string' },
      ],
      dataType: 'formData',
      responseType: 'arraybuffer',
      connectTimeout: 30_000,
      readTimeout: PAINT_TIMEOUT_MS,
    })

    if (response.status < 200 || response.status >= 300) {
      throw new PaintRequestError(`TonnerPaint respondió con error (${response.status}).`)
    }

    const contentType = response.headers['content-type']?.split(';')[0].trim().toLowerCase()
    if (contentType !== 'image/jpeg' || typeof response.data !== 'string') {
      throw new PaintRequestError('TonnerPaint devolvió una respuesta inválida.')
    }

    return base64ToBlob(response.data, contentType)
  }

  const formData = new FormData()
  formData.append('image', file)
  formData.append('color', color)
  formData.append('opacity', '0.6')

  const response = await fetch(url, {
    method: 'POST',
    body: formData,
    signal,
  })

  if (!response.ok) {
    throw new PaintRequestError(`TonnerPaint respondió con error (${response.status}).`)
  }

  const contentType = response.headers.get('content-type')?.split(';')[0].trim().toLowerCase()
  if (contentType !== 'image/jpeg') {
    throw new PaintRequestError('TonnerPaint devolvió una respuesta inválida.')
  }

  return response.blob()
}

/** Pinta la foto con el color. Si algo falla, el error ya trae el mensaje para la persona. */
export async function paintPhoto(file: File, color: string) {
  if (!PAINT_API_URL) throw new Error('Tonner Paint no está configurado.')

  const controller = new AbortController()
  const timeoutId = window.setTimeout(() => controller.abort(), PAINT_TIMEOUT_MS)

  try {
    return await sendPaintRequest(file, color, controller.signal)
  } catch (error) {
    console.error('[Tonner Paint] No se pudo pintar la foto:', error)
    if (error instanceof PaintRequestError) throw error
    if (error instanceof DOMException && error.name === 'AbortError') {
      throw new Error('La pintura tardó demasiado. Intenta con una imagen más liviana.', { cause: error })
    }

    throw new Error('No se pudo conectar con Tonner Paint. Verifica tu conexión e inténtalo de nuevo.', {
      cause: error,
    })
  } finally {
    window.clearTimeout(timeoutId)
  }
}
