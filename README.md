# TonnerApp

App de Pinturas Tonner para Android, iOS y web: portafolio, puntos de venta, Tonner Paint, calculadora de
vinilos y cuentas. Es una sola base de código en React y TypeScript; Capacitor la empaqueta para las tiendas.

## Empezar

```bash
npm install
cp .env.example .env   # y completar las claves
npm run dev            # http://localhost:5192
```

| Comando | Qué hace |
| --- | --- |
| `npm run check` | Revisa tipos, estilo de código y pruebas, y compila. Correrlo antes de cada commit. |
| `npm test` | Solo las pruebas. |
| `npm run respaldo` | Actualiza los datos que la app muestra sin internet. Correrlo antes de cada versión. |
| `npm run android` / `npm run ios` | Compila, sincroniza y abre Android Studio o Xcode. |

## Cómo está organizado

```text
src/
  app/          Armazón: rutas, barras, portada, enlaces de afuera y pantalla de error
  auth/         Sesión y perfil. Nada más habla con el servicio de cuentas
  favorites/    Favoritos: el dato compartido y su pantalla
  modules/      Una carpeta por sección, con su pantalla y su lógica
    home/  catalog/  distributors/  paint/  calculator/  profile/  auth/
  services/     Piezas comunes: datos en vivo, contenido, textos y lo que se guarda en el celular
  data/         Líneas, términos legales y respaldo sin internet
  styles/       Estilos. index.css fija el orden; tokens.css tiene los colores, esquinas y sombras
supabase/       Migraciones y funciones de la base
backend/        Servidor de Tonner Paint
tests/          Pruebas
```

Cuatro reglas que mantienen el orden:

1. **Los datos llegan por `createLiveData`** (`services/liveData.ts`). Consulta la base, comparte la respuesta cinco
   minutos y, si falla o se demora más de cinco segundos, usa el respaldo.
2. **Lo que se guarda en el celular pasa por `services/deviceStorage.ts`.** Al cerrar o borrar la cuenta se sabe qué
   limpiar.
3. **Los colores, esquinas y sombras salen de `styles/tokens.css`.** No escribir azules nuevos. `--tn-blue` es para
   letras e íconos, `--tn-fill` para botones llenos y `--tn-card` para el fondo de las tarjetas: con esos tres el modo
   oscuro (`styles/dark.css`) sale solo.
4. **Lo que se le pide al celular pasa por `services/device.ts`:** vibrar, compartir y la ubicación. En el navegador
   usa lo que haya y, si no hay, no falla. Las preferencias (aspecto y vibración) viven en `services/settings.ts`.

## Datos

Los productos, puntos de venta, colores y banners se administran en Tonner Manager y la app los lee de Supabase. Esos
cambios se ven sin publicar una versión nueva.

- Un color sin línea se muestra en los materiales cuyos productos lo usan. Si ningún producto lo usa, sale en todos.
- Un punto de venta sin coordenadas válidas aparece en Lista, no en el mapa.
- Las fichas técnicas que falta confirmar con Tonner están en `docs/fichas-por-confirmar/`, fuera de la app para no
  hacerla más pesada. El detalle está en `docs/catalog-datasheets-review.md`.
- Las migraciones de `supabase/migrations/` se aplican a mano y en orden. **La 026 y la 027 están escritas y probadas,
  pero sin aplicar.**

## Mapa

Con `VITE_GOOGLE_MAPS_API_KEY` usa Google Maps. Sin la clave, o si Google no responde en 10 segundos, usa Leaflet con
OpenStreetMap, sin descargas masivas y con la atribución visible, como pide su
[política](https://operations.osmfoundation.org/policies/tiles/).

## Permisos del celular

La app pide el permiso de ubicación solo cuando la persona toca «Ver los más cercanos a mí» en Puntos de venta. Si ya
lo dio, al abrir Puntos de venta la lee sola para ordenar la lista. No la guarda ni la manda a ninguna parte. Al publicar, hay que declararlo así en la
ficha de privacidad de Google Play y de App Store.

## Publicar en las tiendas

1. `npm run respaldo` y `npm run check`.
2. Subir el número de versión en `android/app/build.gradle` y en Xcode. El último preparado es Android `1.0.13`
   (código 14) e iOS `1.0.3` (compilación 17).
3. `npm run android` o `npm run ios`. En iOS, el comando se detiene si falta la conexión con Supabase o Tonner Paint.

En Xcode Cloud hay que configurar `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` y `VITE_TONNER_PAINT_API_URL`. El
script `ci_scripts/ci_post_clone.sh` sincroniza la app antes de compilar.
