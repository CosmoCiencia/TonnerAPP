export default function Splash({ isLeaving }: { isLeaving: boolean }) {
  return (
    <div className={`tonner-splash ${isLeaving ? 'is-leaving' : ''}`} role="status" aria-label="Cargando TonnerApp">
      <span className="tonner-splash__coat tonner-splash__coat--blue" />
      <span className="tonner-splash__coat tonner-splash__coat--purple" />
      <span className="tonner-splash__coat tonner-splash__coat--red" />
      <span className="tonner-splash__coat tonner-splash__coat--orange" />
      <div className="tonner-splash__coat tonner-splash__cover">
        <img src="/hub/logo-camaleon.webp" alt="Pinturas Tonner" width="900" height="753" />
        <span className="tonner-splash__stroke" aria-hidden="true" />
      </div>
    </div>
  )
}
