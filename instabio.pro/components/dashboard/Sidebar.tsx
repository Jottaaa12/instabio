'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Layout, LogOut, Sparkles, ExternalLink, BarChart, Share2, Search, Settings as SettingsIcon, AtSign, ShieldAlert } from 'lucide-react'
import { supabase } from '../../lib/supabaseClient'
import { useRouter } from 'next/navigation'
import { usePreview } from '../../app/dashboard/PreviewContext'
import ShareModal from './ShareModal'

export function Sidebar() {
    const router = useRouter()
    const pathname = usePathname()
    const { data: { username, system_message, is_admin } } = usePreview()
    const [showShare, setShowShare] = useState(false)

    const handleLogout = async () => {
        await supabase.auth.signOut()
        router.push('/login')
    }

    return (
        <>
            <aside className="w-64 h-screen sticky top-0 border-r border-white/10 bg-black/50 backdrop-blur-xl hidden lg:flex flex-col">
                <div className="p-6">
                    <Link href="/dashboard" className="inline-flex items-center gap-2 group">
                        <img src="/logo.png" alt="InstaBio Pro" className="w-9 h-9 rounded-lg shadow-lg shadow-purple-500/20" />
                        <span className="font-bold text-lg tracking-tight text-white">InstaBio<span className="text-primary">Pro</span></span>
                    </Link>

                    {/* System Notification */}
                    {system_message && (
                        <div className="mt-4 p-3 bg-blue-500/10 border border-blue-500/20 rounded-xl text-blue-200 text-xs shadow-lg shadow-blue-500/5 backdrop-blur-sm animate-in fade-in slide-in-from-left-4">
                            <div className="flex items-center gap-2 font-bold mb-1 text-blue-400">
                                <Sparkles className="w-3 h-3 text-blue-400" />
                                Aviso do Sistema
                            </div>
                            {system_message}
                        </div>
                    )}
                </div>

                <nav className="flex-1 px-4 space-y-2">
                    <Link
                        href="/dashboard"
                        className={`flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all duration-200
                        ${pathname === '/dashboard'
                                ? 'bg-primary/10 text-primary shadow-[0_0_20px_rgba(37,99,235,0.1)]'
                                : 'text-zinc-400 hover:text-white hover:bg-white/5'}`}
                    >
                        <Layout className="w-5 h-5" />
                        <span>Editor</span>
                    </Link>

                    <Link
                        href="/dashboard/social"
                        className={`flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all duration-200
                        ${pathname === '/dashboard/social'
                                ? 'bg-primary/10 text-primary shadow-[0_0_20px_rgba(37,99,235,0.1)]'
                                : 'text-zinc-400 hover:text-white hover:bg-white/5'}`}
                    >
                        <AtSign className="w-5 h-5" />
                        <span>Redes Sociais</span>
                    </Link>

                    <Link
                        href="/dashboard/analytics"
                        className={`flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all duration-200
                        ${pathname === '/dashboard/analytics'
                                ? 'bg-primary/10 text-primary shadow-[0_0_20px_rgba(37,99,235,0.1)]'
                                : 'text-zinc-400 hover:text-white hover:bg-white/5'}`}
                    >
                        <BarChart className="w-5 h-5" />
                        <span>Analytics</span>
                    </Link>

                    <div className="px-4 text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-2">
                        Configuração
                    </div>

                    {is_admin && (
                        <Link
                            href="/admin"
                            className="flex items-center gap-3 px-4 py-3 rounded-xl font-medium text-red-400 hover:text-red-300 hover:bg-red-500/10 mb-2 transition-all duration-200"
                        >
                            <ShieldAlert className="w-5 h-5" />
                            <span>Painel Admin</span>
                        </Link>
                    )}

                    <Link
                        href="/dashboard/seo"
                        className={`flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all duration-200
                    ${pathname === '/dashboard/seo'
                                ? 'bg-primary/10 text-primary shadow-[0_0_20px_rgba(37,99,235,0.1)]'
                                : 'text-zinc-400 hover:text-white hover:bg-white/5'}`}
                    >
                        <Search className="w-5 h-5" />
                        <span>SEO</span>
                    </Link>

                    <Link
                        href="/dashboard/settings"
                        className={`flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all duration-200
                    ${pathname === '/dashboard/settings'
                                ? 'bg-primary/10 text-primary shadow-[0_0_20px_rgba(37,99,235,0.1)]'
                                : 'text-zinc-400 hover:text-white hover:bg-white/5'}`}
                    >
                        <SettingsIcon className="w-5 h-5" />
                        <span>Configurações</span>
                    </Link>
                </nav>

                {/* Public Link / Share Button */}
                <div className="px-4 pb-4">
                    <button
                        onClick={() => setShowShare(true)}
                        className="flex items-center justify-between w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 hover:border-white/20 transition-all group text-left"
                    >
                        <div className="flex flex-col items-start overflow-hidden">
                            <span className="text-xs text-zinc-500 font-medium uppercase tracking-wider flex items-center gap-1">
                                <Share2 className="w-3 h-3" />
                                Compartilhar
                            </span>
                            <span className="text-sm font-bold text-white truncate max-w-[140px] group-hover:text-primary transition-colors">
                                /{username || '...'}
                            </span>
                        </div>
                        <div
                            onClick={(e) => {
                                e.stopPropagation()
                                if (username) window.open(`/${username}`, '_blank')
                            }}
                            className="p-1.5 rounded-lg hover:bg-white/10 text-zinc-500 hover:text-white transition-colors"
                            title="Abrir em nova aba"
                        >
                            <ExternalLink className="w-4 h-4" />
                        </div>
                    </button>
                </div>

                <div className="p-4 border-t border-white/10">
                    <button
                        onClick={handleLogout}
                        className="flex items-center gap-3 w-full px-4 py-3 rounded-xl text-zinc-400 hover:text-red-400 hover:bg-red-500/10 transition-all duration-200 group"
                    >
                        <LogOut className="w-5 h-5 text-zinc-500 group-hover:text-red-400 transition-colors" />
                        <span>Sair</span>
                    </button>
                </div>
            </aside >

            <ShareModal isOpen={showShare} onClose={() => setShowShare(false)} username={username || ''} />
        </>
    )
}
