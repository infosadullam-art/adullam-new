"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import Link from "next/link"
import { useParams, useRouter } from "next/navigation"
import { AdminHeader } from "@/components/admin/header"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import { Send } from "lucide-react"
import { toast } from "sonner"
import { useAuth } from "@/lib/admin/auth-context"
import { useApi } from "@/hooks/useApi"
import { format } from "date-fns"
import { fr } from "date-fns/locale"

type Msg = { id: string; sender: "CLIENT" | "TEAM"; body: string; createdAt: string }
type Thread = { id: string; userId: string | null; name: string; email: string; subject: string | null; orderNumber: string | null }

export default function AdminMessageDetailPage() {
  const params = useParams<{ id: string }>()
  const id = params?.id
  const { user, isLoading: authLoading } = useAuth()
  const router = useRouter()
  const { fetchWithAuth } = useApi()
  const fetchRef = useRef(fetchWithAuth)
  fetchRef.current = fetchWithAuth

  const [thread, setThread] = useState<Thread | null>(null)
  const [messages, setMessages] = useState<Msg[]>([])
  const [loading, setLoading] = useState(true)
  const [text, setText] = useState("")
  const [sending, setSending] = useState(false)
  const endRef = useRef<HTMLDivElement | null>(null)

  const load = useCallback(async () => {
    if (!id) return
    try {
      const res = await fetchRef.current(`/api/contact/threads/${id}/messages`)
      const r = await res.json().catch(() => ({}))
      const d = r?.data?.data ?? r?.data ?? r
      if (res.ok && d?.thread) { setThread(d.thread); setMessages(Array.isArray(d.messages) ? d.messages : []) }
    } catch { /* on reessaiera */ } finally { setLoading(false) }
  }, [id])

  useEffect(() => {
    if (authLoading) return
    if (!user || user.role !== "ADMIN") { router.replace("/admin/login"); return }
    load()
    const t = setInterval(() => { if (document.visibilityState === "visible") load() }, 20000)
    return () => clearInterval(t)
  }, [authLoading, user?.id, load])

  useEffect(() => { endRef.current?.scrollIntoView({ block: "nearest" }) }, [messages.length])

  const send = async () => {
    const body = text.trim()
    if (!body || sending || !id) return
    setSending(true)
    try {
      const res = await fetchRef.current(`/api/contact/threads/${id}/messages`, { method: "POST", body: JSON.stringify({ body }) })
      const r = await res.json().catch(() => ({}))
      if (res.ok && r?.success !== false) {
        setText("")
        toast.success(thread?.userId ? "Réponse envoyée (mail + notification)" : "Réponse envoyée par mail")
        load()
      } else {
        toast.error(r?.error || "Échec de l'envoi")
      }
    } catch { toast.error("Échec de l'envoi") } finally { setSending(false) }
  }

  return (
    <div>
      <AdminHeader title="Conversation" />
      <div className="p-6 space-y-4">
        <Link href="/admin/dashboard/messages" className="text-sm underline">← Tous les messages</Link>
        {loading ? (
          <p className="text-sm text-muted-foreground">Chargement…</p>
        ) : !thread ? (
          <Card><CardContent className="pt-6 text-sm">Conversation introuvable.</CardContent></Card>
        ) : (
          <>
            <Card>
              <CardContent className="pt-6 text-sm space-y-1">
                <div className="font-semibold text-base">{thread.name}</div>
                <div className="text-muted-foreground">{thread.email}</div>
                <div>Sujet : {thread.subject || "Sans sujet"}{thread.orderNumber ? ` · Commande ${thread.orderNumber}` : ""}</div>
                <div className="text-muted-foreground">{thread.userId ? "Client connecté : il reçoit votre réponse par mail et dans l'app." : "Visiteur non connecté : il reçoit votre réponse par mail uniquement."}</div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader><CardTitle className="text-base">Discussion</CardTitle></CardHeader>
              <CardContent>
                <div className="space-y-3 max-h-[28rem] overflow-y-auto pr-1">
                  {messages.map((m) => {
                    const mine = m.sender === "TEAM"
                    return (
                      <div key={m.id} className={mine ? "flex justify-end" : "flex justify-start"}>
                        <div className="rounded-xl px-3 py-2 max-w-[85%] text-sm" style={{ background: mine ? "#2B4F3C" : "var(--muted, #f3f4f6)", color: mine ? "#ffffff" : "var(--foreground)" }}>
                          <div className="text-[11px] opacity-70 mb-0.5">{mine ? "Équipe Adullam" : thread.name} · {format(new Date(m.createdAt), "dd MMM HH:mm", { locale: fr })}</div>
                          <div style={{ whiteSpace: "pre-wrap" }}>{m.body}</div>
                        </div>
                      </div>
                    )
                  })}
                  <div ref={endRef} />
                </div>
                <div className="mt-4 space-y-2">
                  <Textarea value={text} onChange={(e) => setText(e.target.value)} placeholder="Votre réponse…" rows={4} maxLength={2000} />
                  <div className="flex justify-end">
                    <Button onClick={send} disabled={sending || !text.trim()}>
                      <Send className="h-4 w-4 mr-2" /> {sending ? "Envoi…" : "Envoyer"}
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </>
        )}
      </div>
    </div>
  )
}