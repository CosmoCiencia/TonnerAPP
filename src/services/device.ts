/** Lo que la app le pide al celular: vibrar, compartir y saber dónde está. En el navegador usa lo que haya. */
import { Capacitor } from '@capacitor/core'
import { Haptics, ImpactStyle, NotificationType } from '@capacitor/haptics'

import { getSettings } from './settings'
import { showToast } from './toast'

const ignore = () => {}

/** Toque corto, para lo que cambia al tocarlo: un favorito, una pestaña. */
export function tap() {
  if (getSettings().haptics) Haptics.impact({ style: ImpactStyle.Light }).catch(ignore)
}

/** Dos toques, para cuando llega un resultado. */
export function buzz() {
  if (getSettings().haptics) Haptics.notification({ type: NotificationType.Success }).catch(ignore)
}

type Shared = { title: string; text: string; url?: string }

const isCancelled = (error: unknown) =>
  error instanceof Error && (error.name === 'AbortError' || /cancel/i.test(error.message))

/** Abre el menú de compartir del celular. Donde no existe, deja el texto copiado. */
export async function shareText({ title, text, url }: Shared) {
  try {
    if (Capacitor.isNativePlatform()) {
      const { Share } = await import('@capacitor/share')
      await Share.share({ title, text, url, dialogTitle: title })
      return
    }
    if (navigator.share) {
      await navigator.share({ title, text, url })
      return
    }
  } catch (error) {
    if (isCancelled(error)) return
  }

  try {
    await navigator.clipboard.writeText([text, url].filter(Boolean).join('\n'))
    showToast('Copiado. Pégalo donde quieras.')
  } catch {
    showToast('No se pudo compartir desde aquí.')
  }
}

const toBase64 = (blob: Blob) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result).split(',')[1] ?? '')
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(blob)
  })

/** Comparte una imagen. Donde no se puede, la descarga. */
export async function shareImage({ title, text, image, fileName }: Shared & { image: Blob; fileName: string }) {
  try {
    if (Capacitor.isNativePlatform()) {
      const [{ Share }, { Filesystem, Directory }] = await Promise.all([
        import('@capacitor/share'),
        import('@capacitor/filesystem'),
      ])
      const saved = await Filesystem.writeFile({
        path: fileName,
        data: await toBase64(image),
        directory: Directory.Cache,
      })
      await Share.share({ title, text, files: [saved.uri], dialogTitle: title })
      return
    }

    const file = new File([image], fileName, { type: image.type })
    if (navigator.canShare?.({ files: [file] })) {
      await navigator.share({ title, text, files: [file] })
      return
    }
  } catch (error) {
    if (isCancelled(error)) return
    // En el celular no hay descarga que valga: mejor decir que no se pudo.
    if (Capacitor.isNativePlatform()) return showToast('No se pudo compartir la imagen. Intenta de nuevo.')
  }

  const link = document.createElement('a')
  link.href = URL.createObjectURL(image)
  link.download = fileName
  link.click()
  window.setTimeout(() => URL.revokeObjectURL(link.href), 4000)
  showToast('Imagen guardada.')
}

export type Position = { lat: number; lng: number }

/** Dice si ya hay permiso de ubicación, sin preguntarle nada a la persona. */
export async function hasLocationPermission() {
  try {
    const { Geolocation } = await import('@capacitor/geolocation')
    const { location, coarseLocation } = await Geolocation.checkPermissions()
    return location === 'granted' || coarseLocation === 'granted'
  } catch {
    return false
  }
}

/** Ubicación aproximada del celular. Si no se puede, falla con un mensaje que se le puede mostrar a la persona. */
export async function getPosition(): Promise<Position> {
  let isDenied = false

  try {
    const { Geolocation } = await import('@capacitor/geolocation')
    if (Capacitor.isNativePlatform()) {
      const { location, coarseLocation } = await Geolocation.requestPermissions()
      isDenied = location !== 'granted' && coarseLocation !== 'granted'
    }
    if (!isDenied) {
      const { coords } = await Geolocation.getCurrentPosition({
        enableHighAccuracy: false,
        timeout: 12_000,
        maximumAge: 5 * 60_000,
      })
      return { lat: coords.latitude, lng: coords.longitude }
    }
  } catch (error) {
    const { code, message } = error as { code?: number | string; message?: string }
    // «No quiso prender la ubicación» no es lo mismo que «no dio permiso».
    const isTurnedOff = /enable location/i.test(String(message))
    isDenied = !isTurnedOff && (code === 1 || /denied|permission/i.test(String(message)))
  }

  throw new Error(
    isDenied
      ? 'Activa el permiso de ubicación para ver los puntos más cercanos.'
      : 'No pudimos ubicarte. Revisa que la ubicación del celular esté prendida.',
  )
}
