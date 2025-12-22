'use client'

import { useState, useEffect } from 'react'
import { useAuth } from '../../../lib/auth-context'
import { Globe, RefreshCw, Save, Search, AlertCircle, Lock } from 'lucide-react'
import { useSubscription } from '../../../hooks/useSubscription'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { Button } from '../../../components/ui/Button'

export default function SeoPage() {
    const { user, supabase } = useAuth()
    const { isPro } = useSubscription()
    const [loading, setLoading] = useState(false)
    const [saving, setSaving] = useState(false)
    const [title, setTitle] = useState('')
    const [description, setDescription] = useState('')
    const [username, setUsername] = useState('')
    const [avatarUrl, setAvatarUrl] = useState('')

    useEffect(() => {
        if (user) loadData()
    }, [user])

    const loadData = async () => {
        setLoading(true)
        const { data } = await supabase
            .from('profiles')
            .select('username, bio, avatar_url, seo_title, seo_description')
            .eq('id', user!.id)
            .single()

        if (data) {
            setUsername(data.username)
            setAvatarUrl(data.avatar_url || '')
            // Use saved SEO data or fallbacks
            setUsername(data.username)
            setAvatarUrl(data.avatar_url || '')
            // Use saved SEO data or fallbacks
            setTitle(data.seo_title || `${data.username} | InstaBio.pro`)
            setDescription(data.seo_description || data.bio || `Confira os links de ${data.username}`)
        }
        setLoading(false)
    }

    const handleSave = async () => {
        if (!isPro) {
            alert('Recurso exclusivo PRO! Assine para personalizar SEO.')
            return
        }
        setSaving(true)
        try {
            await supabase
                .from('profiles')
                .update({
                    seo_title: title,
                    seo_description: description
                })
                .eq('id', user!.id)

            // Show success logic here if needed (e.g. toast) or just relying on button state
        } catch (error) {
            console.error(error)
        } finally {
            setSaving(false)
        }
    }

    if (loading) return <div className="p-8 text-center text-zinc-500">Carregando editor SEO...</div>

    return (
        <div className="max-w-4xl mx-auto p-4 sm:p-8 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h2 className="text-2xl font-bold text-white mb-2 flex items-center gap-2">
                        <Search className="w-6 h-6 text-primary" />
                        SEO e Compartilhamento
                    </h2>
                    <p className="text-zinc-400">Como seu perfil aparece no Google, WhatsApp e Twitter.</p>
                </div>
                <Button
                    onClick={handleSave}
                    isLoading={saving}
                    disabled={!isPro}
                    className="w-full sm:w-auto px-6 relative group"
                >
                    {!isPro && <Lock className="w-4 h-4 mr-2" />}
                    {isPro ? <Save className="w-4 h-4" /> : null}
                    {isPro ? 'Salvar Alterações' : 'Salvar (PRO)'}
                </Button>
            </div>

            {!isPro && (
                <div className="bg-gradient-to-r from-amber-900/40 to-yellow-900/40 border border-amber-500/20 p-4 rounded-xl flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                        <Lock className="w-5 h-5 text-amber-500 shrink-0" />
                        <div>
                            <h4 className="font-bold text-white text-sm">SEO Personalizado Bloqueado</h4>
                            <p className="text-xs text-zinc-400">No plano Grátis, usamos o padrão: <strong>@{username} | InstaBio.pro</strong></p>
                        </div>
                    </div>
                    <Link href="/dashboard/settings" className="px-4 py-1.5 bg-amber-500 text-black text-xs font-bold rounded-full hover:bg-amber-400 transition-colors">
                        Virar PRO
                    </Link>
                </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Form */}
                <div className="space-y-6">
                    <div className="glass p-6 rounded-2xl border border-white/10">
                        <label className="block text-sm font-medium text-white mb-2">Título da Página</label>
                        <input
                            type="text"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            maxLength={60}
                            disabled={!isPro}
                            placeholder="Ex: João Silva | Designer Digital"
                            className={`w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 text-white focus:ring-2 focus:ring-primary/50 outline-none transition-all placeholder:text-zinc-600 ${!isPro ? 'opacity-50 cursor-not-allowed' : ''}`}
                        />
                        <div className="flex justify-between mt-2 text-xs text-zinc-500">
                            <span>Recomendado: Nome | Profissão</span>
                            <span className={title.length > 50 ? 'text-yellow-500' : ''}>{title.length}/60</span>
                        </div>
                    </div>

                    <div className="glass p-6 rounded-2xl border border-white/10">
                        <label className="block text-sm font-medium text-white mb-2">Descrição (Meta Description)</label>
                        <textarea
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            maxLength={160}
                            rows={4}
                            disabled={!isPro}
                            placeholder="Uma breve descrição sobre quem você é e o que faz..."
                            className={`w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 text-white focus:ring-2 focus:ring-primary/50 outline-none transition-all placeholder:text-zinc-600 resize-none ${!isPro ? 'opacity-50 cursor-not-allowed' : ''}`}
                        />
                        <div className="flex justify-between mt-2 text-xs text-zinc-500">
                            <span>Aparece abaixo do título no Google.</span>
                            <span className={description.length > 150 ? 'text-yellow-500' : ''}>{description.length}/160</span>
                        </div>
                    </div>

                    <div className="p-4 bg-primary/10 border border-primary/20 rounded-xl flex items-start gap-3">
                        <AlertCircle className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                        <div className="text-sm text-zinc-300">
                            <strong>Dica:</strong> Alterações podem levar alguns dias para aparecer no Google, mas são imediatas no WhatsApp/Telegram (pode ser necessário limpar o cache do compartilhamento).
                        </div>
                    </div>
                </div>

                {/* Previews */}
                <div className="space-y-6">
                    <h3 className="text-lg font-bold text-white">Visualização (Preview)</h3>

                    {/* Google Preview */}
                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-zinc-200">
                        <div className="flex items-center gap-2 mb-2">
                            <div className="bg-zinc-100 p-1.5 rounded-full">
                                <Globe className="w-4 h-4 text-zinc-600" />
                            </div>
                            <div>
                                <div className="text-xs text-zinc-800 font-bold">InstaBio.pro</div>
                                <div className="text-[10px] text-zinc-500">instabio.pro › {username}</div>
                            </div>
                        </div>
                        <h4 className="text-[#1a0dab] text-xl font-medium hover:underline cursor-pointer truncate font-sans">
                            {title || 'Título da Página'}
                        </h4>
                        <p className="text-[#4d5156] text-sm mt-1 line-clamp-2 font-sans">
                            {description || 'Descrição da página aparecerá aqui...'}
                        </p>
                    </div>

                    {/* Social/WhatsApp Preview */}
                    <div className="bg-[#e9edef] p-4 rounded-xl border border-zinc-300 max-w-sm mx-auto lg:mx-0">
                        <div className="bg-white rounded-lg overflow-hidden shadow-sm">
                            <div className="h-40 bg-zinc-200 w-full relative overflow-hidden flex items-center justify-center">
                                {avatarUrl ? (
                                    <img src={avatarUrl} alt="Preview" className="w-full h-full object-cover opacity-90" />
                                ) : (
                                    <div className="text-zinc-400 font-bold text-4xl select-none">IMAGE</div>
                                )}
                            </div>
                            <div className="p-3 bg-[#f0f2f5] border-t border-zinc-100">
                                <h4 className="font-bold text-gray-900 leading-tight mb-1 truncate">{title}</h4>
                                <p className="text-xs text-gray-500 line-clamp-2">{description}</p>
                                <div className="text-[10px] text-gray-400 mt-1 uppercase">instabio.pro</div>
                            </div>
                        </div>
                    </div>
                    <p className="text-center text-xs text-zinc-500">
                        Simulação de como aparece no WhatsApp/Telegram.
                    </p>
                </div>
            </div>
        </div>
    )
}
