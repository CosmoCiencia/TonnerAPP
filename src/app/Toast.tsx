import { useToast } from '../services/toast'

export default function Toast() {
  const toast = useToast()

  return (
    <div className="tonner-toast-area" role="status" aria-live="polite">
      {toast ? (
        <p key={toast.id} className="tonner-toast">
          {toast.text}
        </p>
      ) : null}
    </div>
  )
}
