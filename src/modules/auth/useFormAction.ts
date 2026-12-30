import { useRef, useState, type FormEvent } from 'react'

/** Envío de un formulario: evita el doble toque, muestra «enviando» y guarda el mensaje si algo falla. */
export function useFormAction(action: () => Promise<void>) {
  const isBusy = useRef(false)
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const submit = async (event?: FormEvent) => {
    event?.preventDefault()
    if (isBusy.current) return

    isBusy.current = true
    setError('')
    setIsSubmitting(true)

    try {
      await action()
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Algo falló. Intenta de nuevo.')
    } finally {
      isBusy.current = false
      setIsSubmitting(false)
    }
  }

  return { error, isSubmitting, submit }
}
