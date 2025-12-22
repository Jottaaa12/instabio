'use client'

import { useState, useEffect } from 'react'
import { supabase } from '../../lib/supabaseClient'
import { X, Save, Trash2, Plus, Link as LinkIcon, ExternalLink, Loader2, User, LayoutGrid } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'

interface UserSupportModalProps {
    userId: string
    isOpen: boolean
    onClose: () => void
}

export default function UserSupportModal({ userId, isOpen, onClose }: UserSupportModalProps) {
    const [loading, setLoading] = useState(true)
    const [activeTab, setActiveTab] = useState<'profile' | 'links'>('profile')
    const [saving, setSaving] = useState(false)
    const [msg, setMsg] = useState({ type: '', text: '' })

    // Data State
    const [profile, setProfile] = useState<any>({})
    const [links, setLinks] = useState<any[]>([])

    // Link Edit State
    const [editingLink, setEditingLink] = useState<any>(null)

    useEffect(() => {
        if (isOpen && userId) {
            fetchData()
        }
    }, [isOpen, userId])

    const fetchData = async () => {
        setLoading(true)
        setMsg({ type: '', text: '' })

        // 1. Fetch Profile
        const { data: profileData, error: profileError } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', userId)
            .single()

        // 2. Fetch Links
        const { data: linksData, error: linksError } = await supabase
            .from('links')
            .select('*')
            .eq('user_id', userId)
            .order('order', { ascending: true })

        if (profileError || linksError) {
            console.error(profileError, linksError)
            setMsg({ type: 'error', text: 'Erro ao carregar dados do usuário.' })
        } else {
            setProfile(profileData)
            setLinks(linksData || [])
        }
        setLoading(false)
    }

    const handleSaveProfile = async () => {
        setSaving(true)
        const { error } = await supabase
            .from('profiles')
            .update({
                username: profile.username,
                display_name: profile.display_name,
                bio: profile.bio,
                is_admin: profile.is_admin,
                is_banned: profile.is_banned,
                plan: profile.plan,
                trial_ends_at: profile.trial_ends_at,
                system_message: profile.system_message
            })
            .eq('id', userId)

        if (error) {
            setMsg({ type: 'error', text: 'Erro ao salvar perfil: ' + error.message })
        } else {
            setMsg({ type: 'success', text: 'Perfil atualizado!' })
            setTimeout(() => setMsg({ type: '', text: '' }), 3000)
        }
        setSaving(false)
    }

    const handleSaveLink = async (linkData: any) => {
        setSaving(true)
        // If ID exists update, else insert
        if (linkData.id) {
            const { error } = await supabase.from('links').update(linkData).eq('id', linkData.id)
            if (error) setMsg({ type: 'error', text: 'Erro ao atualizar link.' })
            else setMsg({ type: 'success', text: 'Link atualizado!' })
        } else {
            // New link
            const maxOrder = links.length > 0 ? Math.max(...links.map(l => l.order)) : 0
            const { error } = await supabase.from('links').insert({
                ...linkData,
                user_id: userId,
                order: maxOrder + 1
            })
            if (error) setMsg({ type: 'error', text: 'Erro ao criar link.' })
            else setMsg({ type: 'success', text: 'Link criado!' })
        }

        setSaving(false)
        setEditingLink(null)
        fetchData() // Refresh
    }

    const handleDeleteLink = async (linkId: string) => {
        if (!confirm('Deletar este link?')) return
        const { error } = await supabase.from('links').delete().eq('id', linkId)
        if (!error) fetchData()
    }

    if (!isOpen) return null

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-zinc-900 border border-white/10 w-full max-w-4xl h-[90vh] rounded-2xl shadow-2xl flex flex-col overflow-hidden"
            >
                {/* Header */}
                <div className="p-6 border-b border-white/10 flex items-center justify-between bg-zinc-900 z-10">
                    <div className="flex items-center gap-4">
                        <div className="p-2 bg-primary/10 rounded-lg">
                            <User className="w-6 h-6 text-primary" />
                        </div>
                        <div>
                            <h2 className="text-xl font-bold text-white">Editor de Suporte</h2>
                            <p className="text-zinc-500 text-sm">Editando usuário: <span className="text-white">{userId}</span></p>
                        </div>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-full transition-colors">
                        <X className="w-6 h-6 text-zinc-400" />
                    </button>
                </div>

                {/* Loading state */}
                {loading ? (
                    <div className="flex-1 flex items-center justify-center">
                        <Loader2 className="w-8 h-8 text-primary animate-spin" />
                    </div>
                ) : (
                    <div className="flex flex-1 overflow-hidden">
                        {/* Sidebar */}
                        <div className="w-64 border-r border-white/5 bg-black/20 p-4 space-y-2">
                            <button
                                onClick={() => setActiveTab('profile')}
                                className={`w-full text-left px-4 py-3 rounded-xl transition-all font-medium ${activeTab === 'profile' ? 'bg-primary text-black shadow-lg shadow-primary/20' : 'text-zinc-400 hover:text-white hover:bg-white/5'}`}
                            >
                                Perfil e Dados
                            </button>
                            <button
                                onClick={() => setActiveTab('links')}
                                className={`w-full text-left px-4 py-3 rounded-xl transition-all font-medium ${activeTab === 'links' ? 'bg-primary text-black shadow-lg shadow-primary/20' : 'text-zinc-400 hover:text-white hover:bg-white/5'}`}
                            >
                                Links e Botões ({links.length})
                            </button>
                        </div>

                        {/* Content */}
                        <div className="flex-1 overflow-y-auto p-8">
                            {msg.text && (
                                <div className={`mb-6 p-4 rounded-xl border ${msg.type === 'error' ? 'bg-red-500/10 border-red-500/20 text-red-400' : 'bg-green-500/10 border-green-500/20 text-green-400'}`}>
                                    {msg.text}
                                </div>
                            )}

                            {activeTab === 'profile' && (
                                <div className="space-y-6 max-w-xl">
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="text-xs text-zinc-500 block mb-1">Display Name</label>
                                            <input
                                                className="w-full bg-black/50 border border-white/10 rounded-lg px-4 py-2 text-white"
                                                value={profile.display_name || ''}
                                                onChange={e => setProfile({ ...profile, display_name: e.target.value })}
                                            />
                                        </div>
                                        <div>
                                            <label className="text-xs text-zinc-500 block mb-1">Username (URL)</label>
                                            <input
                                                className="w-full bg-black/50 border border-white/10 rounded-lg px-4 py-2 text-white"
                                                value={profile.username || ''}
                                                onChange={e => setProfile({ ...profile, username: e.target.value })}
                                            />
                                        </div>
                                    </div>

                                    <div>
                                        <label className="text-xs text-zinc-500 block mb-1">Bio</label>
                                        <textarea
                                            className="w-full bg-black/50 border border-white/10 rounded-lg px-4 py-2 text-white h-24 resize-none"
                                            value={profile.bio || ''}
                                            onChange={e => setProfile({ ...profile, bio: e.target.value })}
                                        />
                                    </div>

                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="text-xs text-zinc-500 block mb-1">Plano</label>
                                            <select
                                                className="w-full bg-black/50 border border-white/10 rounded-lg px-4 py-2 text-white"
                                                value={profile.plan || 'free'}
                                                onChange={e => setProfile({ ...profile, plan: e.target.value })}
                                            >
                                                <option value="free">Free</option>
                                                <option value="pro">Pro</option>
                                            </select>
                                        </div>
                                        <div className="flex items-center gap-4 mt-6">
                                            <label className="flex items-center gap-2 cursor-pointer">
                                                <input
                                                    type="checkbox"
                                                    checked={profile.is_admin}
                                                    onChange={e => setProfile({ ...profile, is_admin: e.target.checked })}
                                                />
                                                <span className="text-sm text-white">Admin</span>
                                            </label>
                                            <label className="flex items-center gap-2 cursor-pointer">
                                                <input
                                                    type="checkbox"
                                                    checked={profile.is_banned}
                                                    onChange={e => setProfile({ ...profile, is_banned: e.target.checked })}
                                                />
                                                <span className="text-sm text-red-400">Banido</span>
                                            </label>
                                        </div>
                                    </div>

                                    {/* Trial Management */}
                                    <div className="p-4 bg-purple-500/5 border border-purple-500/10 rounded-xl space-y-3">
                                        <h4 className="text-sm font-bold text-purple-300 flex items-center gap-2">
                                            <Loader2 className="w-4 h-4" /> Trial / Degustação
                                        </h4>
                                        <div className="text-xs text-zinc-400">
                                            {profile.trial_ends_at
                                                ? `Trial Ativo até: ${new Date(profile.trial_ends_at).toLocaleDateString()} às ${new Date(profile.trial_ends_at).toLocaleTimeString()}`
                                                : 'Nenhum trial ativo.'}
                                        </div>
                                        <div className="flex gap-2">
                                            <button
                                                onClick={() => {
                                                    const date = new Date()
                                                    date.setDate(date.getDate() + 7)
                                                    setProfile({ ...profile, trial_ends_at: date.toISOString(), plan: 'pro' })
                                                }}
                                                className="px-3 py-1 bg-purple-500/20 hover:bg-purple-500/30 text-purple-300 text-xs rounded transition-colors"
                                            >
                                                +7 Dias
                                            </button>
                                            <button
                                                onClick={() => {
                                                    const date = new Date()
                                                    date.setDate(date.getDate() + 30)
                                                    setProfile({ ...profile, trial_ends_at: date.toISOString(), plan: 'pro' })
                                                }}
                                                className="px-3 py-1 bg-purple-500/20 hover:bg-purple-500/30 text-purple-300 text-xs rounded transition-colors"
                                            >
                                                +30 Dias
                                            </button>
                                            <button
                                                onClick={() => setProfile({ ...profile, trial_ends_at: null })}
                                                className="px-3 py-1 bg-white/5 hover:bg-white/10 text-zinc-400 text-xs rounded transition-colors"
                                            >
                                                Remover Trial
                                            </button>
                                        </div>
                                    </div>

                                    {/* System Notification */}
                                    <div className="p-4 bg-blue-500/5 border border-blue-500/10 rounded-xl">
                                        <label className="text-xs text-blue-300 block mb-2 font-bold">Enviar Aviso (Painel do Usuário)</label>
                                        <textarea
                                            className="w-full bg-black/50 border border-white/10 rounded-lg px-4 py-2 text-white text-sm h-20 resize-none"
                                            placeholder="Ex: Seu pagamento está pendente..."
                                            value={profile.system_message || ''}
                                            onChange={e => setProfile({ ...profile, system_message: e.target.value })}
                                        />
                                        <div className="mt-2 flex justify-end">
                                            <button
                                                onClick={() => setProfile({ ...profile, system_message: null })}
                                                className="text-xs text-zinc-500 hover:text-white underline mr-3"
                                            >
                                                Limpar Mensagem
                                            </button>
                                        </div>
                                    </div>

                                    <button
                                        onClick={handleSaveProfile}
                                        disabled={saving}
                                        className="w-full bg-primary text-black px-6 py-3 rounded-lg font-bold hover:opacity-90 transition-opacity flex items-center justify-center gap-2 shadow-lg shadow-primary/20"
                                    >
                                        {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                                        Salvar Alterações Completas
                                    </button>
                                </div>
                            )}

                            {activeTab === 'links' && (
                                <div className="space-y-6">
                                    <div className="flex justify-between items-center">
                                        <h3 className="font-bold text-white">Links Ativos</h3>
                                        <button
                                            onClick={() => setEditingLink({ user_id: userId, type: 'link', title: '', url: '', order: links.length + 1 })}
                                            className="bg-white/10 hover:bg-white/20 text-white px-3 py-1.5 rounded-lg text-sm flex items-center gap-2 transition-colors"
                                        >
                                            <Plus className="w-4 h-4" /> Novo Link
                                        </button>
                                    </div>

                                    {/* Edit Form */}
                                    {editingLink && (
                                        <div className="bg-black/50 border border-white/10 rounded-xl p-4 space-y-4 mb-6 animate-in fade-in slide-in-from-top-2">
                                            <div className="grid grid-cols-2 gap-4">
                                                <input
                                                    placeholder="Título"
                                                    className="bg-zinc-900 border border-white/10 rounded p-2 text-white"
                                                    value={editingLink.title}
                                                    onChange={e => setEditingLink({ ...editingLink, title: e.target.value })}
                                                />
                                                <select
                                                    className="bg-zinc-900 border border-white/10 rounded p-2 text-white"
                                                    value={editingLink.type}
                                                    onChange={e => setEditingLink({ ...editingLink, type: e.target.value })}
                                                >
                                                    <option value="link">Link</option>
                                                    <option value="header">Cabeçalho</option>
                                                    <option value="instagram">Instagram</option>
                                                    <option value="youtube">YouTube</option>
                                                    <option value="whatsapp">WhatsApp</option>
                                                </select>
                                                <input
                                                    placeholder="URL"
                                                    className="col-span-2 bg-zinc-900 border border-white/10 rounded p-2 text-white"
                                                    value={editingLink.url}
                                                    onChange={e => setEditingLink({ ...editingLink, url: e.target.value })}
                                                />
                                            </div>
                                            <div className="flex justify-end gap-2">
                                                <button onClick={() => setEditingLink(null)} className="px-3 py-1 text-zinc-400 hovering:text-white">Cancelar</button>
                                                <button onClick={() => handleSaveLink(editingLink)} className="bg-green-500 text-black px-3 py-1 rounded font-bold">Salvar</button>
                                            </div>
                                        </div>
                                    )}

                                    {/* Links List */}
                                    <div className="space-y-2">
                                        {links.map(link => (
                                            <div key={link.id} className="flex items-center justify-between p-3 bg-white/5 rounded-lg border border-white/5">
                                                <div className="flex items-center gap-3">
                                                    <div className="p-2 bg-white/5 rounded">
                                                        <LayoutGrid className="w-4 h-4 text-zinc-400" />
                                                    </div>
                                                    <div>
                                                        <div className="text-white font-medium">{link.title || 'Sem título'}</div>
                                                        <div className="text-xs text-zinc-500">{link.url}</div>
                                                    </div>
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    <button onClick={() => setEditingLink(link)} className="p-2 text-zinc-400 hover:text-white hover:bg-white/10 rounded"><ExternalLink className="w-4 h-4" /></button>
                                                    <button onClick={() => handleDeleteLink(link.id)} className="p-2 text-red-500 hover:bg-red-500/10 rounded"><Trash2 className="w-4 h-4" /></button>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </motion.div>
        </div>
    )
}
