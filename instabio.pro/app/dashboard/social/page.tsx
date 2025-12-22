'use client'

import { useState, useEffect } from 'react'
import { useAuth } from '../../../lib/auth-context'
import { usePreview } from '../PreviewContext'
import { useRouter } from 'next/navigation'
import { Loader2, Instagram, Twitter, Linkedin, Github, Facebook, Phone, Save } from 'lucide-react'

export default function SocialMediaPage() {
    const { user, supabase } = useAuth()
    const router = useRouter()
    const { updateData } = usePreview()

    // Initial state
    const [socialLinks, setSocialLinks] = useState({
        instagram: '',
        twitter: '',
        linkedin: '',
        github: '',
        whatsapp: '',
        facebook: '',
        position: 'bottom'
    })

    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(false)
    const [success, setSuccess] = useState('')
    const [error, setError] = useState('')

    // Fetch User Profile
    useEffect(() => {
        if (user) {
            fetchProfile()
        }
    }, [user])

    const fetchProfile = async () => {
        setLoading(true)
        try {
            const { data, error } = await supabase
                .from('profiles')
                .select('social_links')
                .eq('id', user!.id)
                .single()

            if (error) throw error

            if (data?.social_links) {
                setSocialLinks({
                    instagram: data.social_links.instagram || '',
                    twitter: data.social_links.twitter || '',
                    linkedin: data.social_links.linkedin || '',
                    github: data.social_links.github || '',
                    whatsapp: data.social_links.whatsapp || '',
                    facebook: data.social_links.facebook || '',
                    position: data.social_links.position || 'bottom'
                })
            }
        } catch (err) {
            console.error('Erro ao buscar redes sociais:', err)
        } finally {
            setLoading(false)
        }
    }

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault()
        setSaving(true)
        setError('')
        setSuccess('')

        try {
            const { error } = await supabase
                .from('profiles')
                .update({ social_links: socialLinks })
                .eq('id', user!.id)

            if (error) throw error

            setSuccess('Redes sociais atualizadas com sucesso!')
            updateData({ social_links: socialLinks })
            router.refresh()
        } catch (err: any) {
            setError(err.message || 'Erro ao salvar.')
        } finally {
            setSaving(false)
        }
    }

    if (loading) {
        return (
            <div className="flex h-64 items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        )
    }

    return (
        <div className="max-w-4xl mx-auto space-y-6">
            <div>
                <h1 className="text-2xl font-bold text-white mb-2">Redes Sociais</h1>
                <p className="text-zinc-400">Gerencie seus links sociais e onde eles aparecem no seu perfil.</p>
            </div>

            <form onSubmit={handleSave} className="space-y-6">

                {/* Position Selector */}
                <div className="glass p-6 rounded-2xl border border-white/10">
                    <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                        Posição dos Ícones
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <label className={`cursor-pointer border rounded-xl p-4 flex items-center justify-between transition-all ${socialLinks.position === 'top' ? 'bg-primary/20 border-primary' : 'bg-black/20 border-white/10 hover:border-white/30'}`}>
                            <div className="flex items-center gap-3">
                                <div className="h-4 w-4 rounded-full border border-current flex items-center justify-center">
                                    {socialLinks.position === 'top' && <div className="h-2 w-2 rounded-full bg-primary" />}
                                </div>
                                <span className="text-white font-medium">Topo (Abaixo da Bio)</span>
                            </div>
                            <div className="h-8 w-12 bg-zinc-800 rounded flex flex-col items-center justify-center gap-1 opacity-50">
                                <div className="w-6 h-1 bg-zinc-600 rounded-full" />
                                <div className="flex gap-1">
                                    <div className="w-1 h-1 bg-zinc-500 rounded-full" />
                                    <div className="w-1 h-1 bg-zinc-500 rounded-full" />
                                </div>
                            </div>
                        </label>

                        <label className={`cursor-pointer border rounded-xl p-4 flex items-center justify-between transition-all ${socialLinks.position === 'bottom' ? 'bg-primary/20 border-primary' : 'bg-black/20 border-white/10 hover:border-white/30'}`}>
                            <div className="flex items-center gap-3">
                                <div className="h-4 w-4 rounded-full border border-current flex items-center justify-center">
                                    {socialLinks.position === 'bottom' && <div className="h-2 w-2 rounded-full bg-primary" />}
                                </div>
                                <span className="text-white font-medium">Rodapé (Padrão)</span>
                            </div>
                            <div className="h-8 w-12 bg-zinc-800 rounded flex flex-col items-center justify-end pb-1 gap-1 opacity-50">
                                <div className="flex gap-1 justify-center">
                                    <div className="w-1 h-1 bg-zinc-500 rounded-full" />
                                    <div className="w-1 h-1 bg-zinc-500 rounded-full" />
                                </div>
                            </div>
                        </label>
                    </div>
                </div>

                {/* Social Inputs */}
                <div className="glass p-6 rounded-2xl border border-white/10 space-y-4">
                    <h2 className="text-lg font-semibold text-white mb-4">Seus Links</h2>

                    {success && <div className="bg-green-500/10 text-green-400 p-3 rounded-xl text-sm border border-green-500/20">{success}</div>}
                    {error && <div className="bg-red-500/10 text-red-400 p-3 rounded-xl text-sm border border-red-500/20">{error}</div>}

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Instagram */}
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-zinc-400 flex items-center gap-2">
                                <Instagram className="w-4 h-4 text-pink-500" /> Instagram
                            </label>
                            <div className="relative group">
                                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500 text-sm group-focus-within:text-white transition-colors">@</span>
                                <input
                                    type="text"
                                    value={socialLinks.instagram.replace('https://instagram.com/', '').replace('@', '')}
                                    onChange={(e) => {
                                        const val = e.target.value.replace(/\s/g, '')
                                        setSocialLinks({ ...socialLinks, instagram: val ? `https://instagram.com/${val}` : '' })
                                    }}
                                    placeholder="seu.usuario"
                                    className="w-full bg-black/40 border border-white/10 rounded-xl pl-8 pr-4 py-3 text-white focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/50 transition-all placeholder:text-zinc-700"
                                />
                            </div>
                        </div>

                        {/* WhatsApp */}
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-zinc-400 flex items-center gap-2">
                                <Phone className="w-4 h-4 text-green-500" /> WhatsApp
                            </label>
                            <input
                                type="text"
                                value={socialLinks.whatsapp}
                                onChange={(e) => setSocialLinks({ ...socialLinks, whatsapp: e.target.value })}
                                onBlur={(e) => {
                                    let val = e.target.value.replace(/\D/g, '')
                                    if (val.length > 0 && val.length <= 11 && !val.startsWith('55')) {
                                        setSocialLinks({ ...socialLinks, whatsapp: `55${val}` })
                                    }
                                }}
                                placeholder="11999999999"
                                className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/50 transition-all placeholder:text-zinc-700"
                            />
                        </div>

                        {/* Twitter */}
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-zinc-400 flex items-center gap-2">
                                <Twitter className="w-4 h-4 text-sky-500" /> Twitter / X
                            </label>
                            <input
                                type="text"
                                value={socialLinks.twitter}
                                onChange={(e) => setSocialLinks({ ...socialLinks, twitter: e.target.value })}
                                placeholder="URL Completa"
                                className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/50 transition-all placeholder:text-zinc-700"
                            />
                        </div>

                        {/* LinkedIn */}
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-zinc-400 flex items-center gap-2">
                                <Linkedin className="w-4 h-4 text-blue-600" /> LinkedIn
                            </label>
                            <input
                                type="text"
                                value={socialLinks.linkedin}
                                onChange={(e) => setSocialLinks({ ...socialLinks, linkedin: e.target.value })}
                                placeholder="URL Completa"
                                className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/50 transition-all placeholder:text-zinc-700"
                            />
                        </div>

                        {/* Github */}
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-zinc-400 flex items-center gap-2">
                                <Github className="w-4 h-4 text-white" /> GitHub
                            </label>
                            <input
                                type="text"
                                value={socialLinks.github}
                                onChange={(e) => setSocialLinks({ ...socialLinks, github: e.target.value })}
                                placeholder="URL Completa"
                                className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/50 transition-all placeholder:text-zinc-700"
                            />
                        </div>

                        {/* Facebook */}
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-zinc-400 flex items-center gap-2">
                                <Facebook className="w-4 h-4 text-blue-500" /> Facebook
                            </label>
                            <input
                                type="text"
                                value={socialLinks.facebook}
                                onChange={(e) => setSocialLinks({ ...socialLinks, facebook: e.target.value })}
                                placeholder="URL Completa"
                                className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/50 transition-all placeholder:text-zinc-700"
                            />
                        </div>
                    </div>
                </div>

                {/* Save Button */}
                <div className="flex justify-end pt-4">
                    <button
                        type="submit"
                        disabled={saving}
                        className="bg-white text-black font-bold px-8 py-3 rounded-full hover:bg-zinc-200 transition-all flex items-center gap-2 shadow-lg disabled:opacity-50"
                    >
                        {saving ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
                        Salvar Redes
                    </button>
                </div>

            </form>
        </div>
    )
}
