"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { useApi } from "@/hooks/useApi"

type Msg = { id: string; sender: "CLIENT" | "TEAM" | "ADU"; body: string; createdAt: string }

const LABEL: Record<Msg["sender"], string> = { CLIENT: "Vous", ADU: "Vous (via Adu)", TEAM: "Équipe Adullam" }

function when(iso: string) {
  try { return new Date(iso).toLocaleString("fr-FR", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" }) } catch { return "" }
}

export function SourcingThread({ requestId }: { requestId: string }) {
  const { fetchWithAuth } = useApi()
  const fetchRef = useRef(fetchWithAuth)
  fetchRef.current = fetchWithAuth

  const [messages, setMessages] = useState<Msg[]>([])
  const [loading, setLoading] = useState(true)
  const [text, setText] = useState("")
  const [sending, setSending] = useState(false)
  const [error, setError] = useState("")
  const endRef = useRef<HTMLDivElement | null>(null)

  const load = useCallback(async () => {
    try {
      const res = await fetchRef.current(`/api/sourcing/${requestId}/messages`)
      const r = await res.json().catch(() => ({}))
      const list = r?.data?.data ?? r?.data ?? r
      if (res.ok && Array.isArray(list)) setMessages(list)
    } catch { /* on reessaiera */ } finally { setLoading(false) }
  }, [requestId])

  useEffect(() => {
    load()
    const t = setInterval(() => { if (document.visibilityState === "visible") load() }, 20000)
    return () => clearInterval(t)
  }, [load])

  useEffect(() => { endRef.current?.scrollIntoView({ block: "nearest" }) }, [messages.length])

  const send = async () => {
    const body = text.trim()
    if (!body || sending) return
    setSending(true); setError("")
    try {
      const res = await fetchRef.current(`/api/sourcing/${requestId}/messages`, { method: "POST", body: JSON.stringify({ body }) })
      const r = await res.json().catch(() => ({}))
      if (res.ok && r?.success !== false) { setText(""); load() }
      else setError(res.status === 429 ? "Trop de messages, réessayez dans quelques minutes." : (r?.error || "Échec de l'envoi."))
    } catch { setError("Échec de l'envoi.") } finally { setSending(false) }
  }

  const card: React.CSSProperties = { background: "var(--card, var(--background))", border: "1px solid var(--border)", borderRadius: 14, padding: 20, marginTop: 16 }

  return (
    <div style={card}>
      <div style={{ fontSize: 16, fontWeight: 700, color: "var(--foreground)" }}>Discussion avec l'équipe</div>
      <div style={{ marginTop: 12, maxHeight: 360, overflowY: "auto", display: "flex", flexDirection: "column", gap: 10 }}>
        {loading ? (
          <p style={{ color: "var(--muted-foreground)", fontSize: 14 }}>Chargement…</p>
        ) : messages.length === 0 ? (
          <p style={{ color: "var(--muted-foreground)", fontSize: 14 }}>Une question sur votre demande ? Écrivez-nous ci-dessous, l'équipe vous répond ici et par e-mail.</p>
        ) : (
          messages.map((m) => {
            const mine = m.sender !== "TEAM"
            return (
              <div key={m.id} style={{ display: "flex", justifyContent: mine ? "flex-end" : "flex-start" }}>
                <div style={{ maxWidth: "85%", borderRadius: 12, padding: "8px 12px", fontSize: 14, background: mine ? "#2B4F3C" : "var(--muted, #f3f4f6)", color: mine ? "#fff" : "var(--foreground)" }}>
                  <div style={{ fontSize: 11, opacity: 0.7, marginBottom: 2 }}>{LABEL[m.sender]} · {when(m.createdAt)}</div>
                  <div style={{ whiteSpace: "pre-wrap" }}>{m.body}</div>
                </div>
              </div>
            )
          })
        )}
        <div ref={endRef} />
      </div>

      <div style={{ marginTop: 14 }}>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Votre message…"
          rows={3}
          maxLength={2000}
          style={{ width: "100%", borderRadius: 10, border: "1px solid var(--border)", padding: 10, fontSize: 14, background: "var(--background)", color: "var(--foreground)", resize: "vertical" }}
        />
        {error ? <p style={{ color: "#dc2626", fontSize: 13, marginTop: 6 }}>{error}</p> : null}
        <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 8 }}>
          <button
            onClick={send}
            disabled={sending || !text.trim()}
            style={{ background: "#2B4F3C", color: "#fff", border: "none", borderRadius: 8, padding: "9px 18px", fontWeight: 600, opacity: sending || !text.trim() ? 0.5 : 1, cursor: sending || !text.trim() ? "default" : "pointer" }}
          >
            {sending ? "Envoi…" : "Envoyer"}
          </button>
        </div>
      </div>
    </div>
  )
}