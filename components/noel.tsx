"use client"

// Theme de fin d'annee (1er decembre - 6 janvier) : chapeau elastique sur le logo + neige legere.
// Pour le couper tout de suite : NOEL_FORCE = false ; pour le forcer : true.

import { useEffect, useRef, useState, type ReactNode } from "react"
import { createPortal } from "react-dom"
import { usePathname } from "next/navigation"

const NOEL_FORCE: boolean | null = null

function isNoelPeriod(d: Date = new Date()): boolean {
  const m = d.getMonth()
  return m === 11 || (m === 0 && d.getDate() <= 6)
}

let noelUsers = 0
let snowOwner: object | null = null

// Decide cote navigateur (apres le chargement) pour eviter tout ecart serveur / navigateur
function useNoel(): boolean {
  const [on, setOn] = useState(false)
  useEffect(() => {
    const active = NOEL_FORCE ?? isNoelPeriod()
    setOn(active)
    if (!active) return
    if (!document.getElementById("nl-css")) {
      const st = document.createElement("style")
      st.id = "nl-css"
      st.textContent = NOEL_CSS
      document.head.appendChild(st)
    }
    noelUsers++
    document.documentElement.classList.add("noel")
    return () => {
      noelUsers--
      if (noelUsers <= 0) document.documentElement.classList.remove("noel")
    }
  }, [])
  return on
}

// "size" = taille de police du logo (px) : le chapeau se cale sur le "d" et suit la taille du texte.
export function NoelHat({ size = 20 }: { size?: number }) {
  const on = useNoel()
  if (!on) return null
  // Ancre de largeur nulle posee sur la ligne de base, juste avant le "a" : le chapeau se cale sur la lettre quelle que soit la police.
  const w = size * 0.85
  const h = (w * 42) / 50
  return (
    <span aria-hidden="true" style={{ display: "inline-block", position: "relative", width: 0, height: 0, verticalAlign: "baseline", pointerEvents: "none", lineHeight: 0 }}>
      
      <span style={{ position: "absolute", display: "block", left: -size * 0.15, bottom: size * 0.28, width: w, height: h, transform: "rotate(-8deg)", transformOrigin: "50% 100%", zIndex: 2, lineHeight: 0 }}>
        <svg className="nl-hat-art" viewBox="0 0 50 42" width={w} height={h} style={{ display: "block", width: w, height: h, maxWidth: "none", overflow: "visible" }}>
          <path d="M7.5 31 C8.5 18 17 7.5 30 6.4 C36.5 5.9 41.5 9 43.2 14.4 C44.6 18.8 44.2 25 43.4 31 Z" fill="#D93A2E" />
          <path d="M7.5 31 C8.5 18 17 7.5 30 6.4 C24 12 21 21 21.5 31 Z" fill="#B82A20" opacity="0.55" />
          <path d="M33 9.2 C38 10 41.2 13 42.3 17.2" stroke="#F06A5C" strokeWidth="1.6" fill="none" strokeLinecap="round" opacity="0.8" />
          <rect x="3" y="28.5" width="44" height="10.5" rx="5.25" fill="#FFFFFF" stroke="#DDE4EA" strokeWidth="0.9" />
          <path d="M8 36.2 Q25 38.4 42 36.2" stroke="#E7EDF2" strokeWidth="1.4" fill="none" strokeLinecap="round" />
          <circle cx="44.5" cy="12.5" r="5.4" fill="#FFFFFF" stroke="#DDE4EA" strokeWidth="0.9" />
        </svg>
      </span>
    </span>
  )
}

// Chapeau pose sur le bouton rond d'Adu (le bouton est en position fixe : le chapeau se place par rapport a lui). size = diametre du bouton.
export function NoelAduHat({ size = 56 }: { size?: number }) {
  const on = useNoel()
  if (!on) return null
  const u = (size * 0.62) / 50
  const h0 = 42 * u
  const w = 56 * u
  const h = 46 * u
  return (
    <span aria-hidden="true" style={{ position: "absolute", display: "block", pointerEvents: "none", lineHeight: 0, zIndex: 3, left: size * 0.08 - 3 * u, top: -(0.93 * h0 - size * 0.17) - 2 * u, width: w, height: h, transform: "rotate(-12deg)", transformOrigin: "50% 100%" }}>
      <svg className="nl-hat-art" viewBox="-3 -2 56 46" width={w} height={h} style={{ display: "block", width: w, height: h, maxWidth: "none", overflow: "visible" }}>
        <path d="M7.5 31 C8.5 18 17 7.5 30 6.4 C36.5 5.9 41.5 9 43.2 14.4 C44.6 18.8 44.2 25 43.4 31 Z" fill="#D93A2E" />
        <path d="M7.5 31 C8.5 18 17 7.5 30 6.4 C24 12 21 21 21.5 31 Z" fill="#B82A20" opacity="0.55" />
        <path d="M33 9.2 C38 10 41.2 13 42.3 17.2" stroke="#F06A5C" strokeWidth="1.6" fill="none" strokeLinecap="round" opacity="0.8" />
        <rect x="3" y="28.5" width="44" height="10.5" rx="5.25" fill="#FFFFFF" stroke="#DDE4EA" strokeWidth="0.9" />
        <circle cx="44.5" cy="12.5" r="5.4" fill="#FFFFFF" stroke="#DDE4EA" strokeWidth="0.9" />
      </svg>
    </span>
  )
}

// Etoiles qui scintillent sur le contour d'une barre de recherche (une a la fois, sobre). Se place comme enfant du conteneur "relative" de l'input
// et se cale toute seule sur l'input (position, taille, rayon des coins).
const EDGE_ORDER = [0, 3, 6, 1, 4, 7, 2, 5]
function edgePoints(w: number, h: number, r0: number) {
  const r = Math.max(0.1, Math.min(r0, h / 2))
  const L = Math.max(0, w - 2 * r)
  const P = 2 * L + 2 * Math.PI * r
  return EDGE_ORDER.map((_, s) => {
    let d = (P * (s + 0.5)) / 8
    if (d < L) return { x: r + d, y: 0.5 }
    d -= L
    if (d < Math.PI * r) { const a = -Math.PI / 2 + d / r; return { x: w - r + r * Math.cos(a), y: r + r * Math.sin(a) } }
    d -= Math.PI * r
    if (d < L) return { x: w - r - d, y: h - 0.5 }
    d -= L
    const a = Math.PI / 2 + d / r
    return { x: r + r * Math.cos(a), y: r + r * Math.sin(a) }
  })
}
export function NoelEdgeStars() {
  const on = useNoel()
  const ref = useRef<HTMLDivElement>(null)
  const [g, setG] = useState<{ l: number; t: number; w: number; h: number; r: number } | null>(null)
  useEffect(() => {
    if (!on) return
    const host = ref.current?.parentElement
    const input = host ? (host.querySelector("input") as HTMLElement | null) : null
    if (!input) return
    const measure = () => {
      const w = input.offsetWidth, h = input.offsetHeight
      if (!w || !h) { setG(null); return }
      const br = parseFloat(getComputedStyle(input).borderTopLeftRadius) || 0
      setG({ l: input.offsetLeft, t: input.offsetTop, w, h, r: br })
    }
    measure()
    if (typeof ResizeObserver === "undefined") return
    const ro = new ResizeObserver(measure)
    ro.observe(input)
    return () => ro.disconnect()
  }, [on])
  if (!on) return null
  const pts = g ? edgePoints(g.w, g.h, g.r) : []
  return (
    <div ref={ref} aria-hidden="true" className="nl-edge" style={g ? { left: g.l, top: g.t, width: g.w, height: g.h } : { display: "none" }}>
      {pts.map((p, s) => (
        <i key={s} style={{ left: p.x, top: p.y, animationDelay: EDGE_ORDER.indexOf(s) * 0.7 + "s" }} />
      ))}
    </div>
  )
}

const NOEL_CSS = `.nl-hat-art { animation: nl-hop 6.5s infinite; transform-origin: 50% 100%; }
@keyframes nl-hop {
  0%   { transform: translateY(0) scale(1, 1); animation-timing-function: cubic-bezier(.2, .7, .3, 1); }
  5.2% { transform: translateY(-32%) scale(.9, 1.16); animation-timing-function: cubic-bezier(.5, 0, .9, .5); }
  8%   { transform: translateY(0) scale(1.15, .82); animation-timing-function: ease-out; }
  10.5% { transform: translateY(-9%) scale(.96, 1.07); animation-timing-function: ease-in-out; }
  13%  { transform: translateY(0) scale(1.06, .94); animation-timing-function: ease-out; }
  15%  { transform: translateY(-2.5%) scale(.99, 1.02); animation-timing-function: ease-in-out; }
  17%, 100% { transform: translateY(0) scale(1, 1); }
}
.nl-snow i { position: absolute; top: -10px; border-radius: 50%; display: block; background: var(--noel-flake, rgba(150, 175, 200, .55)); opacity: 0; animation: nl-fall linear infinite; will-change: transform; }
.dark .nl-snow i { --noel-flake: rgba(255, 255, 255, .7); }
@keyframes nl-fall {
  0%   { transform: translate3d(0, -10px, 0); opacity: 0; }
  8%   { opacity: .85; }
  50%  { transform: translate3d(var(--noel-drift, 14px), 52vh, 0); }
  90%  { opacity: .7; }
  100% { transform: translate3d(calc(var(--noel-drift, 14px) * -1), 108vh, 0); opacity: 0; }
}
html.noel body { background-image: radial-gradient(900px 320px at 50% -140px, rgba(212, 55, 43, .12), transparent 70%), radial-gradient(700px 280px at 0% -110px, rgba(22, 120, 70, .09), transparent 70%); background-repeat: no-repeat; }
html.noel.dark body { background-image: radial-gradient(900px 320px at 50% -140px, rgba(212, 55, 43, .20), transparent 70%), radial-gradient(700px 280px at 0% -110px, rgba(22, 140, 80, .16), transparent 70%); }
@media (max-width: 640px) { .nl-snow i:nth-child(n+7) { display: none; } }
.nl-orn { display: inline-block; vertical-align: middle; margin-left: .55em; position: relative; line-height: 0; pointer-events: none; text-transform: none; }
.nl-orn svg { display: block; width: auto; overflow: visible; }
.nl-orn-sleigh svg { height: 1.7em; }
.nl-orn-gifts svg { height: 1.6em; animation: nl-gbob 5s ease-in-out infinite; }
.nl-sleigh { animation: nl-fly 9s infinite; transform-origin: 20% 100%; }
@keyframes nl-fly {
  0%, 52% { transform: translate(0, 0) rotate(0); opacity: 1; }
  56% { transform: translate(-2%, 2%) rotate(-4deg); }
  62% { transform: translate(18%, -12%) rotate(-10deg); opacity: 1; }
  72% { transform: translate(58%, -50%) rotate(-16deg) scale(.82); opacity: .9; }
  80% { transform: translate(105%, -90%) rotate(-18deg) scale(.55); opacity: 0; }
  81%, 88% { transform: translate(-30%, 8%) rotate(0); opacity: 0; }
  100% { transform: translate(0, 0) rotate(0); opacity: 1; }
}
.nl-bob { animation: nl-bobk 3s ease-in-out infinite; transform-box: fill-box; }
@keyframes nl-bobk { 50% { transform: translateY(-1.5px); } }
.nl-lamp { animation: nl-lampk 1.8s ease-in-out infinite; }
@keyframes nl-lampk { 0%, 100% { opacity: .45; } 50% { opacity: 1; } }
.nl-trail b { position: absolute; left: 35%; bottom: 25%; width: 3px; height: 3px; border-radius: 50%; background: #F7D06B; box-shadow: 0 0 6px #F7D06B; opacity: 0; animation: nl-trailk 9s infinite; }
.nl-trail b:nth-child(2) { animation-delay: .12s; } .nl-trail b:nth-child(3) { animation-delay: .24s; }
@keyframes nl-trailk { 0%, 58% { opacity: 0; transform: translate(0, 0); } 64% { opacity: 1; } 80% { opacity: 0; transform: translate(48px, -26px); } 100% { opacity: 0; } }
.nl-g { animation: none; transform-box: fill-box; transform-origin: 50% 100%; }
.nl-g2 { animation-delay: -1.6s; } .nl-g3 { animation-delay: -3.2s; }
@keyframes nl-gbob { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-1.2px); } }
.nl-bow { transform-box: fill-box; transform-origin: 50% 100%; animation: none; }
@keyframes nl-sway { 50% { transform: rotate(2.5deg) scale(1.02); } }
.nl-glint { opacity: 0; animation: nl-glintk 6s infinite; }
@keyframes nl-glintk { 0%, 70% { opacity: 0; transform: translateX(-30px); } 78% { opacity: .5; } 90%, 100% { opacity: 0; transform: translateX(60px); } }
.nl-sp { animation: nl-spk 2.6s infinite; transform-box: fill-box; transform-origin: center; }
.nl-sp2 { animation-delay: 1.3s; }
@keyframes nl-spk { 0%, 100% { opacity: .15; transform: scale(.6); } 50% { opacity: 1; transform: scale(1); } }
.nl-wire { position: absolute; top: 0; left: 0; width: 100%; height: 16px; overflow: visible; }
.nl-wire path { fill: none; stroke: rgba(90, 100, 110, .5); stroke-width: 1; vector-effect: non-scaling-stroke; }
.dark .nl-wire path { stroke: rgba(200, 210, 220, .35); }
.nl-bulb { position: absolute; width: 6px; height: 8px; margin-left: -3px; border-radius: 50% 50% 45% 45%; background: var(--c); opacity: .3; transition: opacity .7s ease calc(var(--k) * 80ms), box-shadow .7s ease calc(var(--k) * 80ms); }
.dark .nl-bulb { opacity: 1; box-shadow: 0 0 7px 2px var(--c); }
.nl-bulb::after { content: ""; position: absolute; left: 1px; right: 2px; top: 1px; height: 3px; border-radius: 50%; background: rgba(255, 255, 255, .75); opacity: 0; }
.dark .nl-bulb::after { animation: nl-bulbtw 3.2s ease-in-out infinite; animation-delay: calc(var(--k) * -.37s); }
@keyframes nl-bulbtw { 0%, 100% { opacity: .15; } 50% { opacity: .9; } }

.nl-nb { position: absolute; width: 5px; height: 7px; margin-left: -2.5px; border-radius: 50% 50% 45% 45%; background: var(--c); opacity: .3; transition: opacity .7s ease calc(var(--k) * 80ms); }
.dark .nl-nb { opacity: .5; animation: nl-nbwave 8s ease-in-out infinite; animation-delay: calc(var(--k) * .4s); }
@keyframes nl-nbwave { 0% { opacity: .5; box-shadow: 0 0 0 0 var(--c); } 7% { opacity: 1; box-shadow: 0 0 8px 3px var(--c); } 17% { opacity: .5; box-shadow: 0 0 2px 0 var(--c); } 100% { opacity: .5; box-shadow: 0 0 0 0 var(--c); } }
@media (prefers-reduced-motion: reduce) { .dark .nl-nb { animation: none; } }

.nl-ring { position: absolute; left: 50%; top: 50%; width: 0; height: 0; pointer-events: none; display: none; }
.dark .nl-ring { display: block; }
.nl-ring b { position: absolute; left: -1.5px; top: -1.5px; width: 3px; height: 3px; border-radius: 50%; background: #F7D06B; box-shadow: 0 0 6px 1px rgba(247, 208, 107, .85); opacity: 0; transform: translate(var(--x), var(--y)); animation: nl-ringk 10s ease-in-out infinite; animation-delay: calc(var(--s) * 2s + var(--j) * .17s); }
@keyframes nl-ringk { 0% { opacity: 0; } 2% { opacity: 1; } 9% { opacity: 0; } 100% { opacity: 0; } }
.nl-ring-on b { animation-name: nl-ringon; animation-duration: 3.2s; animation-delay: calc(var(--j) * .4s); }
@keyframes nl-ringon { 0% { opacity: 0; } 12% { opacity: 1; } 48% { opacity: 0; } 100% { opacity: 0; } }
@media (prefers-reduced-motion: reduce) { .nl-ring { display: none !important; } }

.nl-trace { position: absolute; inset: 0; pointer-events: none; display: none; opacity: 0; contain: layout style; animation: nl-trwin2 2.1s ease-in-out forwards; }
.dark .nl-trace { display: block; }
.nl-trace svg { display: block; width: 100%; height: 100%; overflow: visible; filter: drop-shadow(0 0 2.5px rgba(247, 208, 107, .9)); }
.nl-trace svg * { stroke: #F7D06B !important; stroke-width: 2.2 !important; stroke-linecap: round; stroke-dasharray: 0.01 5.2; animation: nl-trdrift 3.2s linear infinite, nl-trtw 1.9s ease-in-out infinite; }
.nl-trace svg *:nth-child(2n) { animation-delay: -.9s, -.6s; }
.nl-trace svg *:nth-child(3n) { animation-delay: -1.7s, -1.2s; }
@keyframes nl-trwin { 0% { opacity: 0; } 3% { opacity: 1; } 18% { opacity: 1; } 22% { opacity: 0; } 100% { opacity: 0; } }
@keyframes nl-trwin2 { 0% { opacity: 0; } 15% { opacity: 1; } 75% { opacity: 1; } 100% { opacity: 0; } }
@keyframes nl-trdrift { to { stroke-dashoffset: -5.21; } }
@keyframes nl-trtw { 0%, 100% { opacity: .2; } 50% { opacity: 1; } }
.nl-trace-on { animation: none; opacity: 1; }
.nl-trace-on svg * { stroke-dasharray: 0.01 7.4; }
@media (prefers-reduced-motion: reduce) { .nl-trace { display: none !important; } }
.nl-snow { contain: strict; }
.nl-edge { position: absolute; pointer-events: none; z-index: 11; }
.nl-edge i { position: absolute; width: 8px; height: 8px; margin: -4px 0 0 -4px; background: #E3A71B; clip-path: polygon(50% 0, 62% 38%, 100% 50%, 62% 62%, 50% 100%, 38% 62%, 0 50%, 38% 38%); opacity: 0; animation: nl-edgetw 5.6s ease-in-out infinite; }
.dark .nl-edge i { background: #F7D06B; }
@keyframes nl-edgetw { 0% { opacity: 0; transform: scale(.3) rotate(0); } 7% { opacity: 1; transform: scale(1) rotate(22deg); } 14%, 100% { opacity: 0; transform: scale(.4) rotate(45deg); } }
@media (prefers-reduced-motion: reduce) { .nl-edge { display: none !important; } }
@media (prefers-reduced-motion: reduce) { .nl-sleigh, .nl-bob, .nl-lamp, .nl-trail b, .nl-g, .nl-bow, .nl-glint, .nl-sp, .nl-bulb::after { animation: none !important; } }

@media (prefers-reduced-motion: reduce) { .nl-hat-art { animation: none; } .nl-snow { display: none; } }
`


const FLAKES = [
  { x: 5, s: 3, d: 14, w: 0, dr: 14 }, { x: 15, s: 4, d: 18, w: 3, dr: 18 }, { x: 26, s: 3, d: 13, w: 7, dr: 12 },
  { x: 38, s: 5, d: 20, w: 1.5, dr: 20 }, { x: 49, s: 3, d: 15, w: 9, dr: 14 }, { x: 60, s: 4, d: 17, w: 5, dr: 16 },
  { x: 71, s: 3, d: 14, w: 11, dr: 12 }, { x: 82, s: 5, d: 19, w: 4, dr: 20 }, { x: 92, s: 3, d: 15, w: 8, dr: 14 },
  { x: 33, s: 4, d: 16, w: 12, dr: 16 }, { x: 66, s: 3, d: 13, w: 2, dr: 12 }, { x: 10, s: 4, d: 18, w: 10, dr: 18 },
]


const LIGHT_COLORS = ["#E0453A", "#F5C451", "#2DAE79", "#FFF3D6"]
const LIGHT_PATH = "M0 2" + Array.from({ length: 6 }, (_, k) => " Q " + (k * 100 + 50) + " 14 " + (k * 100 + 100) + " 2").join("")
const LIGHT_BULBS = Array.from({ length: 24 }, (_, i) => {
  const k = Math.floor(i / 4)
  const f = [0.14, 0.38, 0.62, 0.86][i % 4]
  return { x: ((k * 100 + 100 * f) / 600) * 100, y: 2 + 24 * f * (1 - f), c: LIGHT_COLORS[i % 4] }
})

// Guirlande en haut de page : eteinte en mode clair, allumee en cascade en mode sombre (tout en CSS, suit la classe "dark")
function NoelLights() {
  return (
    <div aria-hidden="true" style={{ position: "fixed", top: 0, left: 0, right: 0, height: 16, pointerEvents: "none", zIndex: 9998 }}>
      
      <svg className="nl-wire" viewBox="0 0 600 16" preserveAspectRatio="none"><path d={LIGHT_PATH} /></svg>
      {LIGHT_BULBS.map((b, i) => (
        <span key={i} className="nl-bulb" style={{ left: b.x + "%", top: b.y, ["--c" as string]: b.c, ["--k" as string]: i }} />
      ))}
    </div>
  )
}


const NAV_PATH = "M0 1" + Array.from({ length: 5 }, (_, k) => " Q " + (k * 100 + 50) + " 9 " + (k * 100 + 100) + " 1").join("")
const NAV_BULBS = Array.from({ length: 15 }, (_, i) => {
  const k = Math.floor(i / 3)
  const f = [0.2, 0.5, 0.8][i % 3]
  return { x: ((k * 100 + 100 * f) / 500) * 100, y: 1 + 16 * f * (1 - f), c: LIGHT_COLORS[(i + 1) % 4] }
})

// Guirlande posee sur le bord haut de la barre du bas (mobile) : eteinte en clair, vague de lumiere lente en sombre
export function NoelNavLights() {
  const on = useNoel()
  const path = usePathname()
  if (!on) return null
  if (path && /^\/(checkout|payment|paiement|panier|cart)/.test(path)) return null
  return (
    <div aria-hidden="true" style={{ position: "absolute", top: -12, left: 0, right: 0, height: 14, pointerEvents: "none" }}>
      
      <svg className="nl-wire" viewBox="0 0 500 14" preserveAspectRatio="none" style={{ height: 14 }}><path d={NAV_PATH} /></svg>
      {NAV_BULBS.map((b, i) => (
        <span key={i} className="nl-nb" style={{ left: b.x + "%", top: b.y, ["--c" as string]: b.c, ["--k" as string]: i }} />
      ))}
    </div>
  )
}


const RING_DOTS = Array.from({ length: 8 }, (_, j) => {
  const a = (j * 45 + 20) * (Math.PI / 180)
  const rx = 14 + (j % 2) * 2.5
  const ry = 11.5 + (j % 2) * 2
  return { x: Math.round(Math.cos(a) * rx * 10) / 10, y: Math.round(Math.sin(a) * ry * 10) / 10 }
})

// Lucioles sur le contour d'une icone de la barre du bas : un bouton a la fois (mode sombre), le bouton actif scintille en continu
export function NoelIconRing({ slot, active }: { slot: number; active?: boolean }) {
  const on = useNoel()
  if (!on) return null
  return (
    <span aria-hidden="true" className={"nl-ring" + (active ? " nl-ring-on" : "")}>
      
      {RING_DOTS.map((d, j) => (
        <b key={j} style={{ ["--x" as string]: d.x + "px", ["--y" as string]: d.y + "px", ["--s" as string]: slot, ["--j" as string]: j }} />
      ))}
    </span>
  )
}


// Etoiles sur le trace meme de l'icone (mode sombre) : un bouton a la fois, le bouton actif scintille en continu
export function NoelIconTrace({ slot, active, icon }: { slot: number; active?: boolean; icon: ReactNode }) {
  const on = useNoel()
  const [turn, setTurn] = useState(false)
  // Un seul bouton a la fois : chaque bouton ne monte son effet que pendant sa fenetre de 2 s (cycle de 10 s), le reste du temps rien n'est dessine
  useEffect(() => {
    if (!on || active) return
    const check = () => setTurn(!document.hidden && Math.floor(Date.now() / 2000) % 5 === slot)
    check()
    const id = setInterval(check, 400)
    return () => clearInterval(id)
  }, [on, active, slot])
  if (!on || (!active && !turn)) return null
  return (
    <span aria-hidden="true" className={"nl-trace" + (active ? " nl-trace-on" : "")}>
      {icon}
    </span>
  )
}

export function NoelOrnament({ kind }: { kind: "sleigh" | "gifts" }) {
  const on = useNoel()
  if (!on) return null
  return (
    <span aria-hidden="true" className={"nl-orn nl-orn-" + kind}>
      
      {kind === "sleigh" ? (
        <>
          <span className="nl-trail"><b /><b /><b /></span>
          <svg className="nl-sleigh" viewBox="0 0 120 64"><g className="nl-bob">
 <defs><radialGradient id="g"><stop offset="0" stopColor="#FFE9A8"/><stop offset="1" stopColor="#FFE9A8" stopOpacity="0"/></radialGradient></defs>
 
 <path d="M26 36 C22 18 40 10 52 16 C64 10 76 20 72 36 Z" fill="#8C5A32"/>
 <path d="M30 32 C28 22 38 16 46 18" stroke="#A77146" strokeWidth="2" fill="none" strokeLinecap="round"/>
 <rect x="34" y="12" width="15" height="14" rx="1.5" fill="#1F8A5B"/><rect x="40" y="12" width="3" height="14" fill="#F5C451"/><rect x="34" y="17.5" width="15" height="3" fill="#F5C451"/>
 <rect x="52" y="6" width="14" height="14" rx="1.5" fill="#D93A2E"/><rect x="57.5" y="6" width="3" height="14" fill="#fff"/><rect x="52" y="11.5" width="14" height="3" fill="#fff"/>
 <path d="M59 6 C54 0 51 4 59 6 C67 4 64 0 59 6Z" fill="#fff"/>
 <circle cx="68" cy="19" r="6" fill="#F5C451"/><path d="M68 13V25M62 19H74" stroke="#D93A2E" strokeWidth="1.4"/>
 
 <path d="M14 38 L20 26 H84 C94 26 100 32 104 42 L98 50 H18 Z" fill="#C8302A"/>
 <path d="M20 26 H84 C94 26 100 32 104 42" stroke="#F5C451" strokeWidth="2.4" fill="none" strokeLinecap="round"/>
 <path d="M24 40 H96" stroke="#9E221D" strokeWidth="1.5"/>
 
 <path d="M6 58 H92 C104 58 112 54 112 44 C112 40 108 38 105 41" stroke="#F5C451" strokeWidth="3" fill="none" strokeLinecap="round"/>
 <path d="M30 50 V57 M80 50 V57" stroke="#E0A93A" strokeWidth="2.6" strokeLinecap="round"/>
 
 <circle className="nl-lamp" cx="108" cy="40" r="9" fill="url(#g)"/><circle className="nl-lamp" cx="108" cy="40" r="3" fill="#FFE9A8"/>
 <circle className="nl-lamp" cx="14" cy="38" r="8" fill="url(#g)"/><circle className="nl-lamp" cx="14" cy="38" r="2.6" fill="#FFE9A8"/>
 <circle className="nl-lamp" cx="60" cy="33" r="1.8" fill="#FFE9A8"/>
</g></svg>
        </>
      ) : (
        <svg viewBox="0 0 140 84">
<defs>
 <linearGradient id="gr1" x1="0" x2="1"><stop offset="0" stopColor="#1B7A50"/><stop offset=".55" stopColor="#23996A"/><stop offset="1" stopColor="#156141"/></linearGradient>
 <linearGradient id="rd" x1="0" x2="1"><stop offset="0" stopColor="#B9261F"/><stop offset=".55" stopColor="#E0453A"/><stop offset="1" stopColor="#A31F19"/></linearGradient>
 <linearGradient id="gd" x1="0" x2="1"><stop offset="0" stopColor="#D79B2C"/><stop offset=".5" stopColor="#F7D06B"/><stop offset="1" stopColor="#C98B20"/></linearGradient>
 <linearGradient id="rb" x1="0" x2="1"><stop offset="0" stopColor="#E9B94C"/><stop offset=".5" stopColor="#FFE59A"/><stop offset="1" stopColor="#D9A236"/></linearGradient>
 <linearGradient id="rw" x1="0" x2="1"><stop offset="0" stopColor="#E4E8EC"/><stop offset=".5" stopColor="#fff"/><stop offset="1" stopColor="#D5DBE1"/></linearGradient>
 <linearGradient id="lid1" x1="0" y1="0" y2="1"><stop offset="0" stopColor="#2DAE79"/><stop offset="1" stopColor="#1B7A50"/></linearGradient>
 <linearGradient id="lid2" x1="0" y1="0" y2="1"><stop offset="0" stopColor="#EE5A4D"/><stop offset="1" stopColor="#C8302A"/></linearGradient>
 <linearGradient id="lid3" x1="0" y1="0" y2="1"><stop offset="0" stopColor="#FFE08A"/><stop offset="1" stopColor="#E0A93A"/></linearGradient>
 <linearGradient id="sh" x1="0" x2="1"><stop offset="0" stopColor="#fff" stopOpacity="0"/><stop offset=".5" stopColor="#fff" stopOpacity=".6"/><stop offset="1" stopColor="#fff" stopOpacity="0"/></linearGradient>
 <clipPath id="c1"><rect x="6" y="40" width="48" height="36" rx="2"/></clipPath>
</defs>
<ellipse cx="70" cy="78" rx="62" ry="4.5" fill="#000" opacity=".16"/>

<g className="nl-g">
 <rect x="8" y="42" width="44" height="34" rx="2" fill="url(#gr1)"/>
 <rect x="22" y="42" width="16" height="34" fill="url(#rb)"/><rect x="22" y="42" width="3" height="34" fill="#fff" opacity=".25"/>
 <rect x="8" y="42" width="44" height="3" fill="#000" opacity=".12"/>
 <rect x="5" y="34" width="50" height="11" rx="2" fill="url(#lid1)"/><rect x="5" y="43" width="50" height="2.4" fill="#000" opacity=".2"/>
 <rect x="22" y="34" width="16" height="11" fill="url(#rb)"/>
 <rect x="5" y="34" width="50" height="2" rx="1" fill="#fff" opacity=".28"/>
 <g className="nl-bow"><path d="M30 34 C18 18 8 28 28 34Z" fill="url(#rb)"/><path d="M30 34 C42 18 52 28 32 34Z" fill="url(#rb)"/><path d="M30 34 C24 28 20 28 22 31" stroke="#B88220" strokeWidth=".8" fill="none"/><path d="M30 34 C36 28 40 28 38 31" stroke="#B88220" strokeWidth=".8" fill="none"/><ellipse cx="30" cy="33.6" rx="3.6" ry="3" fill="#E9B94C"/><ellipse cx="29.4" cy="32.8" rx="1.3" ry=".9" fill="#fff" opacity=".6"/></g>
 <g clipPath="url(#c1)"><rect className="nl-glint" x="8" y="34" width="14" height="50" fill="url(#sh)" transform="skewX(-18)"/></g>
</g>

<g className="nl-g nl-g2">
 <rect x="62" y="52" width="34" height="24" rx="2" fill="url(#rd)"/>
 <rect x="73" y="52" width="12" height="24" fill="url(#rw)"/><rect x="73" y="52" width="2.4" height="24" fill="#fff" opacity=".5"/>
 <rect x="62" y="52" width="34" height="2.4" fill="#000" opacity=".14"/>
 <rect x="59.5" y="45.5" width="39" height="9" rx="2" fill="url(#lid2)"/><rect x="59.5" y="52.6" width="39" height="2" fill="#000" opacity=".2"/>
 <rect x="73" y="45.5" width="12" height="9" fill="url(#rw)"/><rect x="59.5" y="45.5" width="39" height="1.8" rx=".9" fill="#fff" opacity=".28"/>
 <g className="nl-bow" style={{animationDelay: "-1s"}}><path d="M79 45.5 C70 33 62 40 77 45.5Z" fill="url(#rw)" stroke="#CDD3DA" strokeWidth=".4"/><path d="M79 45.5 C88 33 96 40 81 45.5Z" fill="url(#rw)" stroke="#CDD3DA" strokeWidth=".4"/><ellipse cx="79" cy="45.2" rx="3" ry="2.5" fill="#EEF1F4" stroke="#CDD3DA" strokeWidth=".4"/></g>
</g>

<g className="nl-g nl-g3">
 <rect x="106" y="58" width="26" height="18" rx="2" fill="url(#gd)"/>
 <rect x="115" y="58" width="8" height="18" fill="url(#rd)"/><rect x="115" y="58" width="1.8" height="18" fill="#fff" opacity=".3"/>
 <rect x="104" y="52.5" width="30" height="7.5" rx="2" fill="url(#lid3)"/><rect x="104" y="58.2" width="30" height="1.8" fill="#000" opacity=".18"/>
 <rect x="115" y="52.5" width="8" height="7.5" fill="url(#rd)"/><rect x="104" y="52.5" width="30" height="1.6" rx=".8" fill="#fff" opacity=".4"/>
 <g className="nl-bow" style={{animationDelay: "-2s"}}><path d="M119 52.5 C112 43 106 49 117 52.5Z" fill="url(#rd)"/><path d="M119 52.5 C126 43 132 49 121 52.5Z" fill="url(#rd)"/><ellipse cx="119" cy="52.2" rx="2.6" ry="2.1" fill="#C8302A"/></g>
</g>
<path className="nl-sp" d="M124 22l1.5 3.6 3.6 1.5-3.6 1.5-1.5 3.6-1.5-3.6-3.6-1.5 3.6-1.5z" fill="#F7D06B"/>
<path className="nl-sp nl-sp2" d="M96 10l1.1 2.7 2.7 1.1-2.7 1.1-1.1 2.7-1.1-2.7-2.7-1.1 2.7-1.1z" fill="#F7D06B"/>
</svg>
      )}
    </span>
  )
}

// Neige fixe sur toute la page (ne bloque aucun clic) ; absente sur le tunnel de commande et de paiement.
export function NoelSnow() {
  const on = useNoel()
  const path = usePathname()
  const [master, setMaster] = useState(false)
  // Une seule neige meme si deux en-tetes (ordinateur / mobile) sont montes
  useEffect(() => {
    if (!on) return
    const me = {}
    if (!snowOwner) { snowOwner = me; setMaster(true) }
    return () => { if (snowOwner === me) snowOwner = null }
  }, [on])
  if (!on || !master || typeof document === "undefined") return null
  if (path && /^\/(checkout|payment|paiement|panier|cart)/.test(path)) return null
  return createPortal(
    <>
    <NoelLights />
    <div aria-hidden="true" className="nl-snow" style={{ position: "fixed", top: 0, left: 0, right: 0, bottom: 0, pointerEvents: "none", zIndex: 40, overflow: "hidden" }}>
      
      {FLAKES.map((f, i) => (
        <i key={i} style={{ left: f.x + "%", width: f.s, height: f.s, animationDuration: f.d + "s", animationDelay: f.w + "s", ["--noel-drift" as string]: f.dr + "px" }} />
      ))}
    </div>
    </>,
    document.body
  )
}