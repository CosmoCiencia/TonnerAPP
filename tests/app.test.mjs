import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { test } from 'node:test'

import { getAppPath } from '../src/app/appLinks.ts'
import { toAuthError } from '../src/auth/authErrors.ts'
import { readRecoveryTokens } from '../src/auth/recoveryLink.ts'
import { searchProducts } from '../src/modules/catalog/productSearch.ts'
import { getRelatedProducts } from '../src/modules/catalog/related.ts'
import { isVinyl } from '../src/modules/calculator/vinyls.ts'
import { formatDistance, getDistanceKm, getStoreDistances, sortByDistance } from '../src/modules/distributors/distance.ts'
import { filterStores, getStoreCities, suggestCities } from '../src/modules/distributors/storeSearch.ts'
import { buildPalettes } from '../src/modules/paint/palettes.ts'
import { createLiveData } from '../src/services/liveData.ts'
import { formatTitle } from '../src/services/textFormat.ts'

const readSaved = async (name) =>
  JSON.parse(await readFile(new URL(`../src/data/respaldo/${name}.json`, import.meta.url), 'utf8'))
const products = await readSaved('productos')
const stores = await readSaved('puntos-de-venta')
const colors = await readSaved('colores')

test('un enlace de recuperación abre su pantalla sin dejar las llaves en la dirección', () => {
  const link = 'https://tonner-app.vercel.app/reset-password#access_token=a&refresh_token=b&type=recovery'
  assert.equal(getAppPath(link), '/reset-password')
  assert.deepEqual(readRecoveryTokens(link), { access_token: 'a', refresh_token: 'b' })
  assert.equal(getAppPath('com.tonner.tonnerapp://catalog?producto=vinilton'), '/catalog?producto=vinilton')
})

test('se ignoran los enlaces ajenos y los que no son de recuperación', () => {
  assert.equal(getAppPath('https://otro-sitio.com/reset-password'), null)
  assert.equal(getAppPath('esto no es un enlace'), null)
  assert.equal(readRecoveryTokens('com.tonner.tonnerapp://x#access_token=a&refresh_token=b'), null)
})

test('los errores de cuenta salen en español', () => {
  assert.equal(toAuthError({ code: 'invalid_credentials' }, 'x').message, 'El correo o la contraseña no coinciden.')
  assert.match(toAuthError({ name: 'AuthRetryableFetchError' }, 'x').message, /No hay conexión/)
  assert.equal(toAuthError({ code: 'algo_nuevo' }, 'Intenta de nuevo.').message, 'Intenta de nuevo.')
})

test('cada material muestra sus propios colores', () => {
  const rows = [
    { name: 'De pared', code: 'A', hex: '#111111', line: null },
    { name: 'Nuevo', code: 'N', hex: '#222222', line: null },
    { name: 'Solo madera', code: 'M', hex: '#333333', line: 'maderas' },
    { name: 'Roto', code: 'R', hex: 'rojo', line: null },
  ]
  const palettes = buildPalettes([{ line: 'arquitectonica', colors: [rows[0], rows[0]] }], rows)
  const codes = (line) => palettes[line].map((color) => color.code)

  assert.deepEqual(codes('arquitectonica'), ['A', 'N'])
  assert.deepEqual(codes('industrial'), ['N'])
  assert.deepEqual(codes('maderas'), ['N', 'M'])
})

test('los puntos de venta se encuentran con o sin tildes', () => {
  const cities = getStoreCities(stores)
  assert.equal(
    cities.reduce((total, city) => total + city.count, 0),
    stores.filter((store) => store.city.trim()).length,
  )
  assert.equal(suggestCities(cities, 'bogo')[0].label.toLowerCase().startsWith('bogot'), true)
  assert.deepEqual(filterStores(stores, 'Medellín'), filterStores(stores, 'MEDELLIN'))
  assert.equal(filterStores(stores, '  '), stores)
})

test('el buscador encuentra productos desde la segunda letra', () => {
  assert.equal(searchProducts(products, 'v').length, 0)
  assert.ok(searchProducts(products, 'VINILTÓN').some((product) => product.id === 'vinilton'))
})

test('si la base falla se usa el respaldo y luego se vuelve a intentar', async () => {
  const answers = [Promise.reject(new Error('sin red')), Promise.resolve('en vivo')]
  const load = createLiveData(
    () => answers.shift(),
    () => 'respaldo',
  )

  assert.equal(await load(), 'respaldo')
  assert.equal(await load(), 'en vivo')
  assert.equal(await load(), 'en vivo')
  assert.equal(answers.length, 0)
})

test('si la base no contesta se usa el respaldo sin dejar la pantalla esperando', async () => {
  let calls = 0
  const load = createLiveData(
    () => {
      calls += 1
      return calls === 1 ? new Promise(() => {}) : Promise.resolve('en vivo')
    },
    () => 'respaldo',
    20,
  )

  assert.equal(await load(), 'respaldo')
  assert.equal(await load(), 'en vivo')
})

test('el respaldo que viaja en la app está completo y sus archivos existen', async () => {
  assert.ok(products.length > 40 && stores.length > 100 && colors.length > 200)
  assert.ok(colors.every((color) => color.name && color.code && /^#[0-9a-f]{6}$/i.test(color.hex)))

  for (const product of products) {
    assert.ok(product.id && product.name && product.line)
    for (const file of [product.image_url, product.datasheet_url]) {
      if (file?.startsWith('/')) await readFile(new URL(`../public${file}`, import.meta.url))
    }
  }
})

test('los nombres en mayúsculas se muestran como los demás', () => {
  assert.equal(formatTitle('PINTURA PARA CANCHAS'), 'Pintura para Canchas')
  assert.equal(formatTitle('Vinilton'), 'Vinilton')
})

test('los puntos de venta se ordenan del más cercano al más lejano', () => {
  const bogota = { lat: 4.6486, lng: -74.0628 }
  const medellin = { lat: 6.2442, lng: -75.5812 }
  assert.equal(Math.round(getDistanceKm(bogota, medellin)), 244)
  assert.deepEqual([0.02, 0.84, 1.23, 35.4].map(formatDistance), ['50 m', '850 m', '1,2 km', '35 km'])

  const distances = getStoreDistances(stores, bogota)
  const sorted = sortByDistance(stores, distances)
  const known = sorted.filter((store) => distances.has(store.id)).map((store) => distances.get(store.id))
  assert.ok(known.length > 20)
  assert.deepEqual(known, [...known].sort((first, second) => first - second))
  // Los que no tienen ubicación quedan al final, sin perderse.
  assert.equal(sorted.length, stores.length)
  assert.equal(distances.has(sorted.at(-1).id), false)
})

test('cada producto ofrece parecidos de su misma línea, primero los de su tipo', () => {
  const tonertex = products.find((product) => product.id === 'tonertex')
  const related = getRelatedProducts(tonertex, products)
  assert.equal(related.length, 4)
  assert.equal(related.some((product) => product.id === tonertex.id), false)
  assert.equal(related.every((product) => product.line === tonertex.line), true)
  assert.equal(related[0].segment, tonertex.segment)
})

test('solo los vinilos llevan a la calculadora', () => {
  const names = products.filter(isVinyl).map((product) => product.name)
  assert.deepEqual(names, ['TONERTEX', 'VINILTON', 'TONERAMA'])
})
