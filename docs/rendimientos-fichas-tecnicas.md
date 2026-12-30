# Rendimientos de las fichas técnicas

La calculadora solo usa vinilos, con la fórmula que envió Tonner. Estos datos quedan listos para cuando se sumen los demás productos.
`yield`: m² por galón (mínimo y máximo) aplicando las manos de `sheetCoats`.

```ts
export const PAINT_YIELDS: Record<string, PaintYield> = {
  'tonertex': { yield: [30, 40], sheetCoats: 2, suggestedCoats: 2, kind: 'acabado' },
  'vinilton': { yield: [30, 40], sheetCoats: 2, suggestedCoats: 2, kind: 'acabado' },
  'tonerama': { yield: [25, 30], sheetCoats: 2, suggestedCoats: 2, kind: 'acabado' },
  'ultrarmor': { yield: [35, 40], sheetCoats: 2, suggestedCoats: 2, kind: 'acabado' },
  'permakrill': { yield: [4, 5], sheetCoats: 2, suggestedCoats: 2, kind: 'acabado' },
  'pintura-para-canchas': { yield: [10, 15], sheetCoats: 2, suggestedCoats: 2, kind: 'acabado' },
  'banos-y-cocinas': { yield: [25, 35], sheetCoats: 2, suggestedCoats: 2, kind: 'acabado' },
  'esmalte-acrilico': { yield: [25, 35], sheetCoats: 2, suggestedCoats: 2, kind: 'acabado' },
  'esmalton': { yield: [25, 30], sheetCoats: 2, suggestedCoats: 2, kind: 'acabado' },
  'special-xxi': { yield: [25, 30], sheetCoats: 2, suggestedCoats: 2, kind: 'acabado' },
  'esmalton-3-en-1': { yield: [25, 30], sheetCoats: 2, suggestedCoats: 2, kind: 'acabado' },
  'pantonner': { yield: [25, 30], sheetCoats: 2, suggestedCoats: 2, kind: 'acabado' },
  'anticorrosivo-base-mate': { yield: [55, 60], sheetCoats: 1, suggestedCoats: 1, kind: 'base' },
  'anticorrosivo-2-en-1-satinado': { yield: [55, 60], sheetCoats: 1, suggestedCoats: 1, kind: 'base' },
  'epoxico': { yield: [55, 60], sheetCoats: 1, suggestedCoats: 2, kind: 'acabado', twoComponents: true },
  'secado-flash': { yield: [25, 30], sheetCoats: 2, suggestedCoats: 2, kind: 'acabado' },
  'primer-epoxico': { yield: [55, 60], sheetCoats: 1, suggestedCoats: 1, kind: 'base', twoComponents: true },
  'primer-cromato-zinc': { yield: [25, 30], sheetCoats: 2, suggestedCoats: 2, kind: 'base' },
  'primer-fosfato-zinc': { yield: [25, 30], sheetCoats: 2, suggestedCoats: 2, kind: 'base' },
  'poliuretano': { yield: [25, 30], sheetCoats: 2, suggestedCoats: 2, kind: 'acabado', twoComponents: true },
  'poliester': { yield: [25, 40], sheetCoats: 2, suggestedCoats: 2, kind: 'acabado' },
  'fondo-poliuretano-2k': { yield: [25, 30], sheetCoats: 2, suggestedCoats: 2, kind: 'base', twoComponents: true },
  'primer-monocomponente': { yield: [25, 30], sheetCoats: 2, suggestedCoats: 2, kind: 'base' },
  'monocomponente-acrilico': { yield: [25, 30], sheetCoats: 2, suggestedCoats: 2, kind: 'base' },
  'PU-740': { yield: [45, 47], sheetCoats: 1, suggestedCoats: 2, kind: 'acabado', twoComponents: true },
  'LM-730': { yield: [38, 40], sheetCoats: 1, suggestedCoats: 1, kind: 'base' },
  'LC-750': { yield: [50, 52], sheetCoats: 1, suggestedCoats: 2, kind: 'acabado', twoComponents: true },
  'LC-759': { yield: [45, 50], sheetCoats: 1, suggestedCoats: 2, kind: 'acabado', twoComponents: true },
  'LC-735': { yield: [40, 42], sheetCoats: 1, suggestedCoats: 1, kind: 'base', twoComponents: true },
}
```
