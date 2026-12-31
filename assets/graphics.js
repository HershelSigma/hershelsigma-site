// the two moving pictures on the homepage, the AI Manager's day and the Shield, drawn on sample data.
// they draw only while on screen, follow the page's light or dark theme, and slow down for reduced motion
(() => {
  const RED = '228,0,43', HOT = '255,59,92', PEACH = '255,226,200', WHITE = '244,245,246', BLUE = '76,141,255', AMBER = '242,181,69', GREEN = '62,207,122';
  const NUMBER_TINTS = ['ink', '76,141,255', '178,140,255'], MAX_DOTS = 260, MAX_NOTCHES = 60, REP_COLOR = { call: BLUE, wait: WHITE, pause: AMBER };
  const INK = { dark: { ink: WHITE, blend: 'lighter', flare: PEACH }, light: { ink: '15,23,42', blend: 'source-over', flare: HOT } };

  const shield = (() => {
function globe(counts          , watching        )                {
  const total = counts.reduce((s, c) => s + c, 0)
  const n = Math.min(total, MAX_DOTS)
  const watchedEvery = watching > 0 && n > 0 ? Math.max(1, Math.floor(n / Math.min(watching, 6))) : 0
  const dots                = []
  let bound = 0
  let tint = 0
  counts.forEach((count, i) => {
    bound += total ? count / total * n : 0
    while (dots.length < Math.round(bound)) {
      const k = dots.length
      const y = 1 - (k + 0.5) / n * 2
      const r = Math.sqrt(1 - y * y)
      const th = k * 2.399963
      dots.push({ x: Math.cos(th) * r, y, z: Math.sin(th) * r, tint, watched: watchedEvery > 0 && k % watchedEvery === watchedEvery >> 1 })
    }
    tint = Math.min(i + 1, NUMBER_TINTS.length - 1)
  })
  return dots
}
function draw(ctx                          , sc       , W        , H        , t        , dt        , d        , still         , pal     ) {
  const wide = W / H > 1.25
  const cx = wide ? W * 0.69 : W * 0.5
  const cy = wide ? H * 0.5 : H * 0.7
  const R = wide ? Math.min(H * 0.25, W * 0.15) : Math.min(H * 0.15, W * 0.24)
  const SR = R * 1.62
  const live = sc.mode === 'protecting'
  const shell = live ? HOT : sc.mode === 'trouble' ? AMBER : '160,165,175'
  const power = live ? 1 : sc.mode === 'trouble' ? 0.55 + 0.25 * Math.sin(t * 7) * Math.sin(t * 2.3) : 0.35
  ctx.clearRect(0, 0, W, H)
  sc.glow = Math.max(0, sc.glow - dt * 1.3)
  const step = 28 * d
  for (let gy = step / 2; gy < H; gy += step) {
    for (let gx = step / 2; gx < W; gx += step) {
      const dist = Math.hypot(gx - cx, gy - cy)
      let e = Math.exp(-(((dist - SR) / (SR * 0.16)) ** 2)) * (0.42 + 0.35 * sc.glow) * power
      for (const r of sc.ripples) {
        const k = r.age / 1.6
        e += Math.exp(-(((Math.hypot(gx - r.x, gy - r.y) - k * SR * 0.9) / (26 * d)) ** 2)) * (1 - k) * 0.9
      }
      e = Math.min(1, e)
      ctx.fillStyle = e < 0.02 ? `rgba(${pal.ink},.055)` : `rgba(${live ? (pal === INK.dark ? `255,${Math.round(255 - 230 * e)},${Math.round(255 - 200 * e)}` : RED) : shell},${0.055 + e * 0.75})`
      ctx.beginPath()
      ctx.arc(gx, gy, 1.1 * d * (1 + e * 1.3), 0, Math.PI * 2)
      ctx.fill()
    }
  }
  ctx.globalCompositeOperation = pal.blend
  if (live) {
    for (const s of sc.wind) {
      s.x += s.s * dt
      if (s.x > 1.1) {
        s.x = -0.1
        s.y = Math.random()
      }
      const px = s.x * W
      const py = s.y * H
      const f = Math.max(0, Math.min(1, (Math.hypot(px - cx, py - cy) - SR * 1.05) / (SR * 0.9))) * Math.min(1, (s.x + 0.1) * 4) * s.a
      if (f <= 0)
        continue
      const g = ctx.createLinearGradient(px - s.l * W, py, px, py)
      g.addColorStop(0, `rgba(${pal.ink},0)`)
      g.addColorStop(1, `rgba(${pal.ink},${f * 0.35})`)
      ctx.strokeStyle = g
      ctx.lineWidth = d
      ctx.beginPath()
      ctx.moveTo(px - s.l * W, py)
      ctx.lineTo(px, py)
      ctx.stroke()
    }
  }
  const halo = ctx.createRadialGradient(cx, cy, R * 1.05, cx, cy, SR * 1.2)
  halo.addColorStop(0, `rgba(${RED},0)`)
  halo.addColorStop(0.74, `rgba(${live ? RED : shell},${(0.06 + 0.08 * sc.glow) * power})`)
  halo.addColorStop(0.87, `rgba(${shell},${(0.2 + 0.25 * sc.glow) * power})`)
  halo.addColorStop(1, `rgba(${RED},0)`)
  ctx.fillStyle = halo
  ctx.beginPath()
  ctx.arc(cx, cy, SR * 1.2, 0, Math.PI * 2)
  ctx.fill()
  ctx.save()
  ctx.shadowColor = `rgba(${shell},0.9)`
  ctx.shadowBlur = 14 * d * power
  ctx.strokeStyle = `rgba(${shell},${(0.55 + 0.35 * sc.glow) * power})`
  ctx.lineWidth = 1.4 * d
  ctx.beginPath()
  ctx.arc(cx, cy, SR, 0, Math.PI * 2)
  ctx.stroke()
  ctx.restore()
  if (live && ctx.createConicGradient) {
    const sweep = ctx.createConicGradient(t * 0.7, cx, cy)
    sweep.addColorStop(0, `rgba(${RED},.16)`)
    sweep.addColorStop(0.12, `rgba(${RED},0)`)
    sweep.addColorStop(1, `rgba(${RED},0)`)
    ctx.fillStyle = sweep
    ctx.beginPath()
    ctx.arc(cx, cy, SR * 0.99, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.strokeStyle = `rgba(${pal.ink},.18)`
  ctx.lineWidth = d
  for (let i = 0; i < 72; i++) {
    const a = i / 72 * Math.PI * 2 + t * 0.02
    const l = (i % 6 === 0 ? 9 : 4) * d
    ctx.beginPath()
    ctx.moveTo(cx + Math.cos(a) * (SR + 6 * d), cy + Math.sin(a) * (SR + 6 * d))
    ctx.lineTo(cx + Math.cos(a) * (SR + 6 * d + l), cy + Math.sin(a) * (SR + 6 * d + l))
    ctx.stroke()
  }
  for (let k = 0; k < 6; k++) {
    ctx.strokeStyle = `rgba(${shell},${(0.06 + 0.04 * Math.sin(t * 0.8 + k)) * power})`
    ctx.beginPath()
    ctx.ellipse(cx, cy, SR * (0.97 + 0.05 * Math.sin(t * 0.5 + k * 1.7)), SR * 0.3, k / 6 * Math.PI + t * 0.045, 0, Math.PI * 2)
    ctx.stroke()
  }
  const ry = t * 0.11
  const cr = Math.cos(ry)
  const sr = Math.sin(ry)
  const ct = Math.cos(0.38)
  const st = Math.sin(0.38)
  const projected = sc.dots.map((p) => {
    const x1 = p.x * cr + p.z * sr
    const z1 = -p.x * sr + p.z * cr
    return { x: cx + x1 * R, y: cy - (p.y * ct - z1 * st) * R, z: p.y * st + z1 * ct, tint: p.tint, watched: p.watched }
  }).sort((a, b) => a.z - b.z)
  for (const p of projected) {
    const k = (p.z + 1) / 2
    const size = (0.8 + 1.7 * k) * d
    const rgb = p.tint === 0 ? pal.ink : NUMBER_TINTS[p.tint]
    ctx.fillStyle = `rgba(${rgb},${0.14 + 0.86 * k})`
    ctx.beginPath()
    ctx.arc(p.x, p.y, size, 0, Math.PI * 2)
    ctx.fill()
    if (k > 0.78) {
      ctx.fillStyle = `rgba(${rgb},${(k - 0.78) * 0.3})`
      ctx.beginPath()
      ctx.arc(p.x, p.y, size * 3.4, 0, Math.PI * 2)
      ctx.fill()
    }
    if (p.watched && p.z > -0.2) {
      const pr = (t % 2.4) / 2.4
      ctx.strokeStyle = `rgba(${AMBER},${(1 - pr) * 0.8})`
      ctx.lineWidth = 1.2 * d
      ctx.beginPath()
      ctx.arc(p.x, p.y, size + pr * 10 * d, 0, Math.PI * 2)
      ctx.stroke()
    }
  }
  if (live && !still && sc.queued > 0 && sc.strikes.length < 3) {
    sc.queued--
    const sy = cy + (Math.random() - 0.5) * 0.84 * H
    const ty = cy + (Math.random() - 0.5) * 1.2 * SR
    const dx = cx + 20 * d
    const dy = ty - sy
    const len = Math.hypot(dx, dy)
    sc.strikes.push({ x: -20 * d, y: sy, vx: dx / len * W * 0.2, vy: dy / len * W * 0.2, trail: [], out: false, life: 1 })
  }
  for (const p of sc.strikes) {
    p.x += p.vx * dt
    p.y += p.vy * dt
    p.trail.push([p.x, p.y])
    if (p.trail.length > 22)
      p.trail.shift()
    const dx = p.x - cx
    const dy = p.y - cy
    const dist = Math.hypot(dx, dy)
    if (!p.out && dist < SR) {
      const nx = dx / dist
      const ny = dy / dist
      const dot = p.vx * nx + p.vy * ny
      p.vx = (p.vx - 2 * dot * nx) * 0.85
      p.vy = (p.vy - 2 * dot * ny) * 0.85
      p.out = true
      sc.glow = 1
      sc.ripples.push({ a: Math.atan2(dy, dx), x: p.x, y: p.y, age: 0 })
      for (let i = 0; i < 14; i++) {
        const a = Math.random() * Math.PI * 2
        const s = (0.3 + Math.random() * 0.7) * 90 * d
        sc.sparks.push({ x: p.x, y: p.y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 27 * d, life: 1 })
      }
    }
    if (p.out)
      p.life -= dt * 0.7
    for (let i = 1; i < p.trail.length; i++) {
      const k = i / p.trail.length
      ctx.strokeStyle = `rgba(${AMBER},${k * 0.85 * p.life})`
      ctx.lineWidth = (0.6 + 1.8 * k) * d
      ctx.beginPath()
      ctx.moveTo(p.trail[i - 1][0], p.trail[i - 1][1])
      ctx.lineTo(p.trail[i][0], p.trail[i][1])
      ctx.stroke()
    }
  }
  sc.strikes = sc.strikes.filter(p => p.life > 0 && p.x < W + 80 && p.y > -80 && p.y < H + 80)
  for (const r of sc.ripples) {
    r.age += dt
    const k = r.age / 1.6
    const span = 0.12 + k * 0.9
    ctx.save()
    ctx.shadowColor = `rgba(${HOT},1)`
    ctx.shadowBlur = 12 * d
    ctx.strokeStyle = `rgba(${pal.flare},${(1 - k) * 0.95})`
    ctx.lineWidth = (2.6 - 1.6 * k) * d
    ctx.beginPath()
    ctx.arc(cx, cy, SR * (1 + k * 0.04), r.a - span, r.a + span)
    ctx.stroke()
    ctx.restore()
  }
  sc.ripples = sc.ripples.filter(r => r.age < 1.6)
  for (const p of sc.sparks) {
    p.x += p.vx * dt
    p.y += p.vy * dt
    p.vy += 60 * d * dt
    p.life -= dt * 1.4
    ctx.fillStyle = `rgba(${HOT},${Math.max(0, p.life)})`
    ctx.beginPath()
    ctx.arc(p.x, p.y, 1.4 * d, 0, Math.PI * 2)
    ctx.fill()
  }
  sc.sparks = sc.sparks.filter(p => p.life > 0)
  ctx.globalCompositeOperation = 'source-over'
}

    return { globe, draw };
  })();
  const manager = (() => {
function spray(list         , x        , y        , n        , speed        , col         ) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2
    const s = (0.3 + Math.random() * 0.7) * speed
    list.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - speed * 0.3, life: 1, col: col ?? (Math.random() < 0.5 ? PEACH : HOT) })
  }
}
function around(levels                 , at        )                                 {
  let before                = null
  let after                = null
  for (const p of levels) {
    if (p.at < at)
      before = p.v
    else after ??= p.v
  }
  return [before, after]
}
function draw(ctx                          , sc       , W        , H        , t        , dt        , d        , still         , pal     ) {
  const wide = W / H > 1.25
  const live = sc.mode === 'running'
  const power = live ? 1 : sc.mode === 'trouble' ? 0.55 + 0.25 * Math.sin(t * 7) * Math.sin(t * 2.3) : 0.4
  const energy = live ? HOT : sc.mode === 'trouble' ? AMBER : '160,165,175'
  ctx.clearRect(0, 0, W, H)
  const target = sc.goal > 0 ? Math.min(1, sc.sets / sc.goal) : 0
  sc.fill = still ? target : sc.fill + (target - sc.fill) * Math.min(1, dt * 1.5)
  sc.burst = Math.max(0, sc.burst - dt * 0.8)
  sc.reveal = Math.min(1, sc.reveal + dt * 0.45)
  const gx = wide ? W * 0.81 : W * 0.85
  const gy = wide ? H * 0.46 : H * 0.12
  const gr = wide ? Math.min(H * 0.25, W * 0.12) : Math.min(H * 0.07, W * 0.1)
  const endA = -Math.PI / 2 + Math.PI * 2 * sc.fill
  const x0 = wide ? W * 0.045 : W * 0.07
  const x1 = wide ? W * 0.6 : W * 0.88
  const yT = wide ? H * 0.58 : H * 0.5
  const yB = wide ? H * 0.77 : H * 0.7
  const railY = wide ? H * 0.88 : H * 0.84
  const vals = sc.levels.map(p => p.v)
  const lo = Math.min(1, ...vals) - 0.2
  const hi = Math.max(lo + 1, ...vals) + 0.3
  const tFirst = sc.levels[0]?.at ?? 0
  const tLast = sc.levels.at(-1)?.at ?? 0
  const span = Math.max(1, tLast - tFirst)
  const X = (at        ) => x0 + (x1 - x0) * (at - tFirst) / span
  const Y = (v        ) => yB - (yB - yT) * (v - lo) / (hi - lo)
  const hasLine = sc.levels.length >= 2
  const tipX = hasLine ? X(tLast) : x0
  const tipY = hasLine ? Y(vals.at(-1) ) : yB
  const step = 28 * d
  for (let py = step / 2; py < H; py += step) {
    for (let px = step / 2; px < W; px += step) {
      let e = Math.exp(-(((Math.hypot(px - gx, py - gy) - gr) / (gr * 0.32)) ** 2)) * (0.22 + 0.3 * sc.fill + 0.45 * sc.burst) * power
      if (hasLine && live)
        e += Math.exp(-((Math.hypot(px - tipX, py - tipY) / (60 * d)) ** 2)) * 0.6
      e = Math.min(1, e)
      ctx.fillStyle = e < 0.02 ? `rgba(${pal.ink},.055)` : `rgba(${live ? (pal === INK.dark ? `255,${Math.round(255 - 230 * e)},${Math.round(255 - 200 * e)}` : RED) : energy},${0.055 + e * 0.75})`
      ctx.beginPath()
      ctx.arc(px, py, 1.1 * d * (1 + e * 1.3), 0, Math.PI * 2)
      ctx.fill()
    }
  }
  ctx.globalCompositeOperation = pal.blend
  const core = ctx.createRadialGradient(gx, gy, 0, gx, gy, gr * 1.1)
  core.addColorStop(0, `rgba(${RED},${(0.1 + 0.12 * sc.burst) * power})`)
  core.addColorStop(1, `rgba(${RED},0)`)
  ctx.fillStyle = core
  ctx.beginPath()
  ctx.arc(gx, gy, gr * 1.1, 0, Math.PI * 2)
  ctx.fill()
  ctx.strokeStyle = `rgba(${pal.ink},.08)`
  ctx.lineWidth = 10 * d
  ctx.beginPath()
  ctx.arc(gx, gy, gr, 0, Math.PI * 2)
  ctx.stroke()
  if (sc.fill > 0.002) {
    ctx.strokeStyle = `rgba(${RED},${0.28 * power})`
    ctx.lineWidth = 20 * d
    ctx.beginPath()
    ctx.arc(gx, gy, gr, -Math.PI / 2, endA)
    ctx.stroke()
    ctx.save()
    ctx.shadowColor = `rgba(${energy},1)`
    ctx.shadowBlur = (16 + 16 * sc.burst) * d * power
    ctx.lineCap = 'round'
    const arc = ctx.createLinearGradient(gx - gr, gy + gr, gx + gr, gy - gr)
    arc.addColorStop(0, `rgba(${live ? RED : energy},${power})`)
    arc.addColorStop(1, `rgba(${energy},${power})`)
    ctx.strokeStyle = arc
    ctx.lineWidth = 7 * d
    ctx.beginPath()
    ctx.arc(gx, gy, gr, -Math.PI / 2, endA)
    ctx.stroke()
    ctx.restore()
    const run = -Math.PI / 2 + ((t * 0.35) % 1) * (endA + Math.PI / 2)
    ctx.save()
    ctx.shadowColor = `rgba(${pal.flare},1)`
    ctx.shadowBlur = 12 * d
    ctx.strokeStyle = `rgba(${pal.flare},${0.9 * power})`
    ctx.lineWidth = 3 * d
    ctx.lineCap = 'round'
    ctx.beginPath()
    ctx.arc(gx, gy, gr, Math.max(-Math.PI / 2, run - 0.25), run)
    ctx.stroke()
    ctx.restore()
  }
  const notches = Math.min(sc.goal, MAX_NOTCHES)
  for (let i = 0; i < notches; i++) {
    const a = -Math.PI / 2 + Math.PI * 2 * i / notches
    const lit = i < sc.sets * notches / sc.goal
    const r0 = gr + 12 * d
    const r1 = gr + (lit ? 22 : 18) * d
    ctx.strokeStyle = lit ? `rgba(${energy},${0.95 * power})` : `rgba(${pal.ink},.22)`
    ctx.lineWidth = (lit ? 2.4 : 1.4) * d
    ctx.beginPath()
    ctx.moveTo(gx + Math.cos(a) * r0, gy + Math.sin(a) * r0)
    ctx.lineTo(gx + Math.cos(a) * r1, gy + Math.sin(a) * r1)
    ctx.stroke()
  }
  ctx.save()
  ctx.translate(gx, gy)
  ctx.rotate(t * 0.12)
  ctx.setLineDash([2 * d, 9 * d])
  ctx.strokeStyle = `rgba(${pal.ink},.22)`
  ctx.lineWidth = d
  ctx.beginPath()
  ctx.arc(0, 0, gr * 1.36, 0, Math.PI * 2)
  ctx.stroke()
  ctx.setLineDash([])
  ctx.rotate(-t * 0.42)
  ctx.strokeStyle = `rgba(${energy},${0.35 * power})`
  ctx.lineWidth = 1.4 * d
  for (let k = 0; k < 3; k++) {
    ctx.beginPath()
    ctx.arc(0, 0, gr * 0.74, k * Math.PI * 2 / 3, k * Math.PI * 2 / 3 + 0.7)
    ctx.stroke()
  }
  ctx.rotate(t * 0.8)
  ctx.strokeStyle = `rgba(${pal.ink},.12)`
  ctx.lineWidth = d
  for (let k = 0; k < 4; k++) {
    ctx.beginPath()
    ctx.arc(0, 0, gr * 0.66, k * Math.PI / 2, k * Math.PI / 2 + 0.25)
    ctx.stroke()
  }
  ctx.restore()
  if (sc.fill > 0.002) {
    const tx = gx + Math.cos(endA) * gr
    const ty = gy + Math.sin(endA) * gr
    const fl = (0.75 + 0.25 * Math.sin(t * 11) * Math.sin(t * 6.1)) * power
    const hot = ctx.createRadialGradient(tx, ty, 0, tx, ty, 20 * d)
    hot.addColorStop(0, `rgba(${pal.flare},${fl})`)
    hot.addColorStop(0.4, `rgba(${energy},${0.5 * fl})`)
    hot.addColorStop(1, `rgba(${RED},0)`)
    ctx.fillStyle = hot
    ctx.beginPath()
    ctx.arc(tx, ty, 20 * d, 0, Math.PI * 2)
    ctx.fill()
    if (live && !still && Math.random() < dt * 10)
      spray(sc.sparks, tx, ty, 1, 60 * d)
  }
  ctx.globalCompositeOperation = 'source-over'
  const big = Math.max(18, gr * 0.42)
  ctx.textAlign = 'center'
  ctx.fillStyle = `rgb(${pal.ink})`
  ctx.font = `600 ${big}px ${sc.font}`
  ctx.fillText(sc.goal > 0 ? `${Math.round(sc.fill * 100)}%` : String(sc.sets), gx, gy + big * 0.3)
  if (wide) {
    ctx.fillStyle = `rgba(${pal.ink},.55)`
    ctx.font = `500 ${11.5 * d}px ${sc.font}`
    ctx.fillText(sc.goal > 0 ? 'OF TODAY\'S GOAL' : 'SETS TODAY', gx, gy + big * 0.3 + 20 * d)
  }
  ctx.textAlign = 'left'
  for (let i = 0; i < sc.rings.length; i++) {
    sc.rings[i] += dt
    const k = sc.rings[i] / 1.4
    ctx.strokeStyle = `rgba(${HOT},${(1 - k) * 0.6})`
    ctx.lineWidth = 1.5 * d
    ctx.beginPath()
    ctx.arc(gx, gy, gr * (1 + k * 0.6), 0, Math.PI * 2)
    ctx.stroke()
  }
  sc.rings = sc.rings.filter(age => age < 1.4)
  ctx.font = `${10.5 * d}px ${sc.font}`
  ctx.fillStyle = `rgba(${pal.ink},.4)`
  ctx.fillText('DIAL LEVEL', x0, yT - 12 * d)
  if (!hasLine) {
    ctx.strokeStyle = `rgba(${pal.ink},.08)`
    ctx.lineWidth = d
    ctx.beginPath()
    ctx.moveTo(x0, yB)
    ctx.lineTo(x1, yB)
    ctx.stroke()
    ctx.fillText(sc.lineNote ?? (live ? 'Drawing as the day goes' : 'No dialing yet today'), x0, yB + 16 * d)
  }
  else {
    ctx.strokeStyle = `rgba(${pal.ink},.06)`
    ctx.lineWidth = d
    for (let g = Math.ceil(lo * 2) / 2; g <= hi; g += hi - lo > 3 ? 1 : 0.5) {
      ctx.beginPath()
      ctx.moveTo(x0, Y(g))
      ctx.lineTo(x1, Y(g))
      ctx.stroke()
      ctx.fillStyle = `rgba(${pal.ink},.35)`
      ctx.fillText(g.toFixed(1), x1 + 6 * d, Y(g) + 3.5 * d)
    }
    ctx.fillStyle = `rgba(${pal.ink},.4)`
    ctx.fillText(sc.startLabel, x0, yB + 16 * d)
    ctx.textAlign = 'right'
    ctx.fillText('now', x1, yB + 16 * d)
    ctx.textAlign = 'left'
    const last = Math.max(1, Math.floor((sc.levels.length - 1) * sc.reveal))
    const path = new Path2D()
    path.moveTo(X(sc.levels[0].at), Y(vals[0]))
    for (let i = 1; i <= last; i++) {
      const xm = (X(sc.levels[i - 1].at) + X(sc.levels[i].at)) / 2
      path.bezierCurveTo(xm, Y(vals[i - 1]), xm, Y(vals[i]), X(sc.levels[i].at), Y(vals[i]))
    }
    const area = new Path2D(path)
    area.lineTo(X(sc.levels[last].at), yB)
    area.lineTo(x0, yB)
    area.closePath()
    const shade = ctx.createLinearGradient(0, yT, 0, yB)
    shade.addColorStop(0, `rgba(${live ? RED : energy},${0.22 * power})`)
    shade.addColorStop(1, `rgba(${RED},0)`)
    ctx.fillStyle = shade
    ctx.fill(area)
    ctx.globalCompositeOperation = pal.blend
    ctx.strokeStyle = `rgba(${live ? RED : energy},${0.35 * power})`
    ctx.lineWidth = 8 * d
    ctx.lineJoin = 'round'
    ctx.stroke(path)
    ctx.save()
    ctx.shadowColor = `rgba(${energy},1)`
    ctx.shadowBlur = 12 * d * power
    ctx.strokeStyle = `rgba(${energy},${power})`
    ctx.lineWidth = 2 * d
    ctx.stroke(path)
    ctx.restore()
    const revealedTo = sc.levels[last].at
    const lastDial = sc.marks.findLast(m => m.kind === 'dial')
    for (const m of sc.marks) {
      if (m.at < tFirst || m.at > revealedTo)
        continue
      const [before, after] = around(sc.levels, m.at)
      const px = X(m.at)
      const py = Y(after ?? before ?? vals.at(-1) )
      const col = m.kind === 'reset' ? GREEN : pal.ink
      const pr = ((t + m.at / 997) % 3) / 3
      ctx.strokeStyle = `rgba(${col},${(1 - pr) * 0.55})`
      ctx.lineWidth = 1.3 * d
      ctx.beginPath()
      ctx.arc(px, py, (4 + pr * 14) * d, 0, Math.PI * 2)
      ctx.stroke()
      ctx.fillStyle = `rgba(${col},1)`
      ctx.beginPath()
      ctx.arc(px, py, 3 * d, 0, Math.PI * 2)
      ctx.fill()
      const label = m.kind === 'reset'
        ? 'List reset'
        : m === lastDial && before != null && after != null && before !== after ? `${before.toFixed(1)} → ${after.toFixed(1)}` : null
      if (label) {
        ctx.fillStyle = `rgba(${col},.85)`
        ctx.font = `500 ${10.5 * d}px ${sc.font}`
        ctx.textAlign = 'center'
        ctx.fillText(label, px, py - 12 * d)
        ctx.textAlign = 'left'
      }
    }
    if (sc.reveal >= 1) {
      const fl = (0.7 + 0.3 * Math.sin(t * 9) * Math.sin(t * 5.3)) * power
      const tip = ctx.createRadialGradient(tipX, tipY, 0, tipX, tipY, 22 * d)
      tip.addColorStop(0, `rgba(${pal.flare},${0.95 * fl})`)
      tip.addColorStop(0.35, `rgba(${energy},${0.5 * fl})`)
      tip.addColorStop(1, `rgba(${RED},0)`)
      ctx.fillStyle = tip
      ctx.beginPath()
      ctx.arc(tipX, tipY, 22 * d, 0, Math.PI * 2)
      ctx.fill()
      if (live && !still && Math.random() < dt * 14)
        spray(sc.sparks, tipX, tipY, 1, 70 * d)
    }
  }
  ctx.globalCompositeOperation = pal.blend
  ctx.strokeStyle = `rgba(${pal.ink},.1)`
  ctx.lineWidth = d
  ctx.beginPath()
  ctx.moveTo(x0, railY)
  ctx.lineTo(x1, railY)
  ctx.stroke()
  ctx.fillStyle = `rgba(${pal.ink},.4)`
  ctx.font = `${10.5 * d}px ${sc.font}`
  ctx.fillText(sc.reps.length === 0 ? 'REPS · NONE ON YET' : 'REPS', x0, railY - 16 * d)
  let head                = null
  if (sc.pulse != null) {
    sc.pulse += dt * 0.7
    head = x0 + (x1 - x0) * sc.pulse
    const g = ctx.createLinearGradient(head - 80 * d, 0, head, 0)
    g.addColorStop(0, `rgba(${RED},0)`)
    g.addColorStop(1, `rgba(${HOT},.95)`)
    ctx.strokeStyle = g
    ctx.lineWidth = 2 * d
    ctx.beginPath()
    ctx.moveTo(Math.max(x0, head - 80 * d), railY)
    ctx.lineTo(Math.min(head, x1), railY)
    ctx.stroke()
    if (sc.pulse > 1.05)
      sc.pulse = null
  }
  sc.reps.forEach((r, i) => {
    const px = x0 + (x1 - x0) * (i + 0.5) / sc.reps.length
    if (head != null && Math.abs(head - px) < 6 * d)
      r.flash = 1
    r.flash = Math.max(0, r.flash - dt * 1.5)
    const col = r.st === 'wait' ? pal.ink : REP_COLOR[r.st]
    const on = r.st === 'call' ? 1 : r.st === 'wait' ? 0.4 + 0.2 * Math.sin(t * 2 + i) : 0.65
    const glowR = (16 + 10 * r.flash) * d
    const glow = ctx.createRadialGradient(px, railY, 0, px, railY, glowR)
    glow.addColorStop(0, `rgba(${r.flash > 0.05 ? HOT : col},${on * 0.5 + r.flash * 0.5})`)
    glow.addColorStop(1, `rgba(${col},0)`)
    ctx.fillStyle = glow
    ctx.beginPath()
    ctx.arc(px, railY, glowR, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = `rgba(${col},${0.5 + on * 0.5})`
    ctx.beginPath()
    ctx.arc(px, railY, 3.2 * d, 0, Math.PI * 2)
    ctx.fill()
    if (r.st === 'call') {
      const pr = (t * 0.6 + i * 0.23) % 1
      ctx.strokeStyle = `rgba(${BLUE},${(1 - pr) * 0.5})`
      ctx.lineWidth = d
      ctx.beginPath()
      ctx.arc(px, railY, (4 + pr * 10) * d, 0, Math.PI * 2)
      ctx.stroke()
    }
  })
  for (const p of sc.sparks) {
    p.x += p.vx * dt
    p.y += p.vy * dt
    p.vy += 60 * d * dt
    p.life -= dt * 1.4
    ctx.fillStyle = `rgba(${p.col === PEACH ? pal.flare : p.col},${Math.max(0, p.life)})`
    ctx.beginPath()
    ctx.arc(p.x, p.y, 1.4 * d, 0, Math.PI * 2)
    ctx.fill()
  }
  sc.sparks = sc.sparks.filter(p => p.life > 0)
  ctx.globalCompositeOperation = 'source-over'
}

function ringTip(W        , H        , sets        , goal        )                   {
  const wide = W / H > 1.25
  const gx = wide ? W * 0.81 : W * 0.85
  const gy = wide ? H * 0.46 : H * 0.12
  const gr = wide ? Math.min(H * 0.25, W * 0.12) : Math.min(H * 0.07, W * 0.1)
  const a = -Math.PI / 2 + Math.PI * 2 * (goal > 0 ? Math.min(1, sets / goal) : 0)
  return [gx + Math.cos(a) * gr, gy + Math.sin(a) * gr]
}

    return { spray, draw, ringTip };
  })();

  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ratio = Math.min(devicePixelRatio || 1, 2);
  function play(box, scene, draw, beat) {
    const canvas = box.querySelector('canvas'), ctx = canvas.getContext('2d');
    const fit = () => { const r = canvas.getBoundingClientRect(); canvas.width = Math.max(1, Math.round(r.width * ratio)); canvas.height = Math.max(1, Math.round(r.height * ratio)); };
    let on = false, seen = false, last = 0, clock = 40, since = 0;
    const paint = (dt) => {
      const dark = document.documentElement.dataset.theme === 'dark';
      draw(ctx, scene, canvas.width, canvas.height, clock, dt, ratio, still, INK[dark ? 'dark' : 'light']);
    };
    new ResizeObserver(() => { fit(); paint(0); }).observe(canvas);
    new MutationObserver(() => paint(0)).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    fit(); paint(0);
    const tick = (now) => {
      if (!on) return;
      const dt = Math.min(0.05, (now - last) / 1000) * (still ? 1 / 3 : 1); last = now; clock += dt; since += dt;
      if (!still && since > beat.every) { since = 0; beat.run(canvas); }
      paint(dt);
      requestAnimationFrame(tick);
    };
    new IntersectionObserver(([e]) => { const was = on; on = e.isIntersecting; if (on && !seen) { seen = true; if (!still && beat.start) beat.start(); } if (on && !was) { last = performance.now(); requestAnimationFrame(tick); } }).observe(canvas);
  }

  const m = document.querySelector('[data-graphic="manager"]');
  if (m) {
    const DAY = [[540, 2], [575, 2.2], [612, 2.4], [648, 2.6], [690, 2.4], [735, 2.1], [780, 2.3], [822, 2.6], [868, 2.4], [905, 2.7], [950, 2.9]];
    const levels = []; for (let t = 540; t <= 980; t += 10) levels.push({ at: t * 60000, v: DAY.reduce((v, [a, l]) => (t >= a ? l : v), 2) });
    const reps = ['call', 'wait', 'call', 'call', 'pause', 'call', 'wait', 'call'].map((st) => ({ st, flash: 0 }));
    const sc = { mode: 'running', levels, marks: [{ at: 690 * 60000, kind: 'dial' }, { at: 780 * 60000, kind: 'reset' }, { at: 950 * 60000, kind: 'dial' }], reps, sets: 17, goal: 24, fill: 17 / 24, burst: 0, rings: [], sparks: [], pulse: null, reveal: 1, startLabel: '9:00 AM', lineNote: null, font: getComputedStyle(m).fontFamily };
    const count = m.querySelector('[data-count]'); let n = 0;
    play(m, sc, manager.draw, { every: 3.2, start() { sc.reveal = 0; sc.fill = 0; }, run(canvas) {
      n++; const r = reps[(n * 3) % reps.length]; r.st = r.st === 'call' ? 'wait' : 'call';
      if (n % 2) sc.pulse = 0;
      else if (sc.sets < 22) { sc.sets++; count.textContent = sc.sets; sc.rings.push(0); sc.burst = 1; const [x, y] = manager.ringTip(canvas.width, canvas.height, sc.sets, sc.goal); manager.spray(sc.sparks, x, y, 30, 150 * ratio, HOT); }
    } });
  }
  const s = document.querySelector('[data-graphic="shield"]');
  if (s) {
    const sc = { mode: 'protecting', dots: shield.globe([184], 5), strikes: [], ripples: [], sparks: [], wind: Array.from({ length: 30 }, () => ({ x: Math.random(), y: Math.random(), s: 0.05 + Math.random() * 0.07, l: 0.04 + Math.random() * 0.08, a: 0.15 + Math.random() * 0.3 })), queued: still ? 0 : 1, glow: 0 };
    play(s, sc, shield.draw, { every: 2.6, run() { sc.queued = Math.min(sc.queued + 1, 2); } });
  }
})();
