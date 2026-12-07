import { useEffect, useState } from 'react'
import App from '../App'
import SplashScreen from './SplashScreen'

const SPLASH_DURATION = 2800 // lama bar loading berjalan (ms)
const FADE_DURATION = 500 // lama splash memudar sebelum hilang (ms)

export default function AppRoot() {
  // 'show' -> bar loading berjalan, 'hide' -> splash memudar, 'gone' -> splash dilepas
  const [phase, setPhase] = useState('show')

  useEffect(() => {
    const hideTimer = window.setTimeout(() => setPhase('hide'), SPLASH_DURATION)
    const goneTimer = window.setTimeout(
      () => setPhase('gone'),
      SPLASH_DURATION + FADE_DURATION,
    )

    return () => {
      window.clearTimeout(hideTimer)
      window.clearTimeout(goneTimer)
    }
  }, [])

  return (
    <>
      <App />
      {phase !== 'gone' && (
        <SplashScreen duration={SPLASH_DURATION} hiding={phase === 'hide'} />
      )}
    </>
  )
}