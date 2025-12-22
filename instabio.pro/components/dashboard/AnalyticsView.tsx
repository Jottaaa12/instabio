'use client'

import { useEffect, useState } from 'react'
import { useAuth } from '../../lib/auth-context'
import { BarChart, Eye, MousePointerClick, TrendingUp, Lock } from 'lucide-react'
import { useSubscription } from '../../hooks/useSubscription'
import Link from 'next/link'

export default function AnalyticsView() {
    const { user, supabase } = useAuth()
    const { isPro } = useSubscription()
    const [views, setViews] = useState(0)
    const [clicks, setClicks] = useState(0)
    const [ctr, setCtr] = useState(0)
    const [topLinks, setTopLinks] = useState<{ title: string, clicks: number, id: string }[]>([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        if (user) {
            fetchAnalytics()
        }
    }, [user])

    const fetchAnalytics = async () => {
        setLoading(true)
        try {
            // 1. Get Total Views
            const { count: viewCount } = await supabase
                .from('analytics')
                .select('*', { count: 'exact', head: true })
                .eq('user_id', user!.id)
                .eq('event_type', 'page_view')

            // 2. Get Total Clicks
            const { count: clickCount } = await supabase
                .from('analytics')
                .select('*', { count: 'exact', head: true })
                .eq('user_id', user!.id)
                .eq('event_type', 'link_click')

            // 3. Get Top Links (requires fetching all click events and aggregating in JS for now)
            const { data: clickEvents } = await supabase
                .from('analytics')
                .select('link_id')
                .eq('user_id', user!.id)
                .eq('event_type', 'link_click')

            // Get Link Titles
            const { data: linksData } = await supabase
                .from('links')
                .select('id, title')
                .eq('user_id', user!.id)

            // Aggregate Clicks
            const linkCounts: Record<string, number> = {}
            clickEvents?.forEach((event: any) => {
                if (event.link_id) {
                    linkCounts[event.link_id] = (linkCounts[event.link_id] || 0) + 1
                }
            })

            // Map to Titles and Sort
            const processedLinks = Object.entries(linkCounts)
                .map(([id, count]) => {
                    const link = linksData?.find((l: any) => String(l.id) === String(id))
                    return {
                        id,
                        clicks: count,
                        title: link?.title || 'Link Removido'
                    }
                })
                .sort((a, b) => b.clicks - a.clicks)
                .slice(0, 5) // Top 5

            setViews(viewCount || 0)
            setClicks(clickCount || 0)

            // Calculate CTR
            if (viewCount && viewCount > 0) {
                setCtr(((clickCount || 0) / viewCount) * 100)
            } else {
                setCtr(0)
            }

            setTopLinks(processedLinks)

        } catch (error) {
            console.error('Error fetching analytics:', error)
        } finally {
            setLoading(false)
        }
    }

    if (!user) return null

    return (
        <div className="mx-4 sm:mx-0 mt-8 mb-20 animate-in fade-in slide-in-from-bottom-8 duration-700">
            <div className="bg-gradient-to-br from-zinc-900 to-black rounded-3xl p-8 border border-white/5 shadow-2xl relative overflow-hidden group">

                {/* Background Glow */}
                <div className="absolute top-0 right-0 w-64 h-64 bg-primary/10 rounded-full blur-[80px] -mr-32 -mt-32 pointer-events-none transition-opacity group-hover:opacity-100 opacity-50" />

                <div className="flex items-center gap-3 mb-8 relative z-10">
                    <div className="p-3 bg-white/5 rounded-xl text-primary border border-white/5">
                        <BarChart className="w-6 h-6" />
                    </div>
                    <div>
                        <h2 className="text-xl font-bold text-white">Analytics</h2>
                        <p className="text-sm text-zinc-500">Desempenho da sua página</p>
                    </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 relative z-10 mb-8">
                    {/* Views Card */}
                    <div className="bg-white/5 border border-white/5 rounded-2xl p-6 hover:bg-white/10 transition-colors">
                        <div className="flex items-center gap-2 mb-2 text-zinc-400">
                            <Eye className="w-4 h-4" />
                            <span className="text-xs font-medium uppercase tracking-wider">Visualizações</span>
                        </div>
                        <div className="text-4xl font-bold text-white tracking-tight">
                            {loading ? <span className="animate-pulse">...</span> : views}
                        </div>
                    </div>

                    {/* Clicks Card */}
                    <div className="bg-white/5 border border-white/5 rounded-2xl p-6 hover:bg-white/10 transition-colors">
                        <div className="flex items-center gap-2 mb-2 text-zinc-400">
                            <MousePointerClick className="w-4 h-4" />
                            <span className="text-xs font-medium uppercase tracking-wider">Cliques nos Links</span>
                        </div>
                        <div className="text-4xl font-bold text-white tracking-tight">
                            {loading ? <span className="animate-pulse">...</span> : clicks}
                        </div>
                    </div>

                    {/* CTR Card (PRO ONLY) */}
                    <div className="bg-white/5 border border-white/5 rounded-2xl p-6 relative overflow-hidden group">
                        {!isPro && (
                            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm z-20 flex flex-col items-center justify-center p-4 text-center">
                                <Lock className="w-8 h-8 text-amber-500 mb-2" />
                                <span className="text-sm font-bold text-white mb-1">CTR Detalhado</span>
                                <span className="text-xs text-zinc-400">Exclusivo PRO</span>
                            </div>
                        )}
                        <div className={`transition-all ${!isPro ? 'opacity-20 blur-sm' : ''}`}>
                            <div className="flex items-center gap-2 mb-2 text-zinc-400">
                                <TrendingUp className="w-4 h-4" />
                                <span className="text-xs font-medium uppercase tracking-wider">CTR (Taxa de Clique)</span>
                            </div>
                            <div className="text-4xl font-bold text-white tracking-tight">
                                {loading ? <span className="animate-pulse">...</span> : ctr.toFixed(1)}%
                            </div>
                        </div>
                    </div>
                </div>

                {/* Charts Placeholder (PRO ONLY) */}
                <div className="relative z-10 mb-8">
                    <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2 opacity-80">
                        <BarChart className="w-4 h-4 text-primary" />
                        Gráfico de Desempenho (7 dias)
                    </h3>
                    <div className="h-64 w-full bg-white/5 border border-white/5 rounded-2xl relative overflow-hidden group">
                        {!isPro && (
                            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm z-20 flex flex-col items-center justify-center p-4 text-center">
                                <Lock className="w-10 h-10 text-amber-500 mb-3" />
                                <h4 className="text-lg font-bold text-white mb-1">Desbloqueie Gráficos Avançados</h4>
                                <p className="text-sm text-zinc-400 mb-4 max-w-xs">Veja a evolução de visualizações e cliques ao longo do tempo.</p>
                                <Link href="/dashboard/settings" className="px-4 py-2 bg-gradient-to-r from-amber-500 to-yellow-600 text-black font-bold rounded-full text-sm hover:brightness-110 transition-all">
                                    Virar PRO
                                </Link>
                            </div>
                        )}
                        {/* Mock Chart Visuals */}
                        <div className={`p-6 w-full h-full flex items-end justify-between gap-2 ${!isPro ? 'opacity-20 blur-sm' : ''}`}>
                            {[40, 60, 45, 80, 55, 70, 90].map((h, i) => (
                                <div key={i} className="w-full bg-primary/20 hover:bg-primary/40 rounded-t-lg relative group/bar transition-all" style={{ height: `${h}%` }}>
                                    <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-white text-black text-xs font-bold px-2 py-1 rounded opacity-0 group-hover/bar:opacity-100 transition-opacity">
                                        {h * 12}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Top Links Section (PRO ONLY) */}
                <div className="relative z-10">
                    <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2 opacity-80">
                        <MousePointerClick className="w-4 h-4 text-primary" />
                        Links Mais Clicados
                    </h3>
                    <div className="bg-white/5 border border-white/5 rounded-2xl overflow-hidden backdrop-blur-sm relative">
                        {!isPro && (
                            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm z-20 flex flex-col items-center justify-center p-4 text-center">
                                <Lock className="w-8 h-8 text-amber-500 mb-2" />
                                <span className="text-sm font-bold text-white mb-1">Ranking de Links</span>
                                <span className="text-xs text-zinc-400">Saiba o que seu público mais clica</span>
                            </div>
                        )}
                        <div className={!isPro ? 'opacity-20 blur-sm pointer-events-none' : ''}>
                            {loading ? (
                                <div className="p-4 text-center text-zinc-500">Carregando dados...</div>
                            ) : topLinks.length > 0 ? (
                                <div className="divide-y divide-white/5">
                                    {topLinks.map((link, i) => (
                                        <div key={link.id} className="p-4 flex items-center justify-between hover:bg-white/5 transition-colors">
                                            <div className="flex items-center gap-3">
                                                <span className={`w-6 h-6 flex items-center justify-center rounded-full text-xs font-bold ${i === 0 ? 'bg-yellow-500/20 text-yellow-500' : 'bg-white/10 text-white'}`}>
                                                    {i + 1}
                                                </span>
                                                <span className="font-medium text-zinc-200">{link.title}</span>
                                            </div>
                                            <span className="text-sm font-bold text-white bg-primary/20 text-primary px-3 py-1 rounded-full">
                                                {link.clicks} cliques
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="p-8 text-center text-zinc-500 flex flex-col items-center gap-2">
                                    <MousePointerClick className="w-8 h-8 opacity-20" />
                                    <p>Nenhum clique registrado ainda.</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

            </div>
        </div>
    )
}
