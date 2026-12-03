"use client"

// Theme de fin d'annee (1er decembre - 6 janvier) : chapeau elastique sur le logo + neige legere.
// Pour le couper tout de suite : NOEL_FORCE = false ; pour le forcer : true.

import { useEffect, useState } from "react"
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
  return (
    <span aria-hidden="true" className="noel-hat" style={{ width: size * 0.9, left: size * 0.74, top: -size * 0.27 }}>
      <svg className="noel-hat-art" viewBox="0 0 50 42" width="100%">
        <path d="M7.5 31 C8.5 18 17 7.5 30 6.4 C36.5 5.9 41.5 9 43.2 14.4 C44.6 18.8 44.2 25 43.4 31 Z" fill="#D93A2E" />
        <path d="M7.5 31 C8.5 18 17 7.5 30 6.4 C24 12 21 21 21.5 31 Z" fill="#B82A20" opacity="0.55" />
        <path d="M33 9.2 C38 10 41.2 13 42.3 17.2" stroke="#F06A5C" strokeWidth="1.6" fill="none" strokeLinecap="round" opacity="0.8" />
        <rect x="3" y="28.5" width="44" height="10.5" rx="5.25" fill="#FFFFFF" stroke="#DDE4EA" strokeWidth="0.9" />
        <path d="M8 36.2 Q25 38.4 42 36.2" stroke="#E7EDF2" strokeWidth="1.4" fill="none" strokeLinecap="round" />
        <circle cx="44.5" cy="12.5" r="5.4" fill="#FFFFFF" stroke="#DDE4EA" strokeWidth="0.9" />
      </svg>
    </span>
  )
}

const FLAKES = [
  { x: 5, s: 3, d: 14, w: 0, dr: 14 }, { x: 15, s: 4, d: 18, w: 3, dr: 18 }, { x: 26, s: 3, d: 13, w: 7, dr: 12 },
  { x: 38, s: 5, d: 20, w: 1.5, dr: 20 }, { x: 49, s: 3, d: 15, w: 9, dr: 14 }, { x: 60, s: 4, d: 17, w: 5, dr: 16 },
  { x: 71, s: 3, d: 14, w: 11, dr: 12 }, { x: 82, s: 5, d: 19, w: 4, dr: 20 }, { x: 92, s: 3, d: 15, w: 8, dr: 14 },
  { x: 33, s: 4, d: 16, w: 12, dr: 16 }, { x: 66, s: 3, d: 13, w: 2, dr: 12 }, { x: 10, s: 4, d: 18, w: 10, dr: 18 },
]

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
    <div aria-hidden="true" className="noel-snow">
      {FLAKES.map((f, i) => (
        <i key={i} style={{ left: f.x + "%", width: f.s, height: f.s, animationDuration: f.d + "s", animationDelay: f.w + "s", ["--noel-drift" as string]: f.dr + "px" }} />
      ))}
    </div>,
    document.body
  )
}
