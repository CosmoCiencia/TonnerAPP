import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react'
import { Minus, Plus, Share2, X } from 'lucide-react'
import { useNavigate, useSearchParams } from 'react-router-dom'

import { getShareUrl } from '../../app/appLinks'
import { buzz, shareText, tap } from '../../services/device'
import ProductDetail from '../catalog/components/ProductDetail'
import { useProducts } from '../catalog/products'
import { useProductPage } from '../catalog/useProductPage'
import { getContainers, isVinyl } from './vinyls'
import WallSketch from './WallSketch'
import { ADVISED_COATS, VINYL_YIELDS, getCoatGallons, getContainerLabel, getPurchase, toNumber } from './paintMath'

type Measure = { id: number; opening: boolean; height: string; length: string }

const MAX_AREA = 100_000
const MAX_HEIGHT = 40
const coatNames = ['Primera mano', 'Segunda mano']

const formatNumber = (value: number) => value.toLocaleString('es-CO', { maximumFractionDigits: 2 })
const formatGallons = (value: number) => `${formatNumber(value)} ${value === 1 ? 'galón' : 'galones'}`
const formatCoats = (coats: number) => `${coats} ${coats === 1 ? 'mano' : 'manos'}`
const roundArea = (value: number) => Math.round(value * 100) / 100
/** «1 cuñete», «1 cuñete y 2 galones», «1 cuñete, 1 balde y 2 galones». */
const joinList = (items: string[]) =>
  items.length > 1 ? `${items.slice(0, -1).join(', ')} y ${items[items.length - 1]}` : (items[0] ?? '')

const createMeasure = (id: number, opening = false): Measure => ({ id, opening, height: '', length: '' })
const getMeasureArea = (measure: Measure) => toNumber(measure.height) * toNumber(measure.length)

export default function PaintCalculator() {
  const navigate = useNavigate()
  const resultRef = useRef<HTMLElement | null>(null)
  const nextMeasureId = useRef(1)
  const products = useProducts()
  const [searchParams] = useSearchParams()
  // Desde la ficha de un vinilo se llega con ese vinilo ya escogido.
  const [pickedProductId, setPickedProductId] = useState(() => searchParams.get('vinilo') ?? '')
  const [measures, setMeasures] = useState<Measure[]>(() => [createMeasure(0)])
  const [activeMeasureId, setActiveMeasureId] = useState(0)
  const [coats, setCoats] = useState(ADVISED_COATS)

  const vinyls = useMemo(() => (products ?? []).filter(isVinyl), [products])
  const { product: shownProduct, openProduct, closeProduct } = useProductPage(vinyls)
  const product = vinyls.find((item) => item.id === pickedProductId) ?? vinyls[0]
  const activeMeasure = measures.find((measure) => measure.id === activeMeasureId) ?? measures[0]
  const walls = measures.filter((measure) => !measure.opening)
  const area = roundArea(
    measures.reduce((total, measure) => total + (measure.opening ? -1 : 1) * getMeasureArea(measure), 0),
  )

  // Lo que falta para dar la cuenta. Mientras la persona apenas va escribiendo no es un error: solo se espera.
  const getProblem = () => {
    if (measures.some((measure) => toNumber(measure.height) > MAX_HEIGHT)) {
      return { isError: true, text: 'El alto va en metros. Por ejemplo: 2,20.' }
    }
    if (walls.some((measure) => !getMeasureArea(measure))) {
      return { isError: false, text: 'Escribe el alto y el largo y te digo cuánto necesitas.' }
    }
    if (measures.some((measure) => measure.opening && !getMeasureArea(measure))) {
      return { isError: false, text: 'Escribe las medidas de la puerta o ventana, o quítala.' }
    }
    if (area <= 0) {
      return { isError: true, text: 'Las puertas y ventanas suman más que la pared. Revisa las medidas.' }
    }
    if (area > MAX_AREA) return { isError: true, text: 'Esa pared es demasiado grande. Revisa las medidas.' }
    return null
  }

  // La cuenta sale apenas las medidas están completas, sin botón.
  const problem = getProblem()
  const hasResult = !problem && Boolean(product)
  // Con las medidas buenas solo puede faltar el vinilo: o está llegando o no llegó.
  const missingVinyl = products ? 'No pudimos traer los vinilos. Revisa tu conexión.' : 'Buscando los vinilos…'
  const waitingText = problem ? (problem.isError ? 'Revisa las medidas.' : problem.text) : missingVinyl

  useEffect(() => {
    if (hasResult) buzz()
  }, [hasResult])

  const updateMeasure = (id: number, values: Partial<Measure>) => {
    setMeasures((current) => current.map((measure) => (measure.id === id ? { ...measure, ...values } : measure)))
  }

  const addMeasure = (opening: boolean) => {
    const id = nextMeasureId.current
    nextMeasureId.current += 1
    setMeasures((current) => [...current, createMeasure(id, opening)])
    setActiveMeasureId(id)
  }

  const removeMeasure = (id: number) => {
    setMeasures((current) => current.filter((measure) => measure.id !== id))
  }

  // «Ir» en el teclado del celular: lo cierra y baja a la cuenta completa.
  // Sin botón de enviar el formulario no se envía solo, así que se escucha la tecla.
  const handleEnter = (event: KeyboardEvent<HTMLFormElement>) => {
    if (event.key !== 'Enter' || !(event.target instanceof HTMLInputElement)) return

    event.preventDefault()
    event.target.blur()
    resultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const getMeasureName = (measure: Measure) => {
    if (measure.opening) return 'Puerta o ventana'
    return walls.length > 1 ? `Pared ${walls.indexOf(measure) + 1}` : 'Pared'
  }

  const coatGallons = hasResult ? getCoatGallons(area, coats) : []
  const totalGallons = roundArea(coatGallons.reduce((total, gallons) => total + gallons, 0))
  const purchase = hasResult ? getPurchase(totalGallons, getContainers(product)) : []
  const purchaseText = joinList(
    purchase.map((item) => `${formatNumber(item.count)} ${getContainerLabel(item.name, item.count).toLowerCase()}`),
  )

  const renderResult = () => {
    if (!hasResult) return null

    const image = product.image_url

    return (
      <section ref={resultRef} className="calculator-result" aria-live="polite" aria-label="Resultado">
        <div className="calculator-result__purchase">
          <div>
            <h2>Necesitas</h2>
            <ul>
              {purchase.map((item) => (
                <li key={item.name}>
                  <strong>{formatNumber(item.count)}</strong>
                  <span>{getContainerLabel(item.name, item.count).toLowerCase()}</span>
                </li>
              ))}
            </ul>
            <p>
              de {product.name}, para {formatNumber(area)} m² a {formatCoats(coats)}
            </p>
          </div>
          {image ? <img src={image} alt="" decoding="async" /> : null}
        </div>

        <dl className="calculator-result__details" aria-label="Cómo se calculó">
          {coatGallons.map((gallons, index) => (
            <div key={coatNames[index]}>
              <dt>
                {coatNames[index]}
                <small>Un galón rinde {VINYL_YIELDS[index]} m²</small>
              </dt>
              <dd>{formatGallons(gallons)}</dd>
            </div>
          ))}
          <div className="is-total">
            <dt>Pintura necesaria</dt>
            <dd>{formatGallons(totalGallons)}</dd>
          </div>
        </dl>

        <div className="calculator-result__actions">
          <button type="button" onClick={() => navigate('/stores')}>
            Dónde comprarlo
          </button>
          <button type="button" className="is-secondary" onClick={() => openProduct(product)}>
            Ver producto
          </button>
          <button
            type="button"
            className="is-secondary is-wide"
            onClick={() =>
              shareText({
                title: 'Mi cuenta de pintura',
                text: `Para pintar ${formatNumber(area)} m² a ${formatCoats(coats)} necesito ${purchaseText} de ${product.name}, de Pinturas Tonner.`,
                url: getShareUrl('/calculator'),
              })
            }
          >
            <Share2 aria-hidden="true" />
            Compartir la cuenta
          </button>
        </div>

        <p className="calculator-note">
          Es una estimación. La cantidad puede cambiar según la pared y la forma de aplicar.
        </p>
      </section>
    )
  }

  if (shownProduct) {
    return (
      <div className="catalog-app">
        <ProductDetail product={shownProduct} onClose={closeProduct} />
      </div>
    )
  }

  const sketchHeight = toNumber(activeMeasure.height)
  const sketchLength = toNumber(activeMeasure.length)
  const sketchArea = roundArea(sketchHeight * sketchLength)

  return (
    <main className="calculator-page">
      <header className="calculator-hero">
        <h1>¿Cuánto vinilo necesitas?</h1>
        <p>Escribe el alto y el largo de tu pared</p>
      </header>

      <form
        className="calculator-panel"
        aria-label="Calculadora de vinilos"
        noValidate
        onSubmit={(event) => event.preventDefault()}
        onKeyDown={handleEnter}
      >
        <fieldset>
          <legend>Tu pared</legend>
          <WallSketch
            height={sketchHeight}
            length={sketchLength}
            areaLabel={sketchArea ? `${formatNumber(sketchArea)} m²` : ''}
            heightLabel={sketchHeight ? `${formatNumber(sketchHeight)} m` : 'Alto'}
            lengthLabel={sketchLength ? `${formatNumber(sketchLength)} m` : 'Largo'}
            isOpening={activeMeasure.opening}
            isPainted={hasResult && !activeMeasure.opening}
          />

          <p className={`calculator-live ${hasResult ? 'is-ready' : ''}`} aria-live="polite">
            {hasResult ? (
              <>
                Necesitas <strong>{purchaseText}</strong>
                <small>
                  de {product.name}, a {formatCoats(coats)}
                </small>
              </>
            ) : (
              waitingText
            )}
          </p>

          {measures.map((measure) => {
            const name = getMeasureName(measure)
            const canRemove = measure.opening || walls.length > 1

            return (
              <div
                key={measure.id}
                className={`calculator-measure ${measure.opening ? 'is-opening' : ''}`}
                role="group"
                aria-label={name}
                onFocus={() => setActiveMeasureId(measure.id)}
              >
                {canRemove ? (
                  <div className="calculator-measure__title">
                    <span>
                      {name}
                      {measure.opening ? <small>Se descuenta de la pared</small> : null}
                    </span>
                    <button
                      type="button"
                      aria-label={`Quitar ${name.toLowerCase()}`}
                      onClick={() => removeMeasure(measure.id)}
                    >
                      <X aria-hidden="true" />
                    </button>
                  </div>
                ) : null}
                <div className="calculator-measure__inputs">
                  <label className="calculator-field">
                    <span>{measure.opening ? 'Alto' : 'Alto de la pared'}</span>
                    <span className="calculator-field__box">
                      <input
                        type="text"
                        inputMode="decimal"
                        autoComplete="off"
                        placeholder="0"
                        value={measure.height}
                        onChange={(event) => updateMeasure(measure.id, { height: event.target.value })}
                      />
                      <small>metros</small>
                    </span>
                  </label>
                  <label className="calculator-field">
                    <span>{measure.opening ? 'Ancho' : 'Largo de la pared'}</span>
                    <span className="calculator-field__box">
                      <input
                        type="text"
                        inputMode="decimal"
                        autoComplete="off"
                        placeholder="0"
                        value={measure.length}
                        onChange={(event) => updateMeasure(measure.id, { length: event.target.value })}
                      />
                      <small>metros</small>
                    </span>
                  </label>
                </div>
              </div>
            )
          })}

          <div className="calculator-add">
            <button type="button" onClick={() => addMeasure(false)}>
              <Plus aria-hidden="true" />
              Otra pared
            </button>
            <button type="button" onClick={() => addMeasure(true)}>
              <Minus aria-hidden="true" />
              Puerta o ventana
            </button>
          </div>

          {problem?.isError ? (
            <p className="calculator-error" role="alert">
              {problem.text}
            </p>
          ) : null}

          {measures.length > 1 ? (
            <p className="calculator-area">
              Total para pintar <strong>{formatNumber(Math.max(0, area))} m²</strong>
            </p>
          ) : null}
        </fieldset>

        <fieldset>
          <legend>Tu vinilo</legend>
          <div className="calculator-vinyls">
            {vinyls.map((item) => {
              const image = item.image_url

              return (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={item.id === product?.id}
                  onClick={() => {
                    tap()
                    setPickedProductId(item.id)
                  }}
                >
                  {image ? <img src={image} alt="" decoding="async" /> : null}
                  <span>{item.name}</span>
                </button>
              )
            })}
            {products ? null : [0, 1, 2].map((item) => <span key={item} className="calculator-vinyls__loading" />)}
          </div>
          {products && !vinyls.length ? (
            <p className="calculator-note">No hay vinilos disponibles en este momento.</p>
          ) : null}
        </fieldset>

        <fieldset>
          <legend>Manos de pintura</legend>
          <div className="calculator-mode">
            {VINYL_YIELDS.map((_, index) => {
              const value = index + 1

              return (
                <button
                  key={value}
                  type="button"
                  aria-pressed={coats === value}
                  onClick={() => {
                    tap()
                    setCoats(value)
                  }}
                >
                  {formatCoats(value)}
                  {value === ADVISED_COATS ? <small>Aconsejado</small> : null}
                </button>
              )
            })}
          </div>
        </fieldset>
      </form>

      {renderResult()}
    </main>
  )
}
