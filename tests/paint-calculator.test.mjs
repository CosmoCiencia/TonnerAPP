import assert from 'node:assert/strict'
import test from 'node:test'

import {
  CONTAINER_GALLONS,
  getCoatGallons,
  getContainerLabel,
  getPurchase,
  toNumber,
} from '../src/modules/calculator/paintMath.ts'
import products from '../src/data/respaldo/productos.json' with { type: 'json' }

const vinyls = products.filter((product) => product.segment === 'Vinilos')
const sum = (values) => values.reduce((total, value) => total + value, 0)
const containersOf = (product) => product.presentations.map((name) => ({ name, gallons: CONTAINER_GALLONS[name] }))
const buy = (id, area, coats) =>
  getPurchase(sum(getCoatGallons(area, coats)), containersOf(vinyls.find((product) => product.id === id))).map(
    (item) => `${item.count} ${getContainerLabel(item.name, item.count)}`,
  )

test('da lo mismo que el ejemplo escrito por Tonner: pared de 2,20 × 4,50', () => {
  const area = toNumber('2,20') * toNumber('4.50')
  assert.equal(Math.round(area * 100) / 100, 9.9)
  assert.deepEqual(getCoatGallons(area, 2), [0.5, 0.4])
  for (const vinyl of vinyls) assert.deepEqual(buy(vinyl.id, area, 2), ['1 Galón'])
  assert.deepEqual(buy('tonertex', area, 1), ['2 Cuartos de galón'])
})

test('los tres vinilos se venden en envases conocidos', () => {
  assert.deepEqual(
    vinyls.map((product) => product.id),
    ['tonertex', 'vinilton', 'tonerama'],
  )
  for (const vinyl of vinyls) for (const item of containersOf(vinyl)) assert.ok(item.gallons, item.name)
})

test('la compra siempre alcanza y no deja más de un galón de sobra', () => {
  for (const vinyl of vinyls) {
    for (let area = 0.5; area < 900; area += 3.7) {
      for (const coats of [1, 2]) {
        const needed = area / 20 + (coats === 2 ? area / 25 : 0)
        const bought = sum(
          getPurchase(sum(getCoatGallons(area, coats)), containersOf(vinyl)).map((item) => item.count * item.gallons),
        )
        assert.ok(bought >= needed - 1e-6 && bought - needed <= 1.03, `${vinyl.id} ${area} m² ${coats}: ${bought}`)
      }
    }
  }
})

test('acepta coma decimal y descarta valores inválidos', () => {
  assert.equal(toNumber('2,4'), 2.4)
  for (const value of ['', '-3', 'abc', '0']) assert.equal(toNumber(value), 0)
})
