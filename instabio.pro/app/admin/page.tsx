'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useAuth } from '../../lib/auth-context'
import { motion, AnimatePresence } from 'framer-motion'
import { ShieldAlert, Trash2, Edit, Search, User, Lock, ExternalLink, Ban, RotateCcw, AlertTriangle, ArrowLeft } from 'lucide-react'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import UserSupportModal from '../../components/admin/UserSupportModal'

interface Profile {
    id: string
    username: string
    display_name: string
    avatar_url: string
    is_admin: boolean
    is_banned: boolean
    created_at?: string
}

export default function AdminPage() {
    const { user, supabase } = useAuth()
    const router = useRouter()

    const [loading, setLoading] = useState(true)
    const [profiles, setProfiles] = useState<Profile[]>([])
    const [search, setSearch] = useState('')
    const [isAdmin, setIsAdmin] = useState(false)
    const [processing, setProcessing] = useState<string | null>(null) // ID of user being processed
    const [editingUserId, setEditingUserId] = useState<string | null>(null)

    // 1. Verify Admin Status
    useEffect(() => {
        const checkAdmin = async () => {
            if (!user) return

            // Optimization: trust app_metadata first (faster)
            if (user.app_metadata?.admin) {
                setIsAdmin(true)
                fetchProfiles()
                return
            }

            // Fallback: Check DB if metadata isn't updated yet (legacy check)
            const { data, error } = await supabase
                .from('profiles')
                .select('is_admin')
                .eq('id', user.id)
                .single()

            if (data?.is_admin) {
                setIsAdmin(true)
                fetchProfiles()
            } else {
                router.push('/dashboard') // Kick non-admins out
            }
        }

        checkAdmin()
    }, [user, router, supabase])

    // 2. Fetch All Data
    const fetchProfiles = async () => {
        setLoading(true)
        const { data, error } = await supabase
            .from('profiles')
            .select('*')
            .order('created_at', { ascending: false })

        if (error) {
            console.error('Error fetching profiles:', error)
            alert('Erro ao buscar usuários: ' + error.message)
        }

        if (data) setProfiles(data as Profile[])
        setLoading(false)
    }

    // Actions
    const handleBan = async (profile: Profile) => {
        if (!confirm(`Tem certeza que deseja ${profile.is_banned ? 'DESBANIR' : 'BANIR'} este usuário?`)) return

        setProcessing(profile.id)
        const updates = { is_banned: !profile.is_banned }
        const { error } = await supabase
            .from('profiles')
            .update(updates)
            .eq('id', profile.id)

        if (!error) {
            setProfiles(profiles.map(p => p.id === profile.id ? { ...p, ...updates } : p))
        }
        setProcessing(null)
    }

    const deleteUser = async (id: string, username: string) => {
        const confirmStr = prompt(`Para deletar PERMANENTEMENTE o usuário ${username}, digite DELETAR abaixo:`)
        if (confirmStr !== 'DELETAR') return

        setProcessing(id)

        const { error } = await supabase.from('profiles').delete().eq('id', id)

        if (!error) {
            setProfiles(profiles.filter(p => p.id !== id))
        } else {
            alert('Erro ao deletar: ' + error.message)
        }
        setProcessing(null)
    }

    const filteredProfiles = profiles.filter(p =>
        p.username?.toLowerCase().includes(search.toLowerCase()) ||
        p.display_name?.toLowerCase().includes(search.toLowerCase()) ||
        p.id.includes(search)
    )

    if (!user) return <div className="p-10 text-center text-white">Carregando Auth...</div>
    if (!isAdmin && !loading) return <div className="p-10 text-center text-red-500">Acesso Negado.</div>

    return (
        <div className="min-h-screen bg-black text-white p-6 md:p-12">
            <UserSupportModal
                userId={editingUserId!}
                isOpen={!!editingUserId}
                onClose={() => {
                    setEditingUserId(null)
                    fetchProfiles() // Refresh data after edit
                }}
            />

            <div className="max-w-7xl mx-auto space-y-8">

                {/* Header */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                        <Link href="/dashboard" className="inline-flex items-center gap-2 text-zinc-400 hover:text-white mb-2 transition-colors">
                            <ArrowLeft className="w-4 h-4" /> Voltar para Dashboard
                        </Link>
                        <h1 className="text-3xl font-bold flex items-center gap-3">
                            <ShieldAlert className="w-8 h-8 text-red-500" />
                            Painel Administrativo
                        </h1>
                        <p className="text-zinc-400">Gerencie todos os usuários do sistema. Poder total.</p>
                    </div>

                    <div className="bg-red-500/10 border border-red-500/20 px-4 py-2 rounded-lg flex items-center gap-2 text-red-300 text-sm font-mono">
                        <Lock className="w-4 h-4" />
                        GOD MODE ACTIVE
                    </div>
                </div>

                {/* Search */}
                <div className="relative max-w-md">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-500" />
                    <Input
                        placeholder="Buscar por usuário, nome ou ID..."
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                        className="pl-10 border-white/10"
                    />
                </div>

                {/* Table */}
                <div className="bg-zinc-900/50 border border-white/5 rounded-2xl overflow-hidden shadow-2xl">
                    {loading ? (
                        <div className="p-12 text-center text-zinc-500">Carregando usuários...</div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead className="bg-white/5 text-zinc-400 font-medium border-b border-white/5">
                                    <tr>
                                        <th className="px-6 py-4">Usuário</th>
                                        <th className="px-6 py-4">ID</th>
                                        <th className="px-6 py-4">Status</th>
                                        <th className="px-6 py-4 text-right">Ações</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-white/5">
                                    {filteredProfiles.map(profile => (
                                        <tr key={profile.id} className="hover:bg-white/5 transition-colors group">
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-3">
                                                    {profile.avatar_url ? (
                                                        <img src={profile.avatar_url} className="w-10 h-10 rounded-full object-cover bg-zinc-800" />
                                                    ) : (
                                                        <div className="w-10 h-10 rounded-full bg-zinc-800 flex items-center justify-center">
                                                            <User className="w-5 h-5 text-zinc-500" />
                                                        </div>
                                                    )}
                                                    <div>
                                                        <div className="font-medium text-white">{profile.display_name || 'Sem nome'}</div>
                                                        <div className="text-zinc-500">@{profile.username}</div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 font-mono text-xs text-zinc-600 truncate max-w-[100px]">
                                                {profile.id}
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-2">
                                                    {profile.is_admin && <span className="bg-purple-500/20 text-purple-400 text-xs px-2 py-0.5 rounded border border-purple-500/30">Admin</span>}
                                                    {profile.is_banned && <span className="bg-red-500/20 text-red-400 text-xs px-2 py-0.5 rounded border border-red-500/30">Banido</span>}
                                                    {!profile.is_admin && !profile.is_banned && <span className="bg-green-500/20 text-green-400 text-xs px-2 py-0.5 rounded border border-green-500/30">Ativo</span>}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 text-right">
                                                <div className="flex items-center justify-end gap-2 opacity-60 group-hover:opacity-100 transition-opacity">
                                                    <a
                                                        href={`/${profile.username}`}
                                                        target="_blank"
                                                        className="p-2 hover:bg-white/10 rounded-lg text-zinc-400 hover:text-white transition-colors"
                                                        title="Ver Perfil Público"
                                                    >
                                                        <ExternalLink className="w-4 h-4" />
                                                    </a>

                                                    <Button
                                                        className="px-2 py-1 h-8 bg-blue-500/10 text-blue-400 hover:bg-blue-500/20 border-transparent hover:border-blue-500/30"
                                                        onClick={() => setEditingUserId(profile.id)}
                                                        disabled={processing === profile.id}
                                                        title="Editar Usuário (Suporte)"
                                                    >
                                                        <Edit className="w-4 h-4" />
                                                    </Button>

                                                    <Button
                                                        variant="ghost"
                                                        className={`px-2 py-1 h-8 ${profile.is_banned ? 'text-green-400 hover:text-green-300' : 'text-orange-400 hover:text-orange-300'}`}
                                                        onClick={() => handleBan(profile)}
                                                        disabled={processing === profile.id || profile.id === user.id}
                                                        title={profile.is_banned ? 'Desbanir' : 'Banir'}
                                                    >
                                                        {profile.is_banned ? <RotateCcw className="w-4 h-4" /> : <Ban className="w-4 h-4" />}
                                                    </Button>

                                                    <Button
                                                        className="px-2 py-1 h-8 bg-red-500/10 text-red-500 hover:bg-red-500/20 border-transparent hover:border-red-500/30"
                                                        onClick={() => deleteUser(profile.id, profile.username)}
                                                        disabled={processing === profile.id || profile.id === user.id}
                                                        title="Deletar Usuário"
                                                    >
                                                        <Trash2 className="w-4 h-4" />
                                                    </Button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                    {filteredProfiles.length === 0 && (
                                        <tr>
                                            <td colSpan={4} className="px-6 py-12 text-center text-zinc-500">
                                                Nenhum usuário encontrado.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}
