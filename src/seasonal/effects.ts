import type { SeasonId } from '../data/seasons'

/**
 * The drawings behind each season. An effect owns its particles: step() moves them by dt seconds,
 * draw() paints them. Everything is faint and drawn behind the page, so text stays readable.
 */
export type Effect = { step: (dt: number) => void; draw: (ctx: CanvasRenderingContext2D, light: boolean) => void }
type Make = (w: number, h: number) => Effect

const TAU = Math.PI * 2
const rand = (a: number, b: number) => a + Math.random() * (b - a)
const pick = <T>(xs: readonly T[]) => xs[Math.floor(Math.random() * xs.length)]
/** Particle count for the screen area: `n` on a 1280×800 screen, fewer on phones */
const count = (w: number, h: number, n: number) => Math.round(n * Math.min(1.5, Math.max(0.35, (w * h) / (1280 * 800))))
const many = <T>(n: number, make: (i: number) => T) => Array.from({ length: n }, (_, i) => make(i))

/** Christmas: snow. Bigger flakes are nearer, so they fall faster and look brighter. */
const snow: Make = (w, h) => {
  const flakes = many(count(w, h, 90), () => {
    const r = rand(0.8, 3)
    return { x: rand(0, w), y: rand(0, h), r, v: 12 + r * 14, sway: rand(6, 18), phase: rand(0, TAU) }
  })
  let t = 0
  return {
    step(dt) {
      t += dt
      for (const f of flakes) {
        f.y += f.v * dt
        if (f.y > h + 4) {
          f.y = -4
          f.x = rand(0, w)
        }
      }
    },
    draw(ctx, light) {
      ctx.fillStyle = light ? '#8FA3C8' : '#E8EAF2'
      for (const f of flakes) {
        ctx.globalAlpha = 0.2 + f.r * 0.12
        ctx.beginPath()
        ctx.arc(f.x + Math.sin(t * 0.6 + f.phase) * f.sway, f.y, f.r, 0, TAU)
        ctx.fill()
      }
    },
  }
}

/** New Year: a few slow fireworks. Sparks fade in and out, with no flashes. */
const fireworks: Make = (w, h) => {
  const colours = ['#F5B544', '#7C8CFF', '#3DDC97', '#F87171']
  const LIFE = 2.8
  type Burst = { x: number; y: number; age: number; colour: string; sparks: { a: number; d: number }[] }
  const burst = (age = 0): Burst => {
    const size = Math.min(w, h) * rand(0.14, 0.24)
    return {
      x: rand(w * 0.1, w * 0.9),
      y: rand(h * 0.12, h * 0.55),
      age,
      colour: pick(colours),
      sparks: many(34, (i) => ({ a: (i / 34) * TAU + rand(-0.06, 0.06), d: size * rand(0.55, 1) })),
    }
  }
  let bursts = [burst(0.9), burst(1.7)]
  let wait = 0.5
  return {
    step(dt) {
      for (const b of bursts) b.age += dt
      bursts = bursts.filter((b) => b.age < LIFE)
      wait -= dt
      if (wait <= 0) {
        bursts.push(burst())
        wait = rand(0.7, 1.2)
      }
    },
    draw(ctx, light) {
      ctx.lineCap = 'round'
      ctx.lineWidth = 1.6
      for (const b of bursts) {
        const p = b.age / LIFE
        const reach = 1 - (1 - p) ** 3
        const tail = Math.max(0, reach - 0.14 * (1 - p))
        const drop = 46 * p * p
        ctx.strokeStyle = b.colour
        ctx.globalAlpha = Math.min(1, p * 8) * (1 - p) * (light ? 0.8 : 0.65)
        ctx.beginPath()
        for (const s of b.sparks) {
          const cx = Math.cos(s.a) * s.d
          const cy = Math.sin(s.a) * s.d
          ctx.moveTo(b.x + cx * tail, b.y + cy * tail + drop)
          ctx.lineTo(b.x + cx * reach, b.y + cy * reach + drop)
        }
        ctx.stroke()
      }
    },
  }
}

/** Sinhala and Tamil New Year: petals of the erabadu, the red flower that blooms for Avurudu. */
const petals: Make = (w, h) => {
  const colours = ['#E5383B', '#F25C54', '#F28C28']
  const items = many(count(w, h, 34), () => ({
    x: rand(0, w), y: rand(0, h), size: rand(7, 14), v: rand(16, 34), sway: rand(14, 34),
    phase: rand(0, TAU), spin: rand(-0.7, 0.7), colour: pick(colours),
  }))
  let t = 0
  return {
    step(dt) {
      t += dt
      for (const p of items) {
        p.y += p.v * dt
        if (p.y > h + 16) {
          p.y = -16
          p.x = rand(0, w)
        }
      }
    },
    draw(ctx) {
      for (const p of items) {
        ctx.save()
        ctx.translate(p.x + Math.sin(t * 0.7 + p.phase) * p.sway, p.y)
        ctx.rotate(p.phase + t * p.spin)
        // Turning in the air: the petal narrows and widens
        ctx.scale(0.45 + 0.55 * Math.abs(Math.cos(t * 0.8 + p.phase)), 1)
        ctx.globalAlpha = 0.42
        ctx.fillStyle = p.colour
        ctx.beginPath()
        ctx.moveTo(0, -p.size)
        ctx.bezierCurveTo(p.size * 0.6, -p.size * 0.4, p.size * 0.45, p.size * 0.7, 0, p.size)
        ctx.bezierCurveTo(-p.size * 0.45, p.size * 0.7, -p.size * 0.6, -p.size * 0.4, 0, -p.size)
        ctx.fill()
        ctx.restore()
      }
    },
  }
}

/** Vesak: octagonal paper lanterns (Vesak kudu) swaying from the top of the page, lit from inside. */
const lanterns: Make = (w) => {
  const colours = ['#F5B544', '#F87171', '#7C8CFF', '#F28C28']
  const small = w < 1000
  // Right-hand side only, clear of the page titles
  const items = many(small ? 2 : 4, (i) => ({
    x: small ? w * (0.72 + i * 0.19) : w * (0.68 + i * 0.088),
    drop: small ? 112 + i * 22 : 150 + [0, 62, 18, 80][i],
    r: small ? 12 : [20, 25, 18, 22][i],
    phase: i * 1.7,
    colour: colours[i],
  }))
  let t = 0
  return {
    step(dt) {
      t += dt
    },
    draw(ctx, light) {
      for (const l of items) {
        const { r } = l
        ctx.save()
        ctx.translate(l.x, 0)
        ctx.rotate(Math.sin(t * 0.7 + l.phase) * 0.045)
        ctx.strokeStyle = l.colour
        ctx.fillStyle = l.colour
        ctx.lineWidth = 1
        ctx.globalAlpha = 0.3
        ctx.beginPath()
        ctx.moveTo(0, 0)
        ctx.lineTo(0, l.drop - r)
        ctx.stroke()
        ctx.translate(0, l.drop)

        const glow = ctx.createRadialGradient(0, 0, r * 0.3, 0, 0, r * 3.2)
        glow.addColorStop(0, l.colour)
        glow.addColorStop(1, `${l.colour}00`)
        ctx.globalAlpha = (light ? 0.22 : 0.26) + 0.05 * Math.sin(t * 1.3 + l.phase)
        ctx.fillStyle = glow
        ctx.fillRect(-r * 3.2, -r * 3.2, r * 6.4, r * 6.4)

        const corner = (i: number, d: number) => [Math.cos((i + 0.5) * (TAU / 8)) * d, Math.sin((i + 0.5) * (TAU / 8)) * d] as const
        ctx.fillStyle = l.colour
        ctx.beginPath()
        for (let i = 0; i < 8; i++) ctx.lineTo(...corner(i, r))
        ctx.closePath()
        ctx.globalAlpha = light ? 0.4 : 0.35
        ctx.fill()
        // Frame: the outline, an inner square and its turned twin
        for (const turn of [0, 1]) {
          ctx.moveTo(...corner(turn, r))
          for (let i = 2; i <= 8; i += 2) ctx.lineTo(...corner(i + turn, r))
        }
        ctx.globalAlpha = light ? 0.9 : 0.75
        ctx.stroke()
        // Paper tails: straight strips under the body, and a short frill at each side corner
        ctx.beginPath()
        for (const k of [-0.5, -0.25, 0, 0.25, 0.5]) {
          ctx.moveTo(k * r, r * 0.94)
          ctx.lineTo(k * r + Math.sin(t * 0.9 + l.phase) * 2, r * (2.5 - Math.abs(k)))
        }
        for (const side of [-1, 1]) for (const k of [0.86, 1, 1.14]) {
          ctx.moveTo(side * r * 0.94, r * 0.38)
          ctx.lineTo(side * r * k, r * 1.05)
        }
        ctx.globalAlpha = light ? 0.75 : 0.55
        ctx.stroke()
        ctx.restore()
      }
    },
  }
}

/** Esala Perahera: torchbearers' flames passing along the bottom of the screen, with rising embers. */
const torches: Make = (w, h) => {
  const gap = w < 640 ? 74 : 112
  const flames = many(Math.ceil(w / gap) + 1, (i) => ({ x: i * gap, phase: rand(0, TAU), size: rand(11, 15) }))
  const span = flames.length * gap
  const embers = many(count(w, h, 46), () => ({
    x: rand(0, w), y: rand(0, h), r: rand(0.8, 2.2), v: rand(16, 40), sway: rand(6, 20), phase: rand(0, TAU),
  }))
  let t = 0
  return {
    step(dt) {
      t += dt
      for (const f of flames) f.x = (f.x + 14 * dt) % span
      for (const e of embers) {
        e.y -= e.v * dt
        if (e.y < 0) {
          e.y = h
          e.x = rand(0, w)
        }
      }
    },
    draw(ctx, light) {
      const core = light ? '#D97706' : '#F5B544'
      ctx.fillStyle = light ? '#C2410C' : '#F28C28'
      for (const e of embers) {
        ctx.globalAlpha = 0.6 * (e.y / h) // fade out as they rise
        ctx.beginPath()
        ctx.arc(e.x + Math.sin(t * 0.9 + e.phase) * e.sway, e.y, e.r, 0, TAU)
        ctx.fill()
      }
      for (const f of flames) {
        const s = f.size
        const lean = Math.sin(t * 2.1 + f.phase) * s * 0.18
        const tall = s * (1.7 + 0.15 * Math.sin(t * 2.7 + f.phase))
        ctx.save()
        ctx.translate(f.x - gap / 2, h - 30 + Math.sin(t * 1.8 + f.phase) * 2)
        const glow = ctx.createRadialGradient(0, -s * 0.6, 0, 0, -s * 0.6, s * 4)
        glow.addColorStop(0, core)
        glow.addColorStop(1, `${core}00`)
        ctx.globalAlpha = light ? 0.2 : 0.24
        ctx.fillStyle = glow
        ctx.fillRect(-s * 4, -s * 4.6, s * 8, s * 8)
        ctx.globalAlpha = 0.45
        ctx.strokeStyle = light ? '#71717A' : '#5E6584'
        ctx.lineWidth = 2
        ctx.beginPath()
        ctx.moveTo(0, 0)
        ctx.lineTo(0, 40)
        ctx.stroke()
        ctx.globalAlpha = 0.7
        ctx.fillStyle = core
        ctx.beginPath()
        ctx.moveTo(lean, -tall)
        ctx.bezierCurveTo(s * 0.7, -s * 0.6, s * 0.55, s * 0.15, 0, s * 0.2)
        ctx.bezierCurveTo(-s * 0.55, s * 0.15, -s * 0.7, -s * 0.6, lean, -tall)
        ctx.fill()
        ctx.restore()
      }
    },
  }
}

export const effects: Record<SeasonId, Make> = {
  christmas: snow,
  'new-year': fireworks,
  avurudu: petals,
  vesak: lanterns,
  perahera: torches,
}
