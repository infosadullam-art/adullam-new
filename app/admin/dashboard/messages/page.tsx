"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { AdminHeader } from "@/components/admin/header"
import { Card, CardContent } from "@/components/ui/card"
import { useAuth } from "@/lib/admin/auth-context"
import { useApi } from "@/hooks/useApi"
import { format } from "date-fns"
import { fr } from "date-fns/locale"

type Thread = {
  id: string
  name: string
  email: string
  subject: string | null
  orderNumber: string | null
  status: string
  updatedAt: string
  last: { sender: "CLIENT" | "TEAM"; body: string; createdAt: string } | null
  unread: number
}

export default function AdminMessagesPage() {
  const { user, isLoading: authLoading } = useAuth()
  const router = useRouter()
  const { fetchWithAuth } = useApi()
  const fetchRef = useRef(fetchWithAuth)
  fetchRef.current = fetchWithAuth

  const [threads, setThreads] = useState<Thread[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (authLoading) return
    if (!user || user.role !== "ADMIN") { router.replace("/admin/login"); return }
    let alive = true
    const load = async () => {
      try {
        const res = await fetchRef.current("/api/contact/threads?all=1")
        const r = await res.json().catch(() => ({}))
        const list = r?.data?.data ?? r?.data ?? r
        if (alive && res.ok && Array.isArray(list)) setThreads(list)
      } catch { /* on reessaiera */ } finally { if (alive) setLoading(false) }
    }
    load()
    const t = setInterval(() => { if (document.visibilityState === "visible") load() }, 30000)
    return () => { alive = false; clearInterval(t) }
  }, [authLoading, user?.id])

  return (
    <div>
      <AdminHeader title="Messages de contact" />
      <div className="p-6 space-y-3">
        {loading ? (
          <p className="text-sm text-muted-foreground">Chargement…</p>
        ) : threads.length === 0 ? (
          <Card><CardContent className="pt-6 text-sm text-muted-foreground">Aucun message pour le moment. Les messages envoyés depuis « Nous contacter » apparaissent ici.</CardContent></Card>
        ) : (
          threads.map((t) => (
            <Link key={t.id} href={`/admin/dashboard/messages/${t.id}`} className="block">
              <Card className="hover:bg-muted/40 transition-colors">
                <CardContent className="pt-6">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="font-semibold truncate">{t.name} <span className="font-normal text-muted-foreground text-sm">· {t.email}</span></div>
                      <div className="text-sm text-muted-foreground truncate">{t.subject || "Sans sujet"}{t.orderNumber ? ` · Commande ${t.orderNumber}` : ""}</div>
                      {t.last ? (
                        <div className="text-sm mt-1 truncate">{t.last.sender === "TEAM" ? "Vous : " : ""}{t.last.body}</div>
                      ) : null}
                    </div>
                    <div className="text-right shrink-0">
                      <div className="text-xs text-muted-foreground">{format(new Date(t.updatedAt), "dd MMM HH:mm", { locale: fr })}</div>
                      {t.unread > 0 ? (
                        <span className="inline-block mt-1 rounded-full bg-red-600 text-white text-xs px-2 py-0.5">{t.unread} nouveau{t.unread > 1 ? "x" : ""}</span>
                      ) : null}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))
        )}
      </div>
    </div>
  )
}