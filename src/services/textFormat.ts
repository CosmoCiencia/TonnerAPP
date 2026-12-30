const smallWords = new Set(['de', 'del', 'en', 'para', 'y', 'con'])

/** Los textos que llegan todo en mayúsculas se muestran como los demás: PINTURA PARA CANCHAS → Pintura para Canchas. */
export function formatTitle(value: string) {
  if (value !== value.toUpperCase()) return value

  return value
    .toLowerCase()
    .split(' ')
    .map((word, index) => {
      if (/\d/.test(word)) return word.toUpperCase()
      return index > 0 && smallWords.has(word) ? word : word.charAt(0).toUpperCase() + word.slice(1)
    })
    .join(' ')
}

const accents: Array<[RegExp, string]> = [
  [/\bLINEA\b/g, 'LÍNEA'],
  [/\bARQUITECTONICA\b/g, 'ARQUITECTÓNICA'],
  [/\bProteccion\b/g, 'Protección'],
  [/\bdesempeno\b/g, 'desempeño'],
  [/\bmetalmecanica\b/g, 'metalmecánica'],
]

/** Pone las tildes que faltan en los letreros guardados en la base de datos. */
export const fixAccents = (value: string) =>
  accents.reduce((text, [pattern, replacement]) => text.replace(pattern, replacement), value)

/** Texto sin tildes ni mayúsculas, para comparar lo que la persona escribe en los buscadores. */
export const normalizeText = (value: string) =>
  value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
