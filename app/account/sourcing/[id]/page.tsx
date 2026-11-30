"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { useParams } from "next/navigation"
import { Header } from "@/components/header"
import { MobileHeader } from "@/components/mobile-header"
import MobileNav from "@/components/mobile-nav"
import { Footer } from "@/components/footer"
import { useAuth } from "@/lib/admin/auth-context"
import { useApi } from "@/hooks/useApi"
import { SourcingThread } from "@/components/sourcing-thread"

const STATUS: Record<string, string> = {
  PENDING: "En attente",
  IN_REVIEW: "En cours d'étude",
  QUOTED: "Devis reçu",
  RESPONDED: "Réponse reçue",
  COMMANDE: "Commandé",
  STOCK_BAS: "Stock limité",
  CLOSED: "Clôturée",
  ARCHIVED: "Archivée",
}

function dateOf(iso?: string) {
  if (!iso) return ""
  try { return new Date(iso).toLocaleDateString("fr-FR", { day: "2-digit", month: "long", year: "numeric" }) } catch { return String(iso).slice(0, 10) }
}

export default function MySourcingRequestPage() {
  const params = useParams<{ id: string }>()
  const id = params?.id
  const { user, isLoading: authLoading } = useAuth()
  const { fetchWithAuth } = useApi()
  const fetchRef = useRef(fetchWithAuth)
  fetchRef.current = fetchWithAuth

  const [data, setData] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)

  useEffect(() => {
    if (authLoading) return
    if (!user || !id) { setLoading(false); return }
    let alive = true
    setLoading(true); setError(false)
    fetchRef.current(`/api/sourcing/${id}`)
      .then(async (res: Response) => {
        const r = await res.json().catch(() => ({}))
        if (!res.ok || r?.success === false) throw new Error("sourcing")
        if (alive) setData(r?.data?.data ?? r?.data ?? r)
      })
      .catch(() => { if (alive) setError(true) })
      .finally(() => { if (alive) setLoading(false) })
    return () => { alive = false }
  }, [user?.id, id, authLoading])

  const card: React.CSSProperties = { background: "var(--card, var(--background))", border: "1px solid var(--border)", borderRadius: 14, padding: 20 }

  return (
    <div style={{ background: "var(--background)", minHeight: "100vh" }}>
      <Header />
      <MobileHeader />
      <main style={{ maxWidth: 720, margin: "0 auto", padding: "24px 16px 96px" }}>
        <h1 style={{ fontSize: 24, fontWeight: 700, color: "var(--foreground)", marginBottom: 16 }}>Ma demande</h1>

        {authLoading || loading ? (
          <p style={{ color: "var(--muted-foreground)" }}>Chargement…</p>
        ) : !user ? (
          <div style={card}>
            <p style={{ color: "var(--foreground)", fontWeight: 600 }}>Connectez-vous pour voir votre demande.</p>
            <Link href="/login" style={{ display: "inline-block", marginTop: 12, fontWeight: 600, color: "var(--primary, #2563eb)" }}>Se connecter</Link>
          </div>
        ) : error || !data ? (
          <div style={card}>
            <p style={{ color: "var(--foreground)", fontWeight: 600 }}>Impossible de charger cette demande.</p>
            <p style={{ color: "var(--muted-foreground)", marginTop: 6, fontSize: 14 }}>Vérifiez que vous êtes connecté avec le compte qui a envoyé la demande.</p>
          </div>
        ) : (
          <>
            <div style={card}>
              <div style={{ fontSize: 12, color: "var(--muted-foreground)" }}>Produit</div>
              <div style={{ fontSize: 18, fontWeight: 700, color: "var(--foreground)", marginTop: 2 }}>{data.productName || data.title || ""}</div>
              {data.status ? (
                <span style={{ display: "inline-block", marginTop: 12, padding: "4px 10px", borderRadius: 999, fontSize: 12, fontWeight: 600, background: "var(--primary, #2563eb)", color: "#fff" }}>
                  {STATUS[data.status] ?? data.status}
                </span>
              ) : null}
              {data.quantity ? <p style={{ marginTop: 12, fontSize: 14, color: "var(--muted-foreground)" }}>Quantité : {String(data.quantity)} {data.quantityUnit || ""}</p> : null}
              {data.createdAt ? <p style={{ marginTop: 4, fontSize: 14, color: "var(--muted-foreground)" }}>Envoyée le {dateOf(data.createdAt)}</p> : null}
            </div>

            <div style={{ ...card, marginTop: 16 }}>
              <div style={{ fontSize: 16, fontWeight: 700, color: "var(--foreground)" }}>Réponse de l'équipe Adullam</div>
              {data.response ? (
                <>
                  {data.respondedAt ? <div style={{ fontSize: 12, color: "var(--muted-foreground)", marginTop: 2 }}>{dateOf(data.respondedAt)}</div> : null}
                  <div style={{ marginTop: 12, fontSize: 15, lineHeight: 1.65, whiteSpace: "pre-wrap", color: "var(--foreground)" }}>{String(data.response)}</div>
                </>
              ) : (
                <p style={{ marginTop: 8, fontSize: 14, color: "var(--muted-foreground)" }}>Votre demande est en cours de traitement. Vous serez prévenu dès la réponse.</p>
              )}
            </div>
            <SourcingThread requestId={String(data.id || id)} />
          </>
        )}
      </main>
      <Footer />
      <MobileNav />
    </div>
  )
}