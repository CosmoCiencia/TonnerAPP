import assert from 'node:assert/strict'
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { test } from 'node:test'

const root = new URL('../', import.meta.url)
const read = (extension) =>
  readdirSync(new URL('src', root), { recursive: true })
    .filter((file) => extension.test(file))
    .map((file) => readFileSync(new URL(`src/${file}`, root), 'utf8'))
    .join('\n')
const styles = read(/\.css$/)
const code = read(/\.tsx?$/)

test('toda variable de estilo que se usa está definida', () => {
  const used = new Set(styles.match(/(?<=var\()--[\w-]+/g))
  const missing = [...used].filter((name) => !new RegExp(`${name}\\s*:`).test(styles) && !code.includes(`'${name}'`))
  assert.deepEqual(missing, [])
})

test('toda clase con estilos se usa en alguna pantalla', () => {
  const selectors = styles.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\{[^{}]*\}/g, '{}')
  const names = new Set(selectors.match(/(?<=\.)[a-z][\w-]*[a-z][\w-]*/gi))
  const builtInCode = /^(leaflet|home-card--|home-social-link--|catalog-hero--)/
  assert.deepEqual(
    [...names].filter((name) => !code.includes(name) && !builtInCode.test(name)),
    [],
  )
})

test('toda imagen y letra que se nombra existe', () => {
  const page = readFileSync(new URL('index.html', root), 'utf8')
  const files = `${code}\n${styles}\n${page}`.match(/(?<=["'(])\/[\w -]+(?:\/[\w -]+)*\.(?:webp|png|woff2)/g)
  assert.ok(files.length > 20)
  assert.deepEqual(
    [...new Set(files)].filter((file) => !existsSync(new URL(`public${file}`, root))),
    [],
  )
})
