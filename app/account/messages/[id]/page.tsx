"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import Link from "next/link"
import { useParams } from "next/navigation"
import { Header } from "@/components/header"
import { MobileHeader } from "@/components/mobile-header"
import MobileNav from "@/components/mobile-nav"
import { Footer } from "@/components/footer"
import { useAuth } from "@/lib/admin/auth-context"
import { useApi } from "@/hooks/useApi"

type Msg = { id: string; sender: "CLIENT" | "TEAM"; body: string; createdAt: string }
type Thread = { id: string; subject: string | null; orderNumber: string | null }

function when(iso: string) {
  try { return new Date(iso).toLocaleString("fr-FR", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" }) } catch { return "" }
}

export default function MyMessageThreadPage() {
  const params = useParams<{ id: string }>()
  const id = params?.id
  const { user, isLoading: authLoading } = useAuth()
  const { fetchWithAuth } = useApi()
  const fetchRef = useRef(fetchWithAuth)
  fetchRef.current = fetchWithAuth

  const [thread, setThread] = useState<Thread | null>(null)
  const [messages, setMessages] = useState<Msg[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)
  const [text, setText] = useState("")
  const [sending, setSending] = useState(false)
  const [sendError, setSendError] = useState("")
  const endRef = useRef<HTMLDivElement | null>(null)

  const load = useCallback(async () => {
    if (!id) return
    try {
      const res = await fetchRef.current(`/api/contact/threads/${id}/messages`)
      const r = await res.json().catch(() => ({}))
      const d = r?.data?.data ?? r?.data ?? r
      if (res.ok && d?.thread) { setThread(d.thread); setMessages(Array.isArray(d.messages) ? d.messages : []); setError(false) }
      else setError(true)
    } catch { setError(true) } finally { setLoading(false) }
  }, [id])

  useEffect(() => {
    if (authLoading) return
    if (!user) { setLoading(false); return }
    load()
    const t = setInterval(() => { if (document.visibilityState === "visible") load() }, 20000)
    return () => clearInterval(t)
  }, [authLoading, user?.id, load])

  useEffect(() => { endRef.current?.scrollIntoView({ block: "nearest" }) }, [messages.length])

  const send = async () => {
    const body = text.trim()
    if (!body || sending || !id) return
    setSending(true); setSendError("")
    try {
      const res = await fetchRef.current(`/api/contact/threads/${id}/messages`, { method: "POST", body: JSON.stringify({ body }) })
      const r = await res.json().catch(() => ({}))
      if (res.ok && r?.success !== false) { setText(""); load() }
      else setSendError(res.status === 429 ? "Trop de messages, réessayez dans quelques minutes." : (r?.error || "Échec de l'envoi."))
    } catch { setSendError("Échec de l'envoi.") } finally { setSending(false) }
  }

  const card: React.CSSProperties = { background: "var(--card, var(--background))", border: "1px solid var(--border)", borderRadius: 14, padding: 20 }

  return (
    <div style={{ background: "var(--background)", minHeight: "100vh" }}>
      <Header />
      <MobileHeader />
      <main style={{ maxWidth: 720, margin: "0 auto", padding: "24px 16px 96px" }}>
        <Link href="/account/messages" style={{ fontSize: 14, textDecoration: "underline", color: "var(--foreground)" }}>← Mes messages</Link>
        <h1 style={{ fontSize: 22, fontWeight: 700, color: "var(--foreground)", margin: "12px 0 16px" }}>{thread?.subject || "Message à l'équipe"}</h1>

        {authLoading || loading ? (
          <p style={{ color: "var(--muted-foreground)" }}>Chargement…</p>
        ) : !user ? (
          <div style={card}>
            <p style={{ color: "var(--foreground)", fontWeight: 600 }}>Connectez-vous pour voir cette conversation.</p>
            <Link href="/login" style={{ display: "inline-block", marginTop: 12, fontWeight: 600, color: "var(--primary, #2563eb)" }}>Se connecter</Link>
          </div>
        ) : error || !thread ? (
          <div style={card}>
            <p style={{ color: "var(--foreground)", fontWeight: 600 }}>Impossible de charger cette conversation.</p>
            <p style={{ color: "var(--muted-foreground)", marginTop: 6, fontSize: 14 }}>Vérifiez que vous êtes connecté avec le compte qui a envoyé le message.</p>
          </div>
        ) : (
          <div style={card}>
            <div style={{ maxHeight: 420, overflowY: "auto", display: "flex", flexDirection: "column", gap: 10 }}>
              {messages.map((m) => {
                const mine = m.sender === "CLIENT"
                return (
                  <div key={m.id} style={{ display: "flex", justifyContent: mine ? "flex-end" : "flex-start" }}>
                    <div style={{ maxWidth: "85%", borderRadius: 12, padding: "8px 12px", fontSize: 14, background: mine ? "#2B4F3C" : "var(--muted, #f3f4f6)", color: mine ? "#fff" : "var(--foreground)" }}>
                      <div style={{ fontSize: 11, opacity: 0.7, marginBottom: 2 }}>{mine ? "Vous" : "Équipe Adullam"} · {when(m.createdAt)}</div>
                      <div style={{ whiteSpace: "pre-wrap" }}>{m.body}</div>
                    </div>
                  </div>
                )
              })}
              <div ref={endRef} />
            </div>
            <div style={{ marginTop: 14 }}>
              <textarea value={text} onChange={(e) => setText(e.target.value)} placeholder="Votre message…" rows={3} maxLength={2000} style={{ width: "100%", borderRadius: 10, border: "1px solid var(--border)", padding: 10, fontSize: 14, background: "var(--background)", color: "var(--foreground)", resize: "vertical" }} />
              {sendError ? <p style={{ color: "#dc2626", fontSize: 13, marginTop: 6 }}>{sendError}</p> : null}
              <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 8 }}>
                <button onClick={send} disabled={sending || !text.trim()} style={{ background: "#2B4F3C", color: "#fff", border: "none", borderRadius: 8, padding: "9px 18px", fontWeight: 600, opacity: sending || !text.trim() ? 0.5 : 1 }}>{sending ? "Envoi…" : "Envoyer"}</button>
              </div>
            </div>
          </div>
        )}
      </main>
      <Footer />
      <MobileNav />
    </div>
  )
}