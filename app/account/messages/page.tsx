"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { Header } from "@/components/header"
import { MobileHeader } from "@/components/mobile-header"
import MobileNav from "@/components/mobile-nav"
import { Footer } from "@/components/footer"
import { useAuth } from "@/lib/admin/auth-context"
import { useApi } from "@/hooks/useApi"

type Thread = {
  id: string
  subject: string | null
  updatedAt: string
  last: { sender: "CLIENT" | "TEAM"; body: string; createdAt: string } | null
  unread: number
}

function when(iso: string) {
  try { return new Date(iso).toLocaleDateString("fr-FR", { day: "2-digit", month: "short", year: "numeric" }) } catch { return "" }
}

export default function MyMessagesPage() {
  const { user, isLoading: authLoading } = useAuth()
  const { fetchWithAuth } = useApi()
  const fetchRef = useRef(fetchWithAuth)
  fetchRef.current = fetchWithAuth
  const [threads, setThreads] = useState<Thread[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (authLoading) return
    if (!user) { setLoading(false); return }
    let alive = true
    fetchRef.current("/api/contact/threads")
      .then(async (res: Response) => {
        const r = await res.json().catch(() => ({}))
        const list = r?.data?.data ?? r?.data ?? r
        if (alive && res.ok && Array.isArray(list)) setThreads(list)
      })
      .catch(() => {})
      .finally(() => { if (alive) setLoading(false) })
    return () => { alive = false }
  }, [authLoading, user?.id])

  const card: React.CSSProperties = { background: "var(--card, var(--background))", border: "1px solid var(--border)", borderRadius: 14, padding: 16, display: "block" }

  return (
    <div style={{ background: "var(--background)", minHeight: "100vh" }}>
      <Header />
      <MobileHeader />
      <main style={{ maxWidth: 720, margin: "0 auto", padding: "24px 16px 96px" }}>
        <h1 style={{ fontSize: 24, fontWeight: 700, color: "var(--foreground)", marginBottom: 16 }}>Mes messages</h1>
        {authLoading || loading ? (
          <p style={{ color: "var(--muted-foreground)" }}>Chargement…</p>
        ) : !user ? (
          <div style={card}>
            <p style={{ color: "var(--foreground)", fontWeight: 600 }}>Connectez-vous pour voir vos messages.</p>
            <Link href="/login" style={{ display: "inline-block", marginTop: 12, fontWeight: 600, color: "var(--primary, #2563eb)" }}>Se connecter</Link>
          </div>
        ) : threads.length === 0 ? (
          <div style={card}>
            <p style={{ color: "var(--muted-foreground)" }}>Vous n'avez pas encore écrit à l'équipe. <Link href="/contact" style={{ fontWeight: 600, color: "var(--primary, #2563eb)" }}>Nous contacter</Link></p>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {threads.map((t) => (
              <Link key={t.id} href={`/account/messages/${t.id}`} style={card}>
                <div style={{ display: "flex", justifyContent: "space-between", gap: 12 }}>
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontWeight: 600, color: "var(--foreground)" }}>{t.subject || "Message à l'équipe"}</div>
                    {t.last ? <div style={{ fontSize: 14, color: "var(--muted-foreground)", marginTop: 2, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{t.last.sender === "TEAM" ? "Équipe : " : "Vous : "}{t.last.body}</div> : null}
                  </div>
                  <div style={{ textAlign: "right", flexShrink: 0 }}>
                    <div style={{ fontSize: 12, color: "var(--muted-foreground)" }}>{when(t.updatedAt)}</div>
                    {t.unread > 0 ? <span style={{ display: "inline-block", marginTop: 4, background: "#dc2626", color: "#fff", fontSize: 12, borderRadius: 999, padding: "1px 8px" }}>{t.unread} nouveau{t.unread > 1 ? "x" : ""}</span> : null}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>
      <Footer />
      <MobileNav />
    </div>
  )
}