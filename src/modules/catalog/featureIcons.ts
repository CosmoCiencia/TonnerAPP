import {
  BadgeCheck,
  Brush,
  CloudSun,
  Droplets,
  Eye,
  Gauge,
  Gem,
  Home,
  Layers,
  Link,
  Package,
  ShieldCheck,
  Sparkles,
  Sun,
  Timer,
  Waves,
  Wind,
  Wrench,
  Zap,
  type LucideIcon,
} from 'lucide-react'

import { normalizeText } from '../../services/textFormat'

// Gana la primera que coincida: el orden importa.
const icons: Array<[words: string[], icon: LucideIcon]> = [
  [['secado', 'secamiento'], Timer],
  [['rapido', 'flash'], Zap],
  [['rendimiento'], Gauge],
  [['cubrimiento', 'solido'], Layers],
  [['adherencia'], Link],
  [['dureza', 'rayado'], Gem],
  [['durabilidad', 'resistencia', 'corrosion'], ShieldCheck],
  [['intemperie', 'exterior'], CloudSun],
  [['interior'], Home],
  [['mate'], Sun],
  [['brillante', 'brillo'], Sparkles],
  [['acabado'], Brush],
  [['lavab', 'agua', 'humedad', 'diluible'], Droplets],
  [['voc'], Wind],
  [['salpique'], Waves],
  [['color', 'transparencia'], Eye],
  [['aplicacion'], Wrench],
  [['presentacion', 'componente'], Package],
]

export function getFeatureIcon(characteristic: string) {
  const text = normalizeText(characteristic)
  return icons.find(([words]) => words.some((word) => text.includes(word)))?.[1] ?? BadgeCheck
}
