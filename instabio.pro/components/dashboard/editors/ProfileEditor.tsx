'use client'

import { useState, useEffect, useRef } from 'react'
import { useAuth } from '../../../lib/auth-context'
import { usePreview } from '../../../app/dashboard/PreviewContext'
import { useRouter } from 'next/navigation'
import { Camera, Loader2, Lock } from 'lucide-react'

export default function ProfileEditor() {
    const { user, supabase } = useAuth()
    const router = useRouter()
    const { updateData } = usePreview()
    const [username, setUsername] = useState('')
    const [displayName, setDisplayName] = useState('') // New State

    const [bio, setBio] = useState('')
    const [avatarUrl, setAvatarUrl] = useState('')
    const [loading, setLoading] = useState(false)
    const [saving, setSaving] = useState(false)
    const [uploading, setUploading] = useState(false)
    const [error, setError] = useState('')
    const [success, setSuccess] = useState('')
    const fileInputRef = useRef<HTMLInputElement>(null)

    // Carregar dados do perfil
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
                .select('username, display_name, bio, avatar_url, social_links')
                .eq('id', user!.id)
                .single()

            if (error) {
                console.error('Erro ao buscar perfil:', error)
            } else {
                setUsername(data.username || '')
                setDisplayName(data.display_name || '') // Set Display Name
                setBio(data.bio || '')
                setAvatarUrl(data.avatar_url || '')


                updateData({
                    username: data.username || '',
                    display_name: data.display_name || '', // Update Preview
                    bio: data.bio || '',
                    avatar_url: data.avatar_url || '',
                    social_links: data.social_links // Update Context
                })
            }
        } catch (err) {
            console.error('Erro inesperado:', err)
        } finally {
            setLoading(false)
        }
    }

    const handleAvatarClick = () => {
        fileInputRef.current?.click()
    }

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (!e.target.files || e.target.files.length === 0) return

        setUploading(true)
        setError('')

        const file = e.target.files[0]
        const fileExt = file.name.split('.').pop()
        const fileName = `${user!.id}-${Math.random()}.${fileExt}`
        const filePath = `${fileName}`

        try {
            // Upload to Supabase Storage
            const { error: uploadError } = await supabase.storage
                .from('avatars')
                .upload(filePath, file)

            if (uploadError) throw uploadError

            // Get Public URL
            const { data: { publicUrl } } = supabase.storage
                .from('avatars')
                .getPublicUrl(filePath)

            // Update local state and preview
            setAvatarUrl(publicUrl)
            updateData({ avatar_url: publicUrl })

            // Auto-save to profile
            await supabase
                .from('profiles')
                .update({ avatar_url: publicUrl })
                .eq('id', user!.id)

            setSuccess('Foto de perfil atualizada!')

        } catch (err: any) {
            console.error('Erro no upload:', err)
            setError('Erro ao enviar imagem. Tente novamente.')
            if (err.statusCode === "404") {
                setError('Erro: Bucket "avatars" não encontrado. Crie-o no Supabase.')
            }
        } finally {
            setUploading(false)
        }
    }

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault()
        setSaving(true)
        setError('')
        setSuccess('')

        try {
            const updates = {
                id: user!.id,
                display_name: displayName, // Save Display Name
                bio,
                avatar_url: avatarUrl,

            }

            const { error } = await supabase
                .from('profiles')
                .upsert(updates)

            if (error) {
                if (error.code === '23505') {
                    setError('Esse nome de usuário já está em uso.')
                } else {
                    setError(`Erro ao salvar: ${error.message || 'Erro desconhecido'}`)
                }
            } else {
                setSuccess('Perfil atualizado com sucesso!')
                updateData({ username: username, display_name: displayName, bio, avatar_url: avatarUrl })
                router.refresh()
            }
        } catch (err) {
            setError('Erro inesperado. Tente novamente.')
        } finally {
            setSaving(false)
        }
    }

    if (!user) {
        return <div>Carregando...</div>
    }

    return (
        <div className="space-y-6 max-w-2xl mx-auto">
            <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold text-white">Editar Perfil Público</h2>
            </div>

            <div className="glass p-8 rounded-2xl border border-white/10 animate-in fade-in slide-in-from-top-4">
                {loading ? (
                    <div className="flex flex-col items-center justify-center py-12 text-zinc-500">
                        <Loader2 className="w-6 h-6 animate-spin mb-4 text-primary" />
                        <p>Carregando informações...</p>
                    </div>
                ) : (
                    <form onSubmit={handleSave} className="space-y-6">

                        {/* Avatar Upload Section */}
                        <div className="flex items-center gap-6 mb-8">
                            <div
                                onClick={handleAvatarClick}
                                className="relative w-24 h-24 rounded-full bg-white/5 border border-white/10 flex items-center justify-center overflow-hidden cursor-pointer group hover:border-primary/50 transition-all"
                            >
                                {avatarUrl ? (
                                    <img src={avatarUrl} alt="Avatar" className="w-full h-full object-cover" />
                                ) : (
                                    <span className="text-3xl font-bold text-zinc-600 group-hover:text-zinc-400">
                                        {username ? username[0].toUpperCase() : '?'}
                                    </span>
                                )}

                                {/* Hover Overlay */}
                                <div className="absolute inset-0 bg-black/60 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                    {uploading ? <Loader2 className="w-6 h-6 text-white animate-spin" /> : <Camera className="w-6 h-6 text-white" />}
                                </div>
                            </div>

                            <input
                                type="file"
                                ref={fileInputRef}
                                onChange={handleFileChange}
                                className="hidden"
                                accept="image/png, image/jpeg, image/gif"
                            />

                            <div>
                                <h3 className="text-white font-medium">Sua Foto</h3>
                                <p className="text-sm text-zinc-500">Clique na imagem para alterar.</p>
                                <p className="text-xs text-zinc-600 mt-1">Recomendado: 500x500px (PNG, JPG)</p>
                            </div>
                        </div>

                        {/* Notifications */}
                        {error && (
                            <div className="bg-red-500/10 border border-red-500/20 text-red-400 px-4 py-3 rounded-xl text-sm">
                                {error}
                            </div>
                        )}
                        {success && (
                            <div className="bg-green-500/10 border border-green-500/20 text-green-400 px-4 py-3 rounded-xl text-sm">
                                {success}
                            </div>
                        )}

                        {/* Inputs */}
                        <div>
                            <label htmlFor="displayName" className="block text-sm font-medium text-zinc-400 mb-2">
                                Nome de Exibição
                            </label>
                            <input
                                type="text"
                                id="displayName"
                                value={displayName}
                                onChange={(e) => setDisplayName(e.target.value)}
                                placeholder="Seu Nome ou Marca"
                                className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/50 transition-all placeholder:text-zinc-600 font-medium"
                            />
                            <p className="text-xs text-zinc-600 mt-2">
                                Esse é o nome que aparecerá no topo do seu perfil.
                            </p>
                        </div>

                        <div>
                            <label htmlFor="username" className="block text-sm font-medium text-zinc-400 mb-2">
                                Nome de usuário (Link)
                            </label>
                            <div className="relative opacity-50">
                                <span className="absolute left-4 top-3.5 text-zinc-500">instabio.pro/</span>
                                <input
                                    type="text"
                                    id="username"
                                    value={username}
                                    readOnly
                                    className="w-full bg-black/20 border border-white/10 rounded-xl pl-28 pr-4 py-3 text-zinc-400 cursor-not-allowed focus:outline-none"
                                />
                            </div>
                            <p className="text-xs text-zinc-600 mt-2 flex items-center gap-1.5">
                                <Lock className="w-3 h-3" />
                                Seu link público é permanente.
                            </p>
                        </div>

                        <div>
                            <label htmlFor="bio" className="block text-sm font-medium text-zinc-400 mb-2">
                                Biografia
                            </label>
                            <textarea
                                id="bio"
                                rows={4}
                                value={bio}
                                onChange={(e) => setBio(e.target.value)}
                                placeholder="Conte um pouco sobre você..."
                                className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/50 transition-all placeholder:text-zinc-600 resize-none"
                            />
                            <p className="mt-2 text-xs text-zinc-500 text-right">
                                {bio.length}/150
                            </p>
                        </div>



                        <div className="pt-4">
                            <button
                                type="submit"
                                disabled={saving || uploading}
                                className="w-full bg-white text-black font-bold py-3 rounded-xl hover:bg-gray-200 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                            >
                                {saving ? (
                                    <>
                                        <Loader2 className="w-4 h-4 animate-spin" />
                                        Salvando...
                                    </>
                                ) : 'Salvar Alterações'}
                            </button>
                        </div>
                    </form>
                )}
            </div>
        </div>
    )
}
