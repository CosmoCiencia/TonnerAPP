const IOS_UPLOAD_MAX_SIDE = 1600

const loadImage = (file: File) =>
  new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image()
    const objectUrl = URL.createObjectURL(file)

    image.onload = () => {
      URL.revokeObjectURL(objectUrl)
      resolve(image)
    }
    image.onerror = () => {
      URL.revokeObjectURL(objectUrl)
      reject(new Error('No se pudo preparar la imagen seleccionada.'))
    }
    image.src = objectUrl
  })

const canvasToJpeg = (canvas: HTMLCanvasElement) =>
  new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) {
          resolve(blob)
          return
        }

        reject(new Error('No se pudo convertir la imagen a JPEG.'))
      },
      'image/jpeg',
      0.88,
    )
  })

export const prepareIosImage = async (file: File): Promise<File> => {
  const image = await loadImage(file)
  const longestSide = Math.max(image.naturalWidth, image.naturalHeight)
  const scale = longestSide > IOS_UPLOAD_MAX_SIDE ? IOS_UPLOAD_MAX_SIDE / longestSide : 1
  const width = Math.max(1, Math.round(image.naturalWidth * scale))
  const height = Math.max(1, Math.round(image.naturalHeight * scale))
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height

  const context = canvas.getContext('2d')
  if (!context) throw new Error('No se pudo preparar la imagen para TonnerPaint.')

  context.fillStyle = '#ffffff'
  context.fillRect(0, 0, width, height)
  context.drawImage(image, 0, 0, width, height)

  const jpeg = await canvasToJpeg(canvas)
  return new File([jpeg], 'tonnerpaint-ios.jpg', {
    type: 'image/jpeg',
    lastModified: Date.now(),
  })
}

export const fileToBase64 = (file: File) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : ''
      const separatorIndex = result.indexOf(',')

      if (separatorIndex < 0) {
        reject(new Error('No se pudo codificar la imagen.'))
        return
      }

      resolve(result.slice(separatorIndex + 1))
    }
    reader.onerror = () => reject(reader.error ?? new Error('No se pudo leer la imagen.'))
    reader.readAsDataURL(file)
  })

export const base64ToBlob = (base64: string, contentType: string) => {
  const binary = window.atob(base64)
  const bytes = new Uint8Array(binary.length)

  for (let index = 0; index < binary.length; index += 1) {
    bytes[index] = binary.charCodeAt(index)
  }

  return new Blob([bytes], { type: contentType })
}
