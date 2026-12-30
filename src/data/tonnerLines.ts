export type TonnerLineKey = 'arquitectonica' | 'industrial' | 'automotriz' | 'maderas'

/** Las cuatro líneas de Tonner, en el orden en que se muestran en toda la app. */
export const TONNER_LINES: Array<{ key: TonnerLineKey; label: string }> = [
  { key: 'arquitectonica', label: 'Arquitectónica' },
  { key: 'industrial', label: 'Industrial' },
  { key: 'automotriz', label: 'Automotriz' },
  { key: 'maderas', label: 'Maderas' },
]

export const getLineLabel = (key: string) => TONNER_LINES.find((line) => line.key === key)?.label ?? ''
