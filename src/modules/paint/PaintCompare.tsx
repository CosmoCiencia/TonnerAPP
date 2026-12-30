import { useEffect, useState, type CSSProperties } from 'react'
import { ChevronsLeftRight } from 'lucide-react'

/** Foto original y resultado en el mismo cuadro, separados por una línea que se arrastra. */
export default function PaintCompare({ before, after }: { before: string; after: string }) {
  const [split, setSplit] = useState(100)
  const [isDragging, setIsDragging] = useState(false)

  useEffect(() => {
    const timer = window.setTimeout(() => setSplit(50), 250)
    return () => window.clearTimeout(timer)
  }, [])

  return (
    <div
      className={`paint-compare ${isDragging ? 'is-dragging' : ''}`}
      style={{ '--split': `${split}%` } as CSSProperties}
    >
      <img src={after} alt="Foto con el color aplicado" decoding="async" />
      <img src={before} alt="" className="paint-compare__before" decoding="async" />
      <span className="paint-compare__tag">Antes</span>
      <span className="paint-compare__tag is-after">Después</span>
      <span className="paint-compare__line" aria-hidden="true">
        <span>
          <ChevronsLeftRight />
        </span>
      </span>
      <input
        type="range"
        min="0"
        max="100"
        value={split}
        aria-label="Comparar antes y después"
        onPointerDown={() => setIsDragging(true)}
        onPointerUp={() => setIsDragging(false)}
        onPointerCancel={() => setIsDragging(false)}
        onChange={(event) => setSplit(Number(event.target.value))}
      />
    </div>
  )
}
