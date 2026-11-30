"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { MessageCircle, Send } from "lucide-react"
import { toast } from "sonner"
import { format } from "date-fns"
import { fr } from "date-fns/locale"
import { useApi } from "@/hooks/useApi"

type Msg = { id: string; sender: "CLIENT" | "TEAM" | "ADU"; body: string; createdAt: string }

const LABEL: Record<Msg["sender"], string> = { CLIENT: "Client", ADU: "Adu (question transmise)", TEAM: "Équipe Adullam" }

export function SourcingDiscussion({ requestId }: { requestId: string }) {
  const { fetchWithAuth } = useApi()
  const fetchRef = useRef(fetchWithAuth)
  fetchRef.current = fetchWithAuth

  const [messages, setMessages] = useState<Msg[]>([])
  const [loading, setLoading] = useState(true)
  const [text, setText] = useState("")
  const [sending, setSending] = useState(false)
  const endRef = useRef<HTMLDivElement | null>(null)

  const load = useCallback(async (silent = false) => {
    try {
      const res = await fetchRef.current(`/api/sourcing/${requestId}/messages`)
      const r = await res.json().catch(() => ({}))
      const list = r?.data?.data ?? r?.data ?? r
      if (res.ok && Array.isArray(list)) setMessages(list)
    } catch {
      if (!silent) toast.error("Impossible de charger la discussion")
    } finally {
      setLoading(false)
    }
  }, [requestId])

  useEffect(() => {
    load()
    const t = setInterval(() => { if (document.visibilityState === "visible") load(true) }, 20000)
    return () => clearInterval(t)
  }, [load])

  useEffect(() => { endRef.current?.scrollIntoView({ block: "nearest" }) }, [messages.length])

  const send = async () => {
    const body = text.trim()
    if (!body || sending) return
    setSending(true)
    try {
      const res = await fetchRef.current(`/api/sourcing/${requestId}/messages`, {
        method: "POST",
        body: JSON.stringify({ body }),
      })
      const r = await res.json().catch(() => ({}))
      if (res.ok && r?.success !== false) {
        setText("")
        toast.success("Message envoyé au client (mail + notification)")
        load(true)
      } else {
        toast.error(r?.error || "Échec de l'envoi")
      }
    } catch {
      toast.error("Échec de l'envoi")
    } finally {
      setSending(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <MessageCircle className="h-4 w-4" /> Discussion avec le client
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
          {loading ? (
            <p className="text-sm text-muted-foreground">Chargement…</p>
          ) : messages.length === 0 ? (
            <p className="text-sm text-muted-foreground">Aucun message pour le moment. Le client et Adu peuvent vous écrire ici.</p>
          ) : (
            messages.map((m) => {
              const mine = m.sender === "TEAM"
              return (
                <div key={m.id} className={mine ? "flex justify-end" : "flex justify-start"}>
                  <div
                    className="rounded-xl px-3 py-2 max-w-[85%] text-sm"
                    style={{
                      background: mine ? "#2B4F3C" : "var(--muted, #f3f4f6)",
                      color: mine ? "#ffffff" : "var(--foreground)",
                    }}
                  >
                    <div className="text-[11px] opacity-70 mb-0.5">
                      {LABEL[m.sender]} · {format(new Date(m.createdAt), "dd MMM HH:mm", { locale: fr })}
                    </div>
                    <div style={{ whiteSpace: "pre-wrap" }}>{m.body}</div>
                  </div>
                </div>
              )
            })
          )}
          <div ref={endRef} />
        </div>

        <div className="mt-4 space-y-2">
          <Textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Répondre au client… (il reçoit un mail et une notification)"
            rows={3}
            maxLength={2000}
          />
          <div className="flex justify-end">
            <Button onClick={send} disabled={sending || !text.trim()}>
              <Send className="h-4 w-4 mr-2" /> {sending ? "Envoi…" : "Envoyer"}
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}