import { useEffect, useRef, useState } from "react"

const SECRET_CONFIG = {
  trigger: "NjUsPw==",
  eyebrow: "LjV6IzUvdnotMy4yeiM1L3Z6Ozg1Ly56IzUvdno4Pzk7Lyk/ejU8eiM1L3o7ND56PDUoeiM1Lw==",
  word: "GDY/KSkj",
  key: 0x5a,
}

function decodeSecret(b64, key = 0x5a) {
  try {
    const binary = atob(b64)
    const bytes = new Uint8Array(binary.length)
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i) ^ key
    }
    return new TextDecoder().decode(bytes)
  } catch {
    return ""
  }
}

const COLORS = {
  text: "#ffffff",
  wire: "#2c4234",
  wireHighlight: "#496953",
  socket: "#232a25",
  socketHighlight: "#4a554e",
  pine: "#3d6b47",
  sparkle: "#fff5d6",
}

const BULB_PALETTE = [
  { glass: "#ff4d5a", core: "#ffd6da", glow: "255, 77, 90" },   // cherry red
  { glass: "#ffd166", core: "#fff7dc", glow: "255, 209, 102" }, // warm gold
  { glass: "#38d97c", core: "#d8ffe8", glow: "56, 217, 124" },  // emerald green
  { glass: "#56b8ff", core: "#dff2ff", glow: "86, 184, 255" },  // ice blue
  { glass: "#fff0c2", core: "#ffffff", glow: "255, 232, 170" }, // warm white
]

export default function JaykunLights({ eyebrowRef, arrowRef }) {
  const hostRef = useRef(null)
  const canvasRef = useRef(null)
  const [hiddenWord, setHiddenWord] = useState("jaykun")

  useEffect(() => {
    const host = hostRef.current
    const cv = canvasRef.current
    if (!host || !cv) return

    const g = cv.getContext("2d")
    if (!g) return

    const MOTION = !window.matchMedia("(prefers-reduced-motion: reduce)").matches
    let currentWord = "jaykun"
    let W = 0
    let H = 0
    let dpr = 1
    let S = 0
    let letters = []
    let cache = {}
    let started = false
    let visible = false
    let mx = null
    let my = 0
    let particles = []
    let ambientSnow = []
    let _fl = 0
    let _now = 0
    let raf = 0
    let FONT = '"Skranji", sans-serif'
    let state = "idle"
    let witherTimer = null
    let bottomReached = false
    let lastScrollY = window.scrollY
    let secretUnlocked = false
    let keyBuffer = ""
    let disposed = false
    let pulseOrigin = null // { x, y, t0 }

    const h = (n) => {
      const x = Math.sin(n) * 43758.5453
      return x - Math.floor(x)
    }
    const spr = (t, k = 7, w = 16) =>
      t <= 0 ? 0 : 1 - Math.exp(-t * k) * Math.cos(t * w)
    const eo = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : 1 - Math.pow(1 - t, 3))

    function rng(seed) {
      let s = seed | 0
      return () => {
        s = (s + 0x6d2b79f5) | 0
        let t = Math.imul(s ^ (s >>> 15), 1 | s)
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296
      }
    }

    function bez(a, b, c, d, n) {
      const P = []
      for (let i = 0; i <= n; i++) {
        const t = i / n
        const u = 1 - t
        P.push([
          u * u * u * a[0] +
            3 * u * u * t * b[0] +
            3 * u * t * t * c[0] +
            t * t * t * d[0],
          u * u * u * a[1] +
            3 * u * u * t * b[1] +
            3 * u * t * t * c[1] +
            t * t * t * d[1],
        ])
      }
      return P
    }

    function at(P, u) {
      const n = P.length
      const i = Math.min(n - 2, Math.max(1, Math.round(u * (n - 1))))
      return [
        P[i],
        Math.atan2(P[i + 1][1] - P[i - 1][1], P[i + 1][0] - P[i - 1][0]),
      ]
    }

    function jit(id, f, amp) {
      if (!amp) return [0, 0, 0]
      return [
        (h(id * 1.37 + f * 7.13) * 2 - 1) * amp,
        (h(id * 2.71 + f * 3.11) * 2 - 1) * amp,
        (h(id * 5.3 + f * 1.7) * 2 - 1) * 0.025,
      ]
    }

    function path(c, p, closed) {
      const n = p.length
      if (n < 2) return
      const m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]
      if (closed) {
        const s = m(p[n - 1], p[0])
        c.moveTo(s[0], s[1])
        for (let i = 0; i < n; i++) {
          const q = m(p[i], p[(i + 1) % n])
          c.quadraticCurveTo(p[i][0], p[i][1], q[0], q[1])
        }
        c.closePath()
      } else {
        c.moveTo(p[0][0], p[0][1])
        for (let i = 1; i < n - 1; i++) {
          const q = m(p[i], p[i + 1])
          c.quadraticCurveTo(p[i][0], p[i][1], q[0], q[1])
        }
        c.lineTo(p[n - 1][0], p[n - 1][1])
      }
    }

    const B = {
      stroke: (p, col, w) => {
        g.beginPath()
        path(g, p, false)
        g.strokeStyle = col
        g.lineWidth = w
        g.lineCap = "round"
        g.lineJoin = "round"
        g.stroke()
      },
      text: (ch, x, y, s, col) => {
        g.font = `500 ${s}px ${FONT}`
        g.textAlign = "center"
        g.textBaseline = "alphabetic"
        g.fillStyle = col
        g.fillText(ch, x, y)
      },
    }

    function strand(base, dir, len, amp, waves, ph, bend, n = 36) {
      const P = [[base[0], base[1]]]
      const step = len / n
      let x = base[0]
      let y = base[1]
      for (let i = 1; i <= n; i++) {
        const u = i / n
        const a =
          dir +
          bend * u +
          amp * Math.sin(u * Math.PI * waves + ph) * Math.min(1, u * 3)
        x += Math.cos(a) * step
        y += Math.sin(a) * step
        P.push([x, y])
      }
      return P
    }

    function curl(P, sign, rad) {
      const n = P.length
      const e = P[n - 1]
      const a = Math.atan2(e[1] - P[n - 2][1], e[0] - P[n - 2][0])
      const c = [
        e[0] - Math.sin(a) * sign * rad,
        e[1] + Math.cos(a) * sign * rad,
      ]
      const a0 = Math.atan2(e[1] - c[1], e[0] - c[0])
      for (let i = 1; i <= 14; i++) {
        const u = i / 14
        const t = a0 + sign * u * Math.PI * 1.5
        const rr = rad * (1 - 0.45 * u)
        P.push([c[0] + Math.cos(t) * rr, c[1] + Math.sin(t) * rr])
      }
      return P
    }

    function weave(r, startLayer) {
      const cuts = []
      const nc = 1 + Math.floor(r() * 2)
      for (let i = 0; i < nc; i++) cuts.push(0.2 + r() * 0.6)
      cuts.sort((a, b) => a - b)
      const segs = []
      let u0 = 0
      let layer = startLayer
      for (const c of cuts) {
        if (c <= u0) continue
        segs.push({ u0, u1: c, layer })
        u0 = c
        layer = 1 - layer
      }
      segs.push({ u0, u1: 1, layer })
      return segs
    }

    const layerAt = (segs, u) => {
      for (const s of segs) if (u >= s.u0 && u <= s.u1) return s.layer
      return segs[segs.length - 1].layer
    }

    function mw(ch) {
      if (cache[ch] != null) return cache[ch]
      g.font = `500 100px ${FONT}`
      cache[ch] = g.measureText(ch).width / 100
      return cache[ch]
    }

    function layout() {
      if (!W) return
      const nameEl = host.closest(".bottom-bar-name")
      if (!nameEl) return
      const style = getComputedStyle(nameEl)
      S = parseFloat(style.fontSize)
      FONT = style.fontFamily || FONT
      const letterSpacing = S * 0.02
      const ws = letters.map((l) => mw(l.ch) * S + letterSpacing)
      let x = 0.6 * S
      const y = 3.62 * S
      letters.forEach((l, i) => {
        const w = ws[i]
        l.tx = l.x = x + w / 2
        l.ty = l.y = y
        l.tw = w
        x += w
      })
    }

    function initAmbientSnow() {
      ambientSnow = []
      if (!W || !H) return
      const count = Math.min(24, Math.max(10, Math.round(W / 45)))
      for (let i = 0; i < count; i++) {
        ambientSnow.push({
          x: Math.random() * W,
          y: Math.random() * H,
          r: 0.9 + Math.random() * 1.8,
          vy: 10 + Math.random() * 18,
          vx: (Math.random() - 0.5) * 10,
          ph: Math.random() * Math.PI * 2,
          alpha: 0.22 + Math.random() * 0.35,
        })
      }
    }

    function resize() {
      const r = host.getBoundingClientRect()
      if (!r.width || !r.height) return
      dpr = window.devicePixelRatio || 1
      W = r.width
      H = r.height
      cv.width = Math.round(W * dpr)
      cv.height = Math.round(H * dpr)
      layout()
      if (ambientSnow.length === 0) initAmbientSnow()
    }

    /* ---- string lights generation ---- */
    let globalBulbIndex = 0

    function addString(r, E, nid, o) {
      let P =
        o.pts ||
        strand(
          o.base,
          o.dir,
          o.len,
          0.22 + r() * 0.26,
          1 + r() * 1.2,
          r() * 6.28,
          (r() - 0.5) * 0.9,
          36
        )
      if (o.curlEnd) {
        P = curl(P, r() < 0.5 ? -1 : 1, 0.05 + r() * 0.04)
      }
      const segs = weave(
        r,
        o.layer0 != null ? o.layer0 : r() < 0.45 ? 0 : 1
      )
      const dur = Math.max(280, (o.len || 0.8) * 560)
      E.push({
        t: "wire",
        id: nid(),
        pts: P,
        segs,
        d0: o.d0,
        dur,
        w: o.depth ? 0.85 : 1,
      })

      // Place series bulbs evenly along the cord
      const count = o.bulbs != null ? o.bulbs : Math.max(2, Math.round((o.len || 0.7) * 4.5))
      const startU = o.startU != null ? o.startU : 0.14
      const endU = o.endU != null ? o.endU : 0.94
      let sd = r() < 0.5 ? -1 : 1

      for (let i = 0; i < count; i++) {
        const u =
          count === 1
            ? (startU + endU) / 2
            : startU + ((endU - startU) * i) / (count - 1)
        const [q, a] = at(P, u)
        // Alternate bulbs hanging gently down or splayed outward from the wire
        const naturalAngle = a + sd * (Math.PI * 0.48 + (r() - 0.5) * 0.35)
        const hangMix = o.hangDown ? 0.65 : 0.35
        const bxAngle =
          Math.atan2(
            Math.sin(naturalAngle) * (1 - hangMix) + hangMix,
            Math.cos(naturalAngle) * (1 - hangMix)
          ) + (r() - 0.5) * 0.18
        sd = -sd

        const colorIndex = globalBulbIndex++ % BULB_PALETTE.length
        const isTipBulb = i === count - 1 && o.tipBulb
        E.push({
          t: "bulb",
          id: nid(),
          x: q[0],
          y: q[1],
          a: bxAngle,
          size: (isTipBulb ? 0.095 : 0.07 + r() * 0.025) * (o.depth ? 0.88 : 1),
          color: BULB_PALETTE[colorIndex],
          seq: globalBulbIndex,
          ph: r() * Math.PI * 2,
          layer: isTipBulb ? 1 : layerAt(segs, u),
          d0: o.d0 + dur * u,
        })
      }

      // Add a tiny festive pine sprig occasionally
      if (o.sprig && r() < 0.65) {
        const u = 0.25 + r() * 0.5
        const [q, a] = at(P, u)
        E.push({
          t: "sprig",
          id: nid(),
          x: q[0],
          y: q[1],
          a: a + (r() < 0.5 ? -1 : 1) * (0.6 + r() * 0.4),
          L: 0.11 + r() * 0.07,
          layer: layerAt(segs, u),
          d0: o.d0 + dur * u,
        })
      }

      return P
    }

    function gen(l) {
      if (l.ch === " ") {
        l.els = []
        l.tend = []
        return
      }
      const r = rng(
        (l.ws ^ Math.imul(l.wi + 1, 2654435761)) +
          Math.floor(Math.random() * 1e6)
      )
      const E = []
      let k0 = 0
      const nid = () => l.id * 100 + k0++
      const w = mw(l.ch)
      const inX = () => (r() - 0.5) * w * 0.65

      // Draping upward fairy-light loop across the letter
      const nUp = 1 + (r() < 0.4 ? 1 : 0)
      for (let i = 0; i < nUp; i++) {
        addString(r, E, nid, {
          base: [inX(), -0.05 - r() * 0.2],
          dir: -Math.PI / 2 + (r() - 0.5) * 0.55,
          len: 0.52 + r() * 0.36,
          d0: 40 + i * 120,
          bulbs: 3 + (r() < 0.5 ? 1 : 0),
          curlEnd: r() < 0.35,
          tipBulb: true,
          sprig: true,
        })
      }

      // Main catenary series-light swag connecting neighboring letters
      if (l.prev) {
        const px = -(mw(l.prev.ch) + w) / 2
        const yA = -0.18 - r() * 0.52
        const yB = -0.18 - r() * 0.52
        const a = [inX(), yA]
        const b = [px + (r() - 0.5) * 0.2, yB]
        const sag = 0.28 + r() * 0.32
        const dx = b[0] - a[0]
        const P = bez(
          a,
          [a[0] + dx * 0.28, a[1] + sag],
          [b[0] - dx * 0.28, b[1] + sag],
          b,
          36
        )
        addString(r, E, nid, {
          pts: P,
          len: Math.abs(dx) + sag * 0.8,
          d0: 85,
          bulbs: 4 + (r() < 0.45 ? 1 : 0),
          startU: 0.1,
          endU: 0.9,
          hangDown: true,
          layer0: 1,
          sprig: true,
        })
      }

      // Graceful lower swag under the baseline on alternating letters
      if (r() < 0.55) {
        const a = [-w * 0.38, -0.08 - r() * 0.18]
        const b = [w * 0.38, -0.08 - r() * 0.18]
        const sag = 0.24 + r() * 0.22
        const P = bez(
          a,
          [a[0] + w * 0.22, a[1] + sag],
          [b[0] - w * 0.22, b[1] + sag],
          b,
          28
        )
        addString(r, E, nid, {
          pts: P,
          len: w + sag,
          d0: 150,
          bulbs: 3,
          startU: 0.14,
          endU: 0.86,
          hangDown: true,
          layer0: 1,
        })
      }

      // Leading decorative tail on first letter
      if (l.wi === 0) {
        addString(r, E, nid, {
          base: [-w * 0.32, -0.2 - r() * 0.35],
          dir: Math.PI + (r() - 0.5) * 0.7,
          len: 0.42 + r() * 0.22,
          d0: 110,
          bulbs: 2,
          curlEnd: true,
          hangDown: true,
          layer0: 1,
        })
      }

      l.els = E

      // Trailing cord pigtail on the current last letter
      const T = []
      const tr = rng(l.id * 977 + Math.floor(Math.random() * 1e6))
      addString(tr, T, () => l.id * 100 + 90 + T.length, {
        base: [w * 0.28, -0.15 - tr() * 0.35],
        dir: (tr() - 0.5) * 0.9,
        len: 0.4 + tr() * 0.22,
        d0: 0,
        bulbs: 2,
        curlEnd: true,
        hangDown: true,
        depth: 1,
        layer0: 1,
      })
      l.tend = T
    }

    function genEnd(l, rel) {
      if (!l || l.ch === " ") return
      const r = rng(l.ws + l.wi * 31 + Math.floor(Math.random() * 1e6))
      const E = []
      let k0 = 50
      const nid = () => l.id * 100 + k0++
      const w = mw(l.ch)
      const P = bez(
        [w * 0.15, -0.58],
        [w * 0.65, -0.82],
        [w * 0.85, -0.35],
        [w * 1.15, -0.52],
        28
      )
      addString(r, E, nid, {
        pts: P,
        len: 0.85,
        d0: rel + 60,
        bulbs: 4,
        startU: 0.15,
        endU: 0.95,
        hangDown: true,
        curlEnd: true,
        layer0: 1,
        tipBulb: true,
      })
      l.endEls = E
    }

    /* ---- drawing ---- */
    function strokeRange(P, a, b, col, w) {
      const n = P.length - 1
      const ia = a * n
      const ib = b * n
      const lerp = (t) => {
        const i = Math.min(n - 1, Math.floor(t))
        const f = t - i
        return [
          P[i][0] + (P[i + 1][0] - P[i][0]) * f,
          P[i][1] + (P[i + 1][1] - P[i][1]) * f,
        ]
      }
      const pts = [lerp(ia)]
      for (let i = Math.floor(ia) + 1; i < ib; i++) pts.push(P[i])
      pts.push(lerp(ib))
      if (pts.length >= 2) B.stroke(pts, col, w)
    }

    function drawSprig(bx, by, a, L) {
      if (L < 2) return
      const stemEnd = [bx + Math.cos(a) * L, by + Math.sin(a) * L]
      B.stroke(
        [
          [bx, by],
          stemEnd,
        ],
        COLORS.pine,
        Math.max(1.2, L * 0.08)
      )
      const count = 4
      for (let i = 1; i <= count; i++) {
        const u = i / (count + 0.5)
        const px = bx + Math.cos(a) * L * u
        const py = by + Math.sin(a) * L * u
        const nl = L * 0.42 * (1 - u * 0.35)
        for (const s of [-1, 1]) {
          const na = a + s * 0.85
          B.stroke(
            [
              [px, py],
              [px + Math.cos(na) * nl, py + Math.sin(na) * nl],
            ],
            COLORS.pine,
            Math.max(1, L * 0.055)
          )
        }
      }
    }

    function drawBulb(bx, by, angle, size, color, twinkle, scale) {
      if (scale <= 0.02 || size < 1) return
      const r = size * scale

      g.save()
      g.translate(bx, by)
      g.rotate(angle - Math.PI / 2)

      // Socket cap
      const capW = r * 0.62
      const capH = r * 0.58
      g.fillStyle = COLORS.socket
      g.beginPath()
      g.roundRect(-capW / 2, -r * 0.12, capW, capH, r * 0.12)
      g.fill()
      g.fillStyle = COLORS.socketHighlight
      g.fillRect(-capW / 2 + capW * 0.18, 0, capW * 0.18, capH * 0.72)

      // Bulb body center
      const cy = capH + r * 0.58

      // Soft outer glow halo
      const glowRadius = r * (2.6 + twinkle * 1.45)
      const glowAlpha = Math.min(0.68, (0.2 + twinkle * 0.42) * scale)
      const grad = g.createRadialGradient(0, cy, r * 0.15, 0, cy, glowRadius)
      grad.addColorStop(0, `rgba(${color.glow}, ${glowAlpha})`)
      grad.addColorStop(0.42, `rgba(${color.glow}, ${glowAlpha * 0.38})`)
      grad.addColorStop(1, `rgba(${color.glow}, 0)`)
      g.fillStyle = grad
      g.beginPath()
      g.arc(0, cy, glowRadius, 0, Math.PI * 2)
      g.fill()

      // Teardrop fairy-bulb glass shell
      const bulbTop = capH - r * 0.08
      const bulbBottom = capH + r * 1.45
      g.beginPath()
      g.moveTo(-capW * 0.42, bulbTop)
      g.bezierCurveTo(
        -r * 0.78,
        capH + r * 0.32,
        -r * 0.72,
        capH + r * 1.05,
        0,
        bulbBottom
      )
      g.bezierCurveTo(
        r * 0.72,
        capH + r * 1.05,
        r * 0.78,
        capH + r * 0.32,
        capW * 0.42,
        bulbTop
      )
      g.closePath()
      g.fillStyle = color.glass
      g.globalAlpha = 0.68 + twinkle * 0.32
      g.fill()

      // Inner bright core / filament highlight
      g.beginPath()
      g.ellipse(0, cy * 0.96, r * 0.24, r * 0.36, 0, 0, Math.PI * 2)
      g.fillStyle = color.core
      g.globalAlpha = 0.45 + twinkle * 0.55
      g.fill()

      // Tiny specular glint
      g.beginPath()
      g.ellipse(-r * 0.22, capH + r * 0.46, r * 0.09, r * 0.2, -0.35, 0, Math.PI * 2)
      g.fillStyle = "#ffffff"
      g.globalAlpha = 0.55 + twinkle * 0.35
      g.fill()

      g.restore()
    }

    function wpt(l, x, y) {
      const t = (_now - l.birth) / 1000
      if (t > 0 && t < 2.2) {
        const hh = Math.max(0, (l.y - y) / S)
        const dmp = Math.exp(-t * 3.4)
        const dir = l.id % 2 ? 1 : -1
        x += S * 0.055 * hh * dmp * Math.sin(t * 10) * dir
        y += S * 0.025 * hh * dmp * Math.sin(t * 10 + 1.2)
      }
      if (l.lean) {
        const hh = Math.min(2.4, Math.max(0, (l.y - y) / S))
        const f = hh * hh * 0.45 + hh * 0.45
        x += l.lean[0] * S * 0.09 * f
        y += l.lean[1] * S * 0.045 * f
      }
      return [x, y]
    }

    function drawWire(e, l, age, f, amp, layer, frO, kk = 1) {
      const fr = (frO != null ? frO : eo((age - e.d0) / e.dur)) * kk
      if (fr <= 0) return
      const j = jit(e.id, f, amp)
      const P = e.pts.map((p) =>
        wpt(l, l.x + p[0] * S + j[0], l.y + p[1] * S + j[1])
      )
      const wireW = Math.max(1.5, S * 0.018 * (e.w || 1))
      for (const sg of e.segs) {
        if (sg.layer !== layer) continue
        const b = Math.min(sg.u1, fr)
        if (b <= sg.u0) continue
        strokeRange(P, sg.u0, b, COLORS.wire, wireW)
        strokeRange(P, sg.u0, b, COLORS.wireHighlight, wireW * 0.32)
      }
    }

    function drawEl(e, l, age, f, amp, kk = 1) {
      if (kk <= 0.001) return
      const j = jit(e.id, f, amp)
      const wx = (x, y) => wpt(l, l.x + x * S + j[0], l.y + y * S + j[1])
      if (e.t === "sprig") {
        const sc = spr((age - e.d0) / 1000, 7, 14) * kk
        if (sc <= 0.01) return
        const p = wx(e.x, e.y)
        drawSprig(p[0], p[1], e.a + j[2], e.L * S * sc)
      } else if (e.t === "bulb") {
        const a = age - e.d0
        if (a < 0) return
        const sc = spr(a / 480, 9, 15) * kk
        if (sc <= 0.02) return
        const p = wx(e.x, e.y)

        // Sequential series-lights twinkle wave + gentle shimmer
        let twinkle = 0.72
        if (MOTION) {
          const sec = _now / 1000
          const chase = 0.5 + 0.5 * Math.sin(sec * 3.1 - e.seq * 0.65)
          const shimmer = 0.5 + 0.5 * Math.sin(sec * 6.4 + e.ph)
          twinkle = 0.25 + 0.55 * chase + 0.2 * shimmer
        }

        // Click pulse surge traveling outward from pointerdown
        if (pulseOrigin) {
          const dt = (_now - pulseOrigin.t0) / 1000
          if (dt < 1.6) {
            const d = Math.hypot(p[0] - pulseOrigin.x, p[1] - pulseOrigin.y)
            const waveDist = Math.abs(d - dt * 420)
            if (waveDist < 120) {
              const boost = (1 - waveDist / 120) * (1 - dt / 1.6)
              twinkle = Math.min(1.35, twinkle + boost * 0.85)
            }
          } else {
            pulseOrigin = null
          }
        }

        const sway =
          MOTION ? Math.sin(_now / 1000 * 1.9 + e.ph) * 0.06 + (l.lean ? l.lean[0] * 0.14 : 0) : 0
        drawBulb(p[0], p[1], e.a + sway + j[2], e.size * S, e.color, twinkle, sc)
      }
    }

    function render(now) {
      _now = now
      for (const l of letters) {
        let tx = 0
        let ty = 0
        if (mx != null) {
          const dx = mx - l.x
          const dy = my - (l.y - S * 0.6)
          const d = Math.hypot(dx, dy)
          const reach = Math.max(260, S * 3.2)
          if (d < reach && d > 1) {
            const w = 1 - d / reach
            const s = w * w * (3 - 2 * w)
            tx = (dx / d) * s
            ty = (dy / d) * s
          }
        }
        const c = l.lean || (l.lean = [0, 0])
        c[0] += (tx - c[0]) * 0.07
        c[1] += (ty - c[1]) * 0.07
      }
      const f = MOTION ? Math.floor(now / 180) : 0
      const amp = MOTION ? Math.max(0.4, S * 0.004) : 0
      const WITHER_DUR = 500
      const kd = (l) =>
        l.dead ? Math.max(0, 1 - eo((now - l.dead) / WITHER_DUR)) : 1

      const draw = (layer) => {
        letters.forEach((l, i) => {
          const age = now - l.birth
          if (age < 0) return
          const kk = kd(l)
          if (kk <= 0.001) return
          const each = (e) => {
            if (e.t === "wire") drawWire(e, l, age, f, amp, layer, null, kk)
            else if (e.layer === layer) drawEl(e, l, age, f, amp, kk)
          }
          l.els.forEach(each)
          if (l.endEls) l.endEls.forEach(each)
          if (l.tend && (!letters[i + 1] || letters[i + 1].dead)) {
            l.tend.forEach((e) => {
              if (e.t === "wire") {
                const fr = eo((age - 140) / 420)
                drawWire(e, l, age, f, amp, layer, fr * kk, 1)
              } else if (e.layer === layer) {
                drawEl(e, l, age - 140, f, amp, kk)
              }
            })
          }
        })
      }

      draw(0)
      for (const l of letters) {
        if (now >= l.birth && !l.dead) B.text(l.ch, l.x, l.y, S, COLORS.text)
      }
      draw(1)
    }

    /* ---- gentle snow & click sparkles ---- */
    function spawnSparkles(px, py) {
      pulseOrigin = { x: px, y: py, t0: performance.now() }
      for (let i = 0; i < 16; i++) {
        const ang = (Math.PI * 2 * i) / 16 + (Math.random() - 0.5) * 0.3
        const spd = 28 + Math.random() * 85
        const col = BULB_PALETTE[Math.floor(Math.random() * BULB_PALETTE.length)]
        particles.push({
          x: px,
          y: py,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 20,
          life: 0,
          maxLife: 0.7 + Math.random() * 0.65,
          r: 1.5 + Math.random() * 2.4,
          color: col.glass,
          glow: col.glow,
        })
      }
    }

    function drawAtmosphere(now) {
      const dt = Math.min(0.05, Math.max(0.001, (now - (_fl || now)) / 1000))
      _fl = now

      if (MOTION && started) {
        for (const s of ambientSnow) {
          s.y += s.vy * dt
          s.x += (s.vx + Math.sin(now / 1000 * 0.8 + s.ph) * 8) * dt
          if (s.y > H + 6) {
            s.y = -6
            s.x = Math.random() * W
          }
          if (s.x < -6) s.x = W + 6
          if (s.x > W + 6) s.x = -6
          g.beginPath()
          g.arc(s.x, s.y, s.r, 0, Math.PI * 2)
          g.fillStyle = `rgba(255, 255, 255, ${s.alpha})`
          g.fill()
        }
      }

      particles = particles.filter((p) => {
        p.life += dt
        if (p.life >= p.maxLife) return false
        p.vy += 80 * dt
        p.vx *= 0.97
        p.x += p.vx * dt
        p.y += p.vy * dt
        const a = 1 - p.life / p.maxLife
        g.save()
        g.globalAlpha = a
        g.fillStyle = p.color
        g.shadowColor = `rgba(${p.glow}, 0.9)`
        g.shadowBlur = 8
        g.beginPath()
        g.arc(p.x, p.y, p.r * (0.4 + 0.6 * a), 0, Math.PI * 2)
        g.fill()
        g.restore()
        return true
      })
    }

    function build() {
      globalBulbIndex = 0
      const ws = Math.floor(Math.random() * 1e9)
      letters = []
      let prev = null
      ;[...currentWord].forEach((ch, i) => {
        const l = { ch, id: i + 1, ws, wi: i, prev, birth: 0, dead: null }
        gen(l)
        letters.push(l)
        prev = l
      })
      layout()
    }

    function backspaceOne() {
      const alive = letters.filter((l) => !l.dead)
      if (!alive.length) return false
      const last = alive[alive.length - 1]
      last.dead = performance.now()
      kick()
      return true
    }

    function wither(onComplete) {
      if (state === "withering" || state === "withered") {
        if (typeof onComplete === "function") onComplete()
        return
      }
      if (!started) {
        if (typeof onComplete === "function") onComplete()
        return
      }
      state = "withering"
      kick()

      if (witherTimer) {
        clearInterval(witherTimer)
        witherTimer = null
      }

      backspaceOne()

      witherTimer = setInterval(() => {
        if (disposed) {
          clearInterval(witherTimer)
          return
        }
        const more = backspaceOne()
        if (!more) {
          clearInterval(witherTimer)
          witherTimer = null
          setTimeout(() => {
            if (!disposed && state === "withering") {
              state = "withered"
              g.clearRect(0, 0, W, H)
              if (typeof onComplete === "function") onComplete()
            }
          }, 400)
        }
      }, 120)
    }

    function start() {
      if (state === "growing" && !letters.some((l) => l.dead)) return
      if (witherTimer) {
        clearInterval(witherTimer)
        witherTimer = null
      }
      build()
      state = "growing"
      const now = performance.now()
      letters.forEach((l, i) => {
        l.dead = null
        l.birth = now + 200 + i * 160
      })
      const aliveLetters = letters.filter((l) => l.ch !== " ")
      const last = aliveLetters.length
        ? aliveLetters[aliveLetters.length - 1]
        : letters[letters.length - 1]
      if (last) genEnd(last, last.birth - now)
      started = true
      kick()
    }

    function isAnimating() {
      if (!started) return false
      if (state === "growing") return true
      if (state === "withering") {
        const now = performance.now()
        return (
          letters.some((l) => l.dead && now - l.dead < 600) ||
          particles.length > 0
        )
      }
      if (particles.length > 0) return true
      return visible
    }

    function frame() {
      raf = 0
      if (disposed || (!visible && !isAnimating())) return
      raf = requestAnimationFrame(frame)
      const now = performance.now()
      g.setTransform(dpr, 0, 0, dpr, 0, 0)
      g.clearRect(0, 0, W, H)
      if (started) {
        drawAtmosphere(now)
        render(now)
      }
    }

    function kick() {
      if (!disposed && !raf && (visible || isAnimating())) {
        raf = requestAnimationFrame(frame)
      }
    }

    const local = (e) => {
      const r = cv.getBoundingClientRect()
      return [e.clientX - r.left, e.clientY - r.top]
    }

    const onPointerMove = (e) => {
      const p = local(e)
      mx = p[0]
      my = p[1]
    }
    const onPointerLeave = () => {
      mx = null
    }
    const onPointerUp = (e) => {
      if (e.pointerType !== "mouse") mx = null
    }
    const onPointerDown = (e) => {
      if (!started || state !== "growing") return
      const p = local(e)
      spawnSparkles(p[0], p[1])
      kick()
    }

    function triggerEasterEgg() {
      if (secretUnlocked) return
      if (
        window.matchMedia("(max-width: 768px)").matches ||
        window.matchMedia("(hover: none) and (pointer: coarse)").matches
      ) {
        return
      }
      secretUnlocked = true

      const secretEyebrow = decodeSecret(
        SECRET_CONFIG.eyebrow,
        SECRET_CONFIG.key
      )
      const secretWord = decodeSecret(SECRET_CONFIG.word, SECRET_CONFIG.key)
      if (!secretWord) return

      const arrowBtn =
        arrowRef?.current || document.querySelector(".bottom-bar-arrow")
      if (arrowBtn) {
        arrowBtn.classList.remove("easter-egg-pulse")
        void arrowBtn.offsetWidth
        arrowBtn.classList.add("easter-egg-pulse")
      }

      const eyebrowEl =
        eyebrowRef?.current || document.querySelector(".bottom-bar-eyebrow")
      if (eyebrowEl && secretEyebrow) {
        eyebrowEl.style.opacity = "0"
        eyebrowEl.style.transform = "translateY(-6px)"
        setTimeout(() => {
          if (disposed) return
          eyebrowEl.textContent = secretEyebrow
          eyebrowEl.style.opacity = "1"
          eyebrowEl.style.transform = "translateY(0)"
        }, 380)
      }

      wither(() => {
        if (disposed) return
        currentWord = secretWord
        setHiddenWord(secretWord)
        cache = {}
        requestAnimationFrame(() => {
          if (disposed) return
          resize()
          layout()
          start()
          for (let i = 0; i < 4; i++) {
            setTimeout(() => {
              if (!disposed) {
                spawnSparkles(W * (0.2 + 0.6 * Math.random()), H * 0.55)
              }
            }, 260 + i * 200)
          }
        })
      })
    }

    const onKeyDown = (e) => {
      if (
        window.matchMedia("(max-width: 768px)").matches ||
        window.matchMedia("(hover: none) and (pointer: coarse)").matches
      ) {
        return
      }
      const active = document.activeElement
      if (
        active &&
        (active.tagName === "INPUT" ||
          active.tagName === "TEXTAREA" ||
          active.isContentEditable)
      ) {
        return
      }
      if (e.key && e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
        keyBuffer += e.key.toLowerCase()
        const targetTrigger = (
          SECRET_CONFIG.trigger
            ? decodeSecret(SECRET_CONFIG.trigger, SECRET_CONFIG.key)
            : decodeSecret(SECRET_CONFIG.word, SECRET_CONFIG.key)
        ).toLowerCase()
        if (targetTrigger) {
          if (keyBuffer.length > targetTrigger.length) {
            keyBuffer = keyBuffer.slice(-targetTrigger.length)
          }
          if (keyBuffer === targetTrigger) {
            keyBuffer = ""
            triggerEasterEgg()
          }
        }
      }
    }

    const onDocClick = (e) => {
      const arrow = e.target && e.target.closest(".bottom-bar-arrow")
      if (arrow) {
        window.scrollTo({ top: 0, behavior: "smooth" })
        bottomReached = false
        wither()
      }
    }

    const onScroll = () => {
      const curY = window.scrollY
      const delta = curY - lastScrollY
      lastScrollY = curY

      const r = host.getBoundingClientRect()
      const inViewport = r.top < window.innerHeight && r.bottom > 0

      if (delta < -4) {
        if (
          bottomReached &&
          (state === "growing" || letters.some((l) => !l.dead))
        ) {
          if (r.top > window.innerHeight * 0.15) {
            bottomReached = false
            wither()
          }
        }
      } else if (delta > 4) {
        if (inViewport && r.top < window.innerHeight * 0.85) {
          bottomReached = true
          if (state === "withering" || state === "withered") {
            start()
          }
        }
      }
    }

    window.addEventListener("pointermove", onPointerMove)
    document.addEventListener("pointerleave", onPointerLeave)
    cv.addEventListener("pointerup", onPointerUp)
    cv.addEventListener("pointerdown", onPointerDown)
    window.addEventListener("keydown", onKeyDown)
    document.addEventListener("click", onDocClick, true)
    window.addEventListener("scroll", onScroll, { passive: true })

    const ro = new ResizeObserver(resize)
    ro.observe(host)
    resize()
    build()

    ;(document.fonts
      ? document.fonts.load(`500 100px ${FONT}`).catch(() => {})
      : Promise.resolve()
    ).then(() => {
      if (disposed) return
      cache = {}
      layout()
    })

    const io = new IntersectionObserver(
      (es) => {
        const entry = es[0]
        visible = entry.isIntersecting
        if (entry.isIntersecting) {
          bottomReached = true
          if (state !== "growing") start()
        } else {
          bottomReached = false
          const r = host.getBoundingClientRect()
          if (
            r.top > 0 &&
            (state === "growing" || letters.some((l) => !l.dead))
          ) {
            wither()
          }
        }
        kick()
      },
      { threshold: 0.25 }
    )
    io.observe(host)

    return () => {
      disposed = true
      window.removeEventListener("pointermove", onPointerMove)
      document.removeEventListener("pointerleave", onPointerLeave)
      cv.removeEventListener("pointerup", onPointerUp)
      cv.removeEventListener("pointerdown", onPointerDown)
      window.removeEventListener("keydown", onKeyDown)
      document.removeEventListener("click", onDocClick, true)
      window.removeEventListener("scroll", onScroll)
      ro.disconnect()
      io.disconnect()
      if (raf) cancelAnimationFrame(raf)
      if (witherTimer) clearInterval(witherTimer)
    }
  }, [arrowRef, eyebrowRef])

  return (
    <p className="bottom-bar-name bottom-bar-name-garden">
      <span style={{ visibility: "hidden" }}>{hiddenWord}</span>
      <span id="jaykun-garden" ref={hostRef} role="img" aria-label="jaykun">
        <canvas ref={canvasRef} />
      </span>
    </p>
  )
}
