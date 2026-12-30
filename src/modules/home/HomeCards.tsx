import { useNavigate } from 'react-router-dom'

const cards = [
  {
    key: 'portfolio',
    title: 'Portafolio',
    text: 'Productos y fichas técnicas',
    image: '/hub/portafolio.webp',
    to: '/catalog',
  },
  {
    key: 'stores',
    title: 'Puntos de venta',
    text: 'Búscalos por ciudad',
    image: '/hub/puntos-de-venta.webp',
    to: '/stores',
  },
  {
    key: 'paint',
    title: 'Tonner Paint',
    text: 'Prueba el color en tu foto',
    image: '/hub/tonner-paint.webp',
    to: '/paint',
  },
  {
    key: 'calculator',
    title: 'Calculadora',
    text: 'Cuánto vinilo necesitas',
    image: '/hub/calculadora.webp',
    to: '/calculator',
  },
]

/** El menú de la app: cada opción abre su propia sección. */
export default function HomeCards() {
  const navigate = useNavigate()

  return (
    <nav className="home-cards" aria-label="Secciones principales">
      {cards.map((card) => (
        <button
          key={card.key}
          type="button"
          className={`home-card home-card--${card.key}`}
          onClick={() => navigate(card.to)}
        >
          <img src={card.image} alt="" decoding="async" />
          <span className="home-card__copy">
            <strong>{card.title}</strong>
            <small>{card.text}</small>
          </span>
        </button>
      ))}
    </nav>
  )
}
