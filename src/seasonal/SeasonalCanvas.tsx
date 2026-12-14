import { useEffect, useRef } from 'react'
import type { SeasonId } from '../data/seasons'
import { effects } from './effects'

/**
 * Full-screen canvas behind the page (see .seasonal-canvas). Decorative: hidden from assistive
 * technology and ignores the pointer. Pauses in background tabs. With reduced motion it draws a
 * single still picture instead of animating.
 */
export default function SeasonalCanvas({ season }: { season: SeasonId }) {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return
    const root = document.documentElement
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    let w = 0
    let h = 0
    let effect = effects[season](1, 1)
    let frame = 0
    let last = 0

    const paint = () => {
      ctx.clearRect(0, 0, w, h)
      effect.draw(ctx, root.dataset.theme === 'light')
      ctx.globalAlpha = 1
    }
    const tick = (now: number) => {
      // Long gaps (a busy or sleeping tab) don't make everything jump
      effect.step(Math.min(0.05, (now - last) / 1000))
      last = now
      paint()
      frame = requestAnimationFrame(tick)
    }
    const restart = () => {
      cancelAnimationFrame(frame)
      if (document.hidden) return
      if (reduced.matches) return paint()
      last = performance.now()
      frame = requestAnimationFrame(tick)
    }
    const resize = () => {
      const width = canvas.clientWidth
      const height = canvas.clientHeight
      // Phones resize the viewport when the address bar hides; don't rebuild the scene for that
      if (width === w && Math.abs(height - h) < 120) return
      w = width
      h = height
      const dpr = Math.min(2, window.devicePixelRatio || 1)
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      effect = effects[season](w, h)
      restart()
    }
    resize()

    // Repaint the still picture when the theme changes (the animation picks it up by itself)
    const themeWatch = new MutationObserver(() => reduced.matches && paint())
    themeWatch.observe(root, { attributeFilter: ['data-theme'] })
    window.addEventListener('resize', resize)
    document.addEventListener('visibilitychange', restart)
    reduced.addEventListener('change', restart)
    return () => {
      cancelAnimationFrame(frame)
      themeWatch.disconnect()
      window.removeEventListener('resize', resize)
      document.removeEventListener('visibilitychange', restart)
      reduced.removeEventListener('change', restart)
    }
  }, [season])

  return <canvas ref={ref} className={`seasonal-canvas ${season}`} aria-hidden="true" />
}
