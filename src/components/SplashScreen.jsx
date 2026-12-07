import './SplashScreen.css'

export default function SplashScreen({ duration = 2800, hiding = false }) {
  return (
    <div
      className={`splash-screen${hiding ? ' splash-screen--hide' : ''}`}
      role="status"
      aria-live="polite"
    >
      <span className="splash-sr-only">Memuat Game Dolan PWA...</span>

      <div className="splash-stage" style={{ '--duration': `${duration}ms` }}>
        <div className="splash-bar" aria-hidden="true">
          <div className="splash-bar__fill" />
        </div>
      </div>
    </div>
  )
}