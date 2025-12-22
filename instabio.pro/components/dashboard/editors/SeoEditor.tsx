'use client'

import { useState, useEffect } from 'react'
import { supabase } from '../../../lib/supabaseClient'
import { useUser } from '@supabase/auth-helpers-react'
import { Globe, RefreshCw, Save, Search, AlertCircle } from 'lucide-react'
import { motion } from 'framer-motion'
import { Button } from '../../ui/Button'

export default function SeoEditor() {
    const user = useUser()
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
            setTitle(data.seo_title || `${data.username} | InstaBio.pro`)
            setDescription(data.seo_description || data.bio || `Confira os links de ${data.username}`)
        }
        setLoading(false)
    }

    const handleSave = async () => {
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
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            {/* Header */}
            <div className="flex items-center justify-between">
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
                    className="w-auto px-6"
                >
                    <Save className="w-4 h-4" />
                    Salvar Alterações
                </Button>
            </div>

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
                            placeholder="Ex: João Silva | Designer Digital"
                            className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 text-white focus:ring-2 focus:ring-primary/50 outline-none transition-all placeholder:text-zinc-600"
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
                            placeholder="Uma breve descrição sobre quem você é e o que faz..."
                            className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 text-white focus:ring-2 focus:ring-primary/50 outline-none transition-all placeholder:text-zinc-600 resize-none"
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
