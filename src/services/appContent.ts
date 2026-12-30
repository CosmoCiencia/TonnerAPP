import { TONNER_LINES, type TonnerLineKey } from '../data/tonnerLines'
import { supabase } from '../lib/supabase'
import { createLiveData } from './liveData'
import { fixAccents, formatTitle } from './textFormat'
import { useLoaded } from './useLoaded'

type LineBanner = { eyebrow: string; title: string; description: string; image: string }
type PaintMaterial = { key: TonnerLineKey; label: string; icon: string }

type AppContent = {
  catalog: { lineBanners: Record<TonnerLineKey, LineBanner> }
  paint: { materials: PaintMaterial[] }
}

/** Lo que llega de la base: cualquier parte puede faltar. */
type RemoteContent = {
  catalog?: { lineBanners?: Partial<Record<TonnerLineKey, Partial<LineBanner>>> }
  paint?: { materials?: Array<Partial<PaintMaterial>> }
}

const defaultContent: AppContent = {
  catalog: {
    lineBanners: {
      arquitectonica: {
        eyebrow: 'LÍNEA',
        title: 'ARQUITECTÓNICA',
        description: 'Vinilos, esmaltes y recubrimientos para obra, hogar y exteriores.',
        image: '/line-banners/arquitectonico.webp',
      },
      industrial: {
        eyebrow: 'LÍNEA',
        title: 'INDUSTRIAL',
        description: 'Protección y alto desempeño para estructuras, pisos y metalmecánica.',
        image: '/line-banners/industrial.webp',
      },
      automotriz: {
        eyebrow: 'LÍNEA',
        title: 'AUTOMOTRIZ',
        description: 'Acabados, fondos y complementos para repinte automotriz profesional.',
        image: '/line-banners/automotriz.webp',
      },
      maderas: {
        eyebrow: 'LÍNEA',
        title: 'MADERAS',
        description: 'Lacas, selladores, tintes y pegantes para acabado de madera.',
        image: '/line-banners/maderas.webp',
      },
    },
  },
  paint: {
    materials: [
      { key: 'arquitectonica', label: 'Arquitectónica', icon: '/paint-materials/pared.png' },
      { key: 'industrial', label: 'Industrial', icon: '/paint-materials/metal.png' },
      { key: 'automotriz', label: 'Automotriz', icon: '/paint-materials/vehiculo.png' },
      { key: 'maderas', label: 'Maderas', icon: '/paint-materials/madera.png' },
    ],
  },
}

function mergeContent(remote: RemoteContent): AppContent {
  const lineBanners = { ...defaultContent.catalog.lineBanners }

  TONNER_LINES.forEach(({ key }) => {
    const banner = { ...lineBanners[key], ...remote.catalog?.lineBanners?.[key] }
    lineBanners[key] = {
      ...banner,
      eyebrow: fixAccents(banner.eyebrow),
      title: fixAccents(banner.title),
      description: fixAccents(banner.description),
    }
  })

  const materials = defaultContent.paint.materials.map((material) => {
    const change = remote.paint?.materials?.find((item) => item.key === material.key)
    return {
      ...material,
      label: change?.label ? formatTitle(change.label) : material.label,
      icon: change?.icon || material.icon,
    }
  })

  return { catalog: { lineBanners }, paint: { materials } }
}

async function loadRemoteContent() {
  if (!supabase) return null

  const { data, error } = await supabase.from('tonner_app_content').select('payload').eq('id', 'default').maybeSingle()

  if (error) throw error
  return data?.payload ? mergeContent(data.payload as RemoteContent) : null
}

const getAppContent = createLiveData(loadRemoteContent, () => defaultContent)

export const useAppContent = () => useLoaded(getAppContent) ?? defaultContent
