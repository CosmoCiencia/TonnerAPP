import { tap } from '../../services/device'
import { updateSettings, useSettings } from '../../services/settings'

const themes = [
  { value: 'light', label: 'Claro' },
  { value: 'auto', label: 'Como el celular' },
] as const

/** Preferencias del celular: se guardan ahí mismo y siguen aunque se cierre la sesión. */
export default function PreferencesPanel() {
  const settings = useSettings()

  return (
    <div className="auth-profile-panel-card">
      <div className="auth-profile-choice">
        <span>Aspecto</span>
        <div className="auth-profile-segments" role="group" aria-label="Aspecto">
          {themes.map((theme) => (
            <button
              key={theme.value}
              type="button"
              aria-pressed={settings.theme === theme.value}
              onClick={() => {
                tap()
                updateSettings({ theme: theme.value })
              }}
            >
              {theme.label}
            </button>
          ))}
        </div>
        <small>Con «Como el celular», la app se oscurece cuando tu celular está en modo oscuro.</small>
      </div>
      <label className="auth-profile-toggle">
        <span>Vibrar al tocar</span>
        <input
          type="checkbox"
          checked={settings.haptics}
          onChange={(event) => {
            updateSettings({ haptics: event.target.checked })
            tap()
          }}
        />
      </label>
    </div>
  )
}
