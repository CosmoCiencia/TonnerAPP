// Guarda en la app una copia de los productos, puntos de venta y colores que hay en la base.
// Es lo que se muestra cuando el celular no tiene internet. Correr antes de cada versión nueva:
//   npm run respaldo
import { mkdir, writeFile } from 'node:fs/promises'

const url = process.env.VITE_SUPABASE_URL?.trim()
const key = process.env.VITE_SUPABASE_ANON_KEY?.trim()
if (!url || !key) throw new Error('Faltan VITE_SUPABASE_URL y VITE_SUPABASE_ANON_KEY en .env')

const folder = new URL('../src/data/respaldo/', import.meta.url)
const tables = [
  {
    file: 'productos.json',
    table: 'tonner_catalog_products',
    columns: 'id,name,line,segment,description,characteristics,uses,colors,presentations,image_url,datasheet_url',
  },
  {
    file: 'puntos-de-venta.json',
    table: 'tonner_catalog_distributors',
    columns: 'id,name,city,address,phone,email,lat,lng',
  },
  {
    file: 'colores.json',
    table: 'tonner_catalog_colors',
    columns: 'name,code,hex,line',
  },
]

await mkdir(folder, { recursive: true })

for (const { file, table, columns } of tables) {
  const response = await fetch(`${url}/rest/v1/${table}?select=${columns}&is_active=eq.true&order=sort_order,name`, {
    headers: { apikey: key },
  })
  if (!response.ok) throw new Error(`${table}: la base respondió ${response.status}`)

  const rows = await response.json()
  if (!rows.length) throw new Error(`${table}: llegó vacío, no se cambió el respaldo`)

  await writeFile(new URL(file, folder), `${JSON.stringify(rows, null, 1)}\n`)
  console.log(`${file}: ${rows.length}`)
}
