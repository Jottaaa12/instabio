'use client'

import { useState, useEffect } from 'react'
import { useAuth } from '../../../lib/auth-context'
import { usePreview } from '../../../app/dashboard/PreviewContext'
import {
    LayoutGrid,
    Youtube,
    Instagram,
    Facebook,
    Linkedin,
    MessageCircle, // Whatsapp
    Music, // TikTok
    Twitter,
    Link as LinkIcon,
    GripVertical,
    Upload,
    X,
    Image as ImageIcon,
    AlignLeft
} from 'lucide-react'

interface Link {
    id: string
    title: string
    url: string
    order: number
    type: string
    icon?: string
    image_url?: string
}

const BUTTON_TYPES_GLOBAL = [
    { id: 'link', label: 'Link Padrão', icon: LinkIcon, color: 'text-white' },
    { id: 'instagram', label: 'Instagram', icon: Instagram, color: 'text-pink-500' },
    { id: 'youtube', label: 'YouTube', icon: Youtube, color: 'text-red-500' },
    { id: 'whatsapp', label: 'WhatsApp', icon: MessageCircle, color: 'text-green-500' },
    { id: 'tiktok', label: 'TikTok', icon: Music, color: 'text-pink-400' },
    { id: 'facebook', label: 'Facebook', color: 'text-blue-500' },
    { id: 'linkedin', label: 'LinkedIn', icon: Linkedin, color: 'text-blue-400' },
    { id: 'twitter', label: 'X / Twitter', icon: Twitter, color: 'text-gray-400' },
]

export default function LinksEditor() {
    const { user, supabase } = useAuth()
    const { updateData } = usePreview()
    const [links, setLinks] = useState<Link[]>([])
    const [loading, setLoading] = useState(false)
    const [saving, setSaving] = useState(false)
    const [error, setError] = useState('')
    const [success, setSuccess] = useState('')
    const [showAddForm, setShowAddForm] = useState(false)
    const [editingLink, setEditingLink] = useState<Link | null>(null)
    const [uploading, setUploading] = useState(false) // New state

    const [formData, setFormData] = useState({
        title: '',
        url: '',
        type: 'link',
        icon: '',
        image_url: '' // New field
    })

    // Carregar links
    useEffect(() => {
        if (user) {
            fetchLinks()
        }
    }, [user])

    const fetchLinks = async () => {
        setLoading(true)
        try {
            const { data, error } = await supabase
                .from('links')
                .select('*')
                .eq('user_id', user!.id)
                .order('order', { ascending: true })

            if (error) {
                console.error('Erro ao buscar links:', error)
                setError('Erro ao carregar botões.')
            } else {
                setLinks(data || [])
                updateData({ links: data || [] })
            }
        } catch (err) {
            console.error('Erro inesperado:', err)
            setError('Erro inesperado ao carregar botões.')
        } finally {
            setLoading(false)
        }
    }

    /* Smart Input Logic */
    const PREFIXES: Record<string, string> = {
        instagram: 'https://instagram.com/',
        youtube: 'https://youtube.com/', // or channel/
        tiktok: 'https://tiktok.com/@',
        facebook: 'https://facebook.com/',
        linkedin: 'https://linkedin.com/in/',
        twitter: 'https://x.com/',
        whatsapp: 'https://wa.me/',
    }

    const detectTypeFromUrl = (url: string) => {
        const lowerUrl = url.toLowerCase()
        if (lowerUrl.includes('instagram.com')) return 'instagram'
        if (lowerUrl.includes('youtube.com') || lowerUrl.includes('youtu.be')) return 'youtube'
        if (lowerUrl.includes('wa.me') || lowerUrl.includes('whatsapp.com')) return 'whatsapp'
        if (lowerUrl.includes('tiktok.com')) return 'tiktok'
        if (lowerUrl.includes('facebook.com')) return 'facebook'
        if (lowerUrl.includes('linkedin.com')) return 'linkedin'
        if (lowerUrl.includes('twitter.com') || lowerUrl.includes('x.com')) return 'twitter'
        return 'link'
    }

    // Called when user types in the input
    const handleUrlChange = (val: string) => {
        // If user pastes a full URL, we might want to auto-switch type
        if (val.startsWith('http')) {
            const detected = detectTypeFromUrl(val)
            if (detected !== 'link') {
                setFormData(prev => ({ ...prev, type: detected, url: val }))
                return
            }
        }
        setFormData(prev => ({ ...prev, url: val }))
    }

    // Helper to process URL before saving
    const processUrlForSave = (url: string, type: string) => {
        if (!url) return ''
        if (type === 'link') return url

        const prefix = PREFIXES[type]
        if (!prefix) return url

        // If already has protocol, assume it's a full URL
        if (url.startsWith('http://') || url.startsWith('https://')) {
            return url
        }

        // Special case for TikTok @
        if (type === 'tiktok' && url.startsWith('@')) {
            return `https://tiktok.com/${url}`
        }

        // Whatsapp phone number cleanup
        if (type === 'whatsapp') {
            let cleanNum = url.replace(/[^0-9]/g, '')

            // Smart Fix for Brazil: If length is 10 or 11 (DDD + Num), prepend 55
            if (cleanNum.length >= 10 && cleanNum.length <= 11) {
                cleanNum = `55${cleanNum}`
            }

            return `https://wa.me/${cleanNum}`
        }

        return `${prefix}${url}`
    }

    // Restore form data from link (Reverse process)
    const getDisplayUrl = (url: string, type: string) => {
        if (type === 'link' || !url) return url
        const prefix = PREFIXES[type]
        if (!prefix) return url

        // If it starts with prefix, strip it
        if (url.startsWith(prefix)) {
            return url.replace(prefix, '')
        }
        // Handle legacy or variations
        if (type === 'instagram' && url.includes('instagram.com/')) {
            return url.split('instagram.com/')[1]
        }
        if (type === 'twitter' && (url.includes('twitter.com/') || url.includes('x.com/'))) {
            return url.split('.com/')[1]
        }

        return url
    }

    // Image Upload Handler
    const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (!e.target.files || e.target.files.length === 0) return

        setUploading(true)
        const file = e.target.files[0]
        const fileExt = file.name.split('.').pop()
        const fileName = `${user!.id}-${Math.random()}.${fileExt}`
        const filePath = `${fileName}`

        try {
            // Upload to 'block-images' bucket (we'll assume it exists or use 'public')
            // For safety let's use 'avatars' for now since we know it works, or a generic 'public' if available. 
            // Ideally we should create a new bucket 'images' but for this MVP 'avatars' works if public.
            // Let's try to upload to 'avatars' folder 'blocks/' to keep it organized relative to profile pics if possible.    

            const { error: uploadError } = await supabase.storage
                .from('avatars')
                .upload(`blocks/${filePath}`, file)

            if (uploadError) throw uploadError

            const { data: { publicUrl } } = supabase.storage
                .from('avatars')
                .getPublicUrl(`blocks/${filePath}`)

            setFormData(prev => ({ ...prev, image_url: publicUrl }))

        } catch (err) {
            console.error('Upload failed', err)
            setError('Erro ao enviar imagem. Verifique se o arquivo não é muito grande.')
        } finally {
            setUploading(false)
        }
    }

    const handleAddLink = async (e: React.FormEvent) => {
        e.preventDefault()
        setSaving(true)
        setError('')
        setSuccess('')

        // For Image type, URL might be empty, but image_url is key
        const finalUrl = formData.type === 'image' ? '' : processUrlForSave(formData.url, formData.type)

        try {
            const maxOrder = links.length > 0 ? Math.max(...links.map(l => l.order)) : 0
            const { data, error } = await supabase
                .from('links')
                .insert({
                    user_id: user!.id,
                    title: formData.title,
                    url: finalUrl,
                    type: formData.type,
                    icon: formData.icon,
                    image_url: formData.image_url, // Save image URL
                    order: maxOrder + 1
                })
                .select()

            if (error) {
                setError('Erro ao adicionar botão. Tente novamente.')
                console.error('Erro ao adicionar:', error)
            } else {
                setSuccess('Botão adicionado com sucesso!')
                setFormData({ title: '', url: '', type: 'link', icon: '', image_url: '' })
                setShowAddForm(false)
                fetchLinks()
            }
        } catch (err) {
            setError('Erro inesperado. Tente novamente.')
            console.error('Erro inesperado:', err)
        } finally {
            setSaving(false)
        }
    }

    const handleEditLink = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!editingLink) return

        setSaving(true)
        setError('')
        setSuccess('')

        const finalUrl = formData.type === 'image' ? '' : processUrlForSave(formData.url, formData.type)

        try {
            const { error } = await supabase
                .from('links')
                .update({
                    title: formData.title,
                    url: finalUrl,
                    type: formData.type,
                    icon: formData.icon,
                    image_url: formData.image_url
                })
                .eq('id', editingLink.id)

            if (error) {
                setError('Erro ao editar botão. Tente novamente.')
                console.error('Erro ao editar:', error)
            } else {
                setSuccess('Botão atualizado com sucesso!')
                setFormData({ title: '', url: '', type: 'link', icon: '', image_url: '' })
                setEditingLink(null)
                fetchLinks()
            }
        } catch (err) {
            setError('Erro inesperado. Tente novamente.')
            console.error('Erro inesperado:', err)
        } finally {
            setSaving(false)
        }
    }

    const handleDeleteLink = async (id: string) => {
        if (!confirm('Tem certeza que deseja excluir este botão?')) return

        setSaving(true)
        setError('')

        try {
            const { error } = await supabase
                .from('links')
                .delete()
                .eq('id', id)

            if (error) {
                setError('Erro ao excluir botão.')
            } else {
                fetchLinks()
            }
        } catch (err) {
            setError('Erro inesperado.')
        } finally {
            setSaving(false)
        }
    }

    const handleMoveUp = async (index: number) => {
        if (index === 0) return
        const newLinks = [...links]
        const temp = newLinks[index]
        newLinks[index] = newLinks[index - 1]
        newLinks[index - 1] = temp
        reorderLinks(newLinks)
    }

    const handleMoveDown = async (index: number) => {
        if (index === links.length - 1) return
        const newLinks = [...links]
        const temp = newLinks[index]
        newLinks[index] = newLinks[index + 1]
        newLinks[index + 1] = temp
        reorderLinks(newLinks)
    }

    const reorderLinks = async (newLinks: Link[]) => {
        // Optimistic update
        setLinks(newLinks)
        updateData({ links: newLinks })

        const updates = newLinks.map((link, i) => ({
            id: link.id,
            order: i + 1
        }))

        try {
            for (const update of updates) {
                await supabase.from('links').update({ order: update.order }).eq('id', update.id)
            }
        } catch (err) {
            console.error('Reorder failed', err)
            fetchLinks() // Revert on error
        }
    }

    const cancelEdit = () => {
        setEditingLink(null)
        setFormData({ title: '', url: '', type: 'link', icon: '', image_url: '' })
    }

    const BUTTON_TYPES = [
        { id: 'link', label: 'Link Padrão', icon: LinkIcon, color: 'text-white' },
        { id: 'header', label: 'Título de Seção', icon: LayoutGrid, color: 'text-yellow-500' },
        { id: 'video', label: 'Vídeo (YouTube/TikTok)', icon: Youtube, color: 'text-red-500' },
        { id: 'image', label: 'Imagem / Banner', icon: ImageIcon, color: 'text-purple-500' },
        { id: 'text', label: 'Parágrafo de Texto', icon: AlignLeft, color: 'text-zinc-400' },
        { id: 'instagram', label: 'Instagram', icon: Instagram, color: 'text-pink-500' },
        { id: 'youtube', label: 'Canal YouTube', icon: Youtube, color: 'text-red-500' },
        { id: 'whatsapp', label: 'WhatsApp', icon: MessageCircle, color: 'text-green-500' },
        { id: 'tiktok', label: 'TikTok', icon: Music, color: 'text-pink-400' },
        { id: 'facebook', label: 'Facebook', icon: Facebook, color: 'text-blue-500' },
        { id: 'linkedin', label: 'LinkedIn', icon: Linkedin, color: 'text-blue-400' },
        { id: 'twitter', label: 'X / Twitter', icon: Twitter, color: 'text-gray-400' },
    ]

    // Update helper to set form data from link
    const startEdit = (link: Link) => {
        setEditingLink(link)
        setFormData({
            title: link.title,
            url: getDisplayUrl(link.url, link.type), // Convert to display format (username)
            type: link.type || 'link',
            icon: link.icon || '',
            image_url: link.image_url || '' // Load image
        })
    }

    const renderForm = (isEditing: boolean) => {
        const isSocial = ['instagram', 'youtube', 'tiktok', 'facebook', 'linkedin', 'twitter'].includes(formData.type)
        const isHeader = formData.type === 'header'
        const isVideo = formData.type === 'video'
        const isImage = formData.type === 'image'
        const isText = formData.type === 'text'

        let inputLabel = 'Link (URL)'
        let inputPlaceholder = 'https://site.com'

        if (formData.type === 'whatsapp') {
            inputLabel = 'Número (com DDD)'
            inputPlaceholder = '5511999999999'
        } else if (isSocial) {
            inputLabel = `Usuário do ${BUTTON_TYPES.find(t => t.id === formData.type)?.label}`
            inputPlaceholder = '@seu.usuario'
        } else if (isVideo) {
            inputLabel = 'Link do Vídeo'
            inputPlaceholder = 'https://www.youtube.com/watch?v=...'
        }

        return (
            <div className="glass p-6 rounded-2xl border border-white/10 animate-in fade-in slide-in-from-top-4 mb-6">
                <h3 className="text-lg font-medium mb-6 text-white">{isEditing ? 'Editar Botão' : 'Novo Bloco'}</h3>
                <form onSubmit={isEditing ? handleEditLink : handleAddLink}>
                    <div className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                            {/* Type Selector */}
                            <div className="col-span-2 sm:col-span-1">
                                <label className="block text-sm font-medium text-zinc-400 mb-1">Tipo</label>
                                <div className="relative">
                                    <select
                                        value={formData.type}
                                        onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                                        className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 text-white appearance-none focus:outline-none focus:border-primary/50"
                                    >
                                        <optgroup label="Blocos de Layout">
                                            <option value="link">Link Padrão</option>
                                            <option value="header">Título de Seção</option>
                                            <option value="text">Parágrafo de Texto</option>
                                            <option value="video">Vídeo Embutido</option>
                                            <option value="image">Imagem / Banner</option>
                                        </optgroup>
                                        <optgroup label="Redes Sociais">
                                            <option value="instagram">Instagram</option>
                                            <option value="whatsapp">WhatsApp</option>
                                            <option value="youtube">Canal YouTube</option>
                                            <option value="tiktok">TikTok</option>
                                            <option value="facebook">Facebook</option>
                                            <option value="linkedin">LinkedIn</option>
                                            <option value="twitter">X / Twitter</option>
                                        </optgroup>
                                    </select>
                                </div>
                            </div>

                            {/* URL Input (Hidden for Header, Image, AND Text) */}
                            {!isHeader && !isImage && !isText && (
                                <div className="col-span-2 sm:col-span-1">
                                    <label className="block text-sm font-medium text-zinc-400 mb-1">{inputLabel}</label>
                                    <div className="relative">
                                        <input
                                            type="text"
                                            value={formData.url}
                                            onChange={(e) => handleUrlChange(e.target.value)}
                                            required={!isHeader && !isImage && !isText}
                                            placeholder={inputPlaceholder}
                                            className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-primary/50"
                                        />
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Image Upload Input (Only for Image type) */}
                        {isImage && (
                            <div className="col-span-2">
                                <label className="block text-sm font-medium text-zinc-400 mb-2">Upload da Imagem</label>
                                <div className="flex items-center gap-4">
                                    {formData.image_url ? (
                                        <div className="relative w-full h-48 bg-black/50 rounded-xl overflow-hidden border border-white/10 group">
                                            <img src={formData.image_url} className="w-full h-full object-cover" />
                                            <button
                                                type="button"
                                                onClick={() => setFormData({ ...formData, image_url: '' })}
                                                className="absolute top-2 right-2 p-2 bg-black/80 text-white rounded-full opacity-0 group-hover:opacity-100 transition-all hover:bg-red-500"
                                            >
                                                <X size={16} />
                                            </button>
                                        </div>
                                    ) : (
                                        <label className="w-full h-32 border-2 border-dashed border-white/10 rounded-xl flex flex-col items-center justify-center cursor-pointer hover:border-primary/50 hover:bg-white/5 transition-all group">
                                            {uploading ? (
                                                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-white"></div>
                                            ) : (
                                                <>
                                                    <Upload className="w-8 h-8 text-zinc-500 group-hover:text-white mb-2" />
                                                    <span className="text-sm text-zinc-500 group-hover:text-white">Clique para enviar uma imagem</span>
                                                </>
                                            )}
                                            <input type="file" className="hidden" accept="image/*" onChange={handleImageUpload} />
                                        </label>
                                    )}
                                </div>
                            </div>
                        )}

                        {/* Title/Text Input */}
                        <div>
                            <label className="block text-sm font-medium text-zinc-400 mb-1">
                                {isHeader ? 'Texto do Título' : isText ? 'Conteúdo do Texto' : 'Título do Botão'}
                            </label>

                            {isText ? (
                                <textarea
                                    value={formData.title}
                                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                    required
                                    rows={4}
                                    placeholder="Escreva algo sobre você, um aviso, ou uma descrição..."
                                    className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-primary/50 font-medium resize-none"
                                />
                            ) : (
                                <input
                                    type="text"
                                    value={formData.title}
                                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                    required
                                    placeholder={isHeader ? "Ex: Meus Vídeos" : "Ex: Inscreva-se no Canal"}
                                    className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-primary/50 font-bold"
                                />
                            )}
                        </div>

                        <div className="flex gap-3 pt-4">
                            {isEditing && (
                                <button
                                    type="button"
                                    onClick={cancelEdit}
                                    className="flex-1 px-4 py-3 rounded-xl font-medium text-zinc-400 hover:text-white hover:bg-white/5 transition-all"
                                >
                                    Cancelar
                                </button>
                            )}
                            <button
                                type="submit"
                                disabled={saving}
                                className="flex-1 bg-white text-black font-bold py-3 rounded-xl hover:bg-gray-200 transition-colors disabled:opacity-50"
                            >
                                {saving ? 'Salvando...' : (isEditing ? 'Salvar Alterações' : 'Adicionar')}
                            </button>
                        </div>
                    </div>
                </form>
            </div>
        )
    }

    if (!user) return <div className="flex items-center justify-center p-8"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white"></div></div>

    return (
        <div className="space-y-6 max-w-2xl mx-auto">
            <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold text-white">Gerenciar Blocos</h2>
                {!showAddForm && !editingLink && (
                    <button
                        onClick={() => setShowAddForm(true)}
                        className="px-4 py-2 bg-white text-black rounded-lg font-medium hover:bg-gray-200 transition-colors shadow-lg shadow-white/10 flex items-center gap-2"
                    >
                        <LayoutGrid className="w-4 h-4" />
                        Adicionar Bloco
                    </button>
                )}
            </div>

            <div className="space-y-6">
                {error && (
                    <div className="bg-red-500/10 border border-red-500/20 text-red-400 px-4 py-3 rounded-xl">
                        {error}
                    </div>
                )}
                {success && (
                    <div className="bg-green-500/10 border border-green-500/20 text-green-400 px-4 py-3 rounded-xl">
                        {success}
                    </div>
                )}

                {(showAddForm) && renderForm(false)}
                {(editingLink) && renderForm(true)}

                {/* List */}
                {!editingLink && !showAddForm && (
                    <div className="space-y-3">
                        {links.length === 0 ? (
                            <div className="text-center py-16 border border-dashed border-white/5 rounded-2xl bg-white/5">
                                <p className="text-zinc-500 mb-4">Seu perfil está vazio.</p>
                                <button onClick={() => setShowAddForm(true)} className="text-primary hover:text-primary/80 font-medium">
                                    Criar primeiro botão
                                </button>
                            </div>
                        ) : (
                            links.map((link, index) => {
                                const TypeIcon = BUTTON_TYPES.find(t => t.id === link.type)?.icon || LinkIcon
                                const TypeColor = BUTTON_TYPES.find(t => t.id === link.type)?.color || 'text-zinc-400'

                                return (
                                    <div key={link.id} className="group flex flex-col sm:flex-row items-start sm:items-center justify-between p-3 sm:p-4 bg-white/5 border border-white/5 rounded-xl hover:border-white/10 transition-all gap-3 sm:gap-4">
                                        <div className="flex items-center gap-3 sm:gap-4 flex-1 w-full min-w-0">
                                            <div className="cursor-grab hover:text-white text-zinc-600 hidden sm:block">
                                                <GripVertical className="w-5 h-5" />
                                            </div>
                                            <div className={`p-2.5 sm:p-3 bg-white/5 rounded-xl ${TypeColor}`}>
                                                <TypeIcon className="w-5 h-5" />
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <h4 className="font-bold text-white truncate text-sm sm:text-base">{link.title}</h4>
                                                <p className="text-xs text-zinc-500 truncate flex items-center gap-1">
                                                    {link.type !== 'link' && <span className="capitalize text-zinc-400 hidden sm:inline">{link.type} •</span>}
                                                    {link.url}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-2 w-full sm:w-auto justify-end border-t border-white/5 pt-2 sm:border-0 sm:pt-0">
                                            {/* Move Buttons (Mobile optimization: maybe show side arrows or rely on long press in future, for now hide on very small or keep as is but optimize space) */}
                                            <div className="flex flex-row sm:flex-col gap-1 mr-2 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                                                {/* On mobile, maybe show simple up/down arrows or hide if space is tight? Let's hide 'move' on mobile to save space and rely on Desktop for reorder or add a specific reorder mode later if asked. The user asked to fix overflow. */}
                                                <button onClick={() => handleMoveUp(index)} disabled={index === 0} className="p-1 hover:bg-white/10 rounded disabled:opacity-20 hidden sm:block"><svg className="w-3 h-3 text-zinc-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" /></svg></button>
                                                <button onClick={() => handleMoveDown(index)} disabled={index === links.length - 1} className="p-1 hover:bg-white/10 rounded disabled:opacity-20 hidden sm:block"><svg className="w-3 h-3 text-zinc-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg></button>
                                            </div>

                                            <button onClick={() => startEdit(link)} className="flex-1 sm:flex-none px-3 py-2 text-sm font-medium text-zinc-300 bg-white/5 hover:bg-white/10 rounded-lg text-center">
                                                Editar
                                            </button>
                                            <button onClick={() => handleDeleteLink(link.id)} className="p-2 text-zinc-500 hover:text-red-400 hover:bg-red-500/10 rounded-lg" title="Excluir">
                                                <div className="sr-only">Excluir</div>
                                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                                            </button>
                                        </div>
                                    </div>
                                )
                            })
                        )}
                    </div>
                )}
            </div>
        </div>
    )
}
