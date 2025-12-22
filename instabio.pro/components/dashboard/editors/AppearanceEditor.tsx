'use client'

import { useState, useEffect } from 'react'
import { useAuth } from '../../../lib/auth-context'
import { usePreview } from '../../../app/dashboard/PreviewContext'
import { ThemeKey, THEMES, FONTS, BUTTON_STYLES, ANIMATIONS } from '../../profile/ProfileView'
import { ChevronsRight, Check, Loader2, Wand2, Lock, Image as ImageIcon, Upload } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useSubscription } from '../../../hooks/useSubscription'
import { isFeatureLocked, PLAN_LIMITS } from '../../../lib/plans'
import { useRef } from 'react'

export default function AppearanceEditor() {
    const { user, supabase } = useAuth()
    const router = useRouter()
    const { data: previewData, updateData } = usePreview()
    const { isPro } = useSubscription()
    const [loading, setLoading] = useState(false)
    const [saving, setSaving] = useState(false)
    const [faviconUploading, setFaviconUploading] = useState(false)
    const [currentTheme, setCurrentTheme] = useState<ThemeKey>('dark')
    const fileInputRef = useRef<HTMLInputElement>(null)

    // Load initial data
    useEffect(() => {
        if (user) {
            loadProfile()
        }
    }, [user])

    // Sync state with PreviewContext
    useEffect(() => {
        if (currentTheme) {
            updateData({
                themeSettings: {
                    ...previewData.themeSettings,
                    theme: currentTheme
                }
            })
        }
    }, [currentTheme])


    const loadProfile = async () => {
        setLoading(true)
        try {
            const { data, error } = await supabase
                .from('profiles')
                .select('theme_settings, username, bio') // Fetch username/bio too to hydrate context fully if needed
                .eq('id', user!.id)
                .single()

            if (data) {
                const settings = data.theme_settings as any
                if (settings?.theme) {
                    setCurrentTheme(settings.theme)
                }

                // Also hydrate other parts of preview if empty
                if (data.username) updateData({ username: data.username })
                if (data.bio) updateData({ bio: data.bio })
            }
        } catch (error) {
            console.error('Error loading profile:', error)
        } finally {
            setLoading(false)
        }
    }

    const updateSettings = (key: string, value: string) => {
        updateData({
            themeSettings: {
                ...previewData.themeSettings,
                [key]: value
            }
        })
    }

    const handleRandomize = () => {
        const themes = isPro ? Object.keys(THEMES) as ThemeKey[] : PLAN_LIMITS.themes.free as ThemeKey[]
        const fonts = isPro ? Object.keys(FONTS) : PLAN_LIMITS.fonts.free
        const buttonStyles = isPro ? Object.keys(BUTTON_STYLES) : PLAN_LIMITS.buttons.free
        const animations = isPro ? Object.keys(ANIMATIONS) : PLAN_LIMITS.animations.free

        const randomTheme = themes[Math.floor(Math.random() * themes.length)]
        const randomFont = fonts[Math.floor(Math.random() * fonts.length)]
        const randomButtonStyle = buttonStyles[Math.floor(Math.random() * buttonStyles.length)]
        const randomAnimation = animations[Math.floor(Math.random() * animations.length)]

        // Update local state for theme
        setCurrentTheme(randomTheme)

        // Update context for everything else
        updateData({
            themeSettings: {
                theme: randomTheme,
                font: randomFont as any,
                buttonStyle: randomButtonStyle as any,
                animation: randomAnimation as any,
                customBackground: previewData.themeSettings?.customBackground // Keep bg if set, or maybe randomize it too? Let's keep it simple for now.
            }
        })
    }

    const handleSave = async () => {
        setSaving(true)
        try {
            const newSettings = {
                theme: currentTheme,
                buttonStyle: previewData.themeSettings?.buttonStyle || 'rounded',
                font: previewData.themeSettings?.font || 'modern',
                animation: previewData.themeSettings?.animation || 'none',
                customBackground: previewData.themeSettings?.customBackground || '',
                favicon: previewData.themeSettings?.favicon || '',
                hideBranding: previewData.themeSettings?.hideBranding || false,
                socialIconStyle: previewData.themeSettings?.socialIconStyle || 'minimal'
            }

            // Security Check (Client-side fail-safe)
            if (!isPro) {
                if (isFeatureLocked('themes', newSettings.theme, false)) throw new Error('Tema exclusivo para PRO')
                if (isFeatureLocked('buttons', newSettings.buttonStyle, false)) throw new Error('Estilo exclusivo para PRO')
                if (isFeatureLocked('fonts', newSettings.font, false)) throw new Error('Fonte exclusiva para PRO')
                if (isFeatureLocked('animations', newSettings.animation, false)) throw new Error('Animação exclusiva para PRO')
            }

            const { error } = await supabase
                .from('profiles')
                .update({ theme_settings: newSettings })
                .eq('id', user!.id)

            if (error) throw error

            router.refresh()
        } catch (error) {
            console.error('Error saving theme:', error)
            alert(error instanceof Error ? error.message : 'Erro ao salvar tema.')
        } finally {
            setSaving(false)
        }
    }

    if (loading) return <div className="flex items-center justify-center p-12"><Loader2 className="animate-spin text-white" /></div>

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 max-w-2xl mx-auto">
            <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold text-white">Personalizar Aparência</h2>
                <div className="flex gap-2">
                    <button
                        onClick={handleRandomize}
                        className="px-4 py-2 bg-gradient-to-r from-purple-500 to-pink-500 text-white font-bold rounded-xl hover:brightness-110 transition-all flex items-center gap-2 shadow-lg hover:shadow-purple-500/25 active:scale-95"
                        title="Gerar combinação aleatória"
                    >
                        <Wand2 className="w-4 h-4" />
                        <span className="hidden sm:inline">Mágica</span>
                    </button>
                    <button
                        onClick={handleSave}
                        disabled={saving}
                        className="px-6 py-2 bg-white text-black font-bold rounded-xl hover:bg-gray-200 transition-colors disabled:opacity-50 flex items-center gap-2"
                    >
                        {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                        {saving ? 'Salvando...' : 'Salvar'}
                    </button>
                </div>
            </div>

            <section>
                <h2 className="text-lg font-medium text-zinc-400 mb-4">Favicon Personalizado</h2>
                <div className={`glass p-5 rounded-2xl border border-white/10 flex items-center gap-4 relative ${!isPro ? 'opacity-80' : ''}`}>
                    <div className="relative">
                        <button
                            onClick={() => isPro && fileInputRef.current?.click()}
                            disabled={!isPro || faviconUploading}
                            className={`w-12 h-12 rounded-xl bg-black/50 border border-white/10 flex items-center justify-center transition-all hover:bg-white/10 relative overflow-hidden ${!isPro ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'}`}
                            title={!isPro ? "Exclusivo PRO" : "Upload de Favicon"}
                        >
                            {previewData.themeSettings?.favicon ? (
                                <img src={previewData.themeSettings.favicon} alt="Favicon" className="w-8 h-8 object-contain" />
                            ) : (
                                <ImageIcon className="w-5 h-5 text-zinc-400" />
                            )}
                            {faviconUploading && (
                                <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                                    <Loader2 className="w-4 h-4 text-white animate-spin" />
                                </div>
                            )}
                        </button>

                        {!isPro && (
                            <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-20">
                                <Lock className="w-4 h-4 text-amber-500" />
                            </div>
                        )}
                    </div>

                    {/* Locked Overlay wrapper */}
                    {!isPro && <div className="absolute inset-0 z-10 cursor-not-allowed" onClick={() => alert('Favicon Personalizado é exclusivo PRO!')} />}

                    <div className="flex-1">
                        <div className="text-white font-medium flex items-center gap-2">
                            Ícone do Navegador
                            <span className="text-[10px] font-bold bg-gradient-to-r from-amber-400 to-yellow-600 text-black px-1.5 py-0.5 rounded leading-none">PRO</span>
                        </div>
                        <div className="text-xs text-zinc-500">Aparece na aba do navegador. (Recomendado: 64x64px PNG)</div>
                    </div>

                    {previewData.themeSettings?.favicon && (
                        <button
                            onClick={() => updateSettings('favicon', '')}
                            className="text-xs text-red-400 hover:text-red-300 hover:underline z-20 relative"
                        >
                            Remover
                        </button>
                    )}
                </div>
                <input
                    type="file"
                    ref={fileInputRef}
                    className="hidden"
                    accept="image/png,image/jpeg,image/x-icon"
                    onChange={async (e) => {
                        if (!e.target.files?.[0]) return
                        const file = e.target.files[0]
                        if (!isPro) return

                        setFaviconUploading(true)
                        try {
                            const fileExt = file.name.split('.').pop()
                            const fileName = `${user!.id}/favicon_${Date.now()}.${fileExt}`

                            const { error: uploadError } = await supabase.storage
                                .from('favicons')
                                .upload(fileName, file)

                            if (uploadError) throw uploadError

                            const { data: { publicUrl } } = supabase.storage
                                .from('favicons')
                                .getPublicUrl(fileName)

                            updateSettings('favicon', publicUrl)
                        } catch (error) {
                            console.error('Error uploading favicon:', error)
                            alert('Erro ao fazer upload do favicon.')
                        } finally {
                            setFaviconUploading(false)
                            // Reset input
                            if (fileInputRef.current) fileInputRef.current.value = ''
                        }
                    }}
                />
            </section>

            <section>
                <h2 className="text-lg font-medium text-zinc-400 mb-4">Fundo da Página</h2>
                <div className={`glass p-5 rounded-2xl border border-white/10 flex items-center gap-4 relative ${!isPro ? 'opacity-80' : ''}`}>
                    <div className="relative">
                        <input
                            type="color"
                            value={previewData.themeSettings?.customBackground || '#000000'}
                            onChange={(e) => updateSettings('customBackground', e.target.value)}
                            disabled={!isPro}
                            className={`w-12 h-12 rounded-xl bg-transparent border-0 p-0 overflow-hidden ${!isPro ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'}`}
                            title={!isPro ? "Exclusivo PRO" : "Escolher cor de fundo"}
                        />
                        {!isPro && (
                            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                                <Lock className="w-4 h-4 text-amber-500" />
                            </div>
                        )}
                        {/* Visual overlay for nicer look if needed, but native picker is okay for MVP */}
                    </div>
                    {/* Locked Overlay wrapper to capture clicks on disabled input */}
                    {!isPro && <div className="absolute inset-0 z-10 cursor-not-allowed" onClick={() => alert('Cor Personalizada é exclusivo PRO!')} />}
                    <div className="flex-1">
                        <div className="text-white font-medium flex items-center gap-2">
                            Cor Personalizada
                            <span className="text-[10px] font-bold bg-gradient-to-r from-amber-400 to-yellow-600 text-black px-1.5 py-0.5 rounded leading-none">PRO</span>
                        </div>
                        <div className="text-xs text-zinc-500">Substitui o fundo do tema selecionado.</div>
                    </div>
                    {previewData.themeSettings?.customBackground && (
                        <button
                            onClick={() => updateSettings('customBackground', '')}
                            className="text-xs text-red-400 hover:text-red-300 hover:underline"
                        >
                            Remover
                        </button>
                    )}
                </div>
            </section>

            <section>
                <h2 className="text-lg font-medium text-zinc-400 mb-4">Temas</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {(Object.keys(THEMES) as ThemeKey[]).map((themeKey) => {
                        const theme = THEMES[themeKey]
                        const isSelected = currentTheme === themeKey
                        const isLocked = isFeatureLocked('themes', themeKey, isPro)

                        const handleSelect = () => {
                            if (isLocked) {
                                alert('Este tema é exclusivo do plano PRO! Em breve você poderá assinar.')
                                return
                            }
                            setCurrentTheme(themeKey)
                        }

                        return (
                            <button
                                key={themeKey}
                                onClick={handleSelect}
                                className={`group relative h-40 rounded-2xl border-2 transition-all overflow-hidden text-left 
                                    ${isSelected ? 'border-primary ring-2 ring-primary/20' : 'border-white/10 hover:border-white/30'}
                                    ${isLocked ? 'opacity-70 grayscale-[0.5]' : ''}
                                `}
                            >
                                {/* Theme Preview Background */}
                                <div className={`absolute inset-0 ${theme.bg}`}></div>

                                {/* Theme Content Preview */}
                                <div className="absolute inset-0 p-4 flex flex-col items-center justify-center gap-2 opacity-80 group-hover:opacity-100 transition-opacity">
                                    <div className={`w-12 h-2 rounded-full ${theme.card}`}></div>
                                    <div className={`w-20 h-8 rounded-lg ${theme.button}`}></div>
                                    <div className={`w-20 h-8 rounded-lg ${theme.button} opacity-60`}></div>
                                </div>

                                {/* Link Indicator Check/Lock */}
                                {isLocked && (
                                    <div className="absolute top-3 right-3 z-10 bg-black/50 p-1.5 rounded-full border border-white/10 backdrop-blur-sm">
                                        <Lock className="w-4 h-4 text-white" />
                                    </div>
                                )}
                                {isSelected && !isLocked && (
                                    <div className="absolute top-3 right-3 z-10 bg-primary text-white p-1 rounded-full shadow-lg">
                                        <Check className="w-3 h-3" />
                                    </div>
                                )}

                                {/* Label */}
                                <div className="absolute bottom-0 left-0 w-full p-3 bg-black/50 backdrop-blur-sm flex items-center justify-between">
                                    <span className="text-sm font-medium text-white flex items-center gap-2">
                                        {theme.name}
                                        {isLocked && <span className="text-[10px] bg-white/20 px-1.5 py-0.5 rounded uppercase tracking-wider">Pro</span>}
                                    </span>
                                </div>
                            </button>
                        )
                    })}
                </div>
            </section>

            {/* Button Styles Section */}
            <section>
                <h2 className="text-lg font-medium text-zinc-400 mb-4">Estilo dos Botões</h2>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {Object.entries(BUTTON_STYLES).map(([key, style]) => {
                        const isLocked = isFeatureLocked('buttons', key, isPro)
                        return (
                            <button
                                key={key}
                                onClick={() => {
                                    if (isLocked) return alert('Estilo de botão exclusivo PRO')
                                    updateSettings('buttonStyle', key)
                                }}
                                className={`p-3 rounded-xl border text-sm font-medium transition-all relative
                                    ${previewData.themeSettings?.buttonStyle === key
                                        ? 'bg-white text-black border-white'
                                        : 'bg-transparent border-white/10 text-zinc-400 hover:border-white/30 hover:text-white'}
                                    ${isLocked ? 'opacity-50 cursor-not-allowed' : ''}
                                `}
                            >
                                {style.label}
                                {isLocked && <Lock className="w-3 h-3 absolute top-2 right-2 opacity-50" />}
                            </button>
                        )
                    })}
                </div>
            </section>

            {/* Typography Section */}
            <section>
                <h2 className="text-lg font-medium text-zinc-400 mb-4">Tipografia</h2>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {Object.entries(FONTS).map(([key, font]) => {
                        const isLocked = isFeatureLocked('fonts', key, isPro)
                        return (
                            <button
                                key={key}
                                onClick={() => {
                                    if (isLocked) return alert('Fonte exclusiva PRO')
                                    updateSettings('font', key)
                                }}
                                className={`p-3 rounded-xl border text-sm transition-all h-20 flex flex-col justify-center items-center gap-1 ${font.class} relative
                                    ${previewData.themeSettings?.font === key
                                        ? 'bg-white text-black border-white'
                                        : 'bg-transparent border-white/10 text-zinc-400 hover:border-white/30 hover:text-white'} 
                                    ${isLocked ? 'opacity-50 cursor-not-allowed' : ''}
                                `}
                            >
                                <span className="text-lg">Aa</span>
                                <span className="text-[10px] opacity-70 truncate w-full text-center">{font.label}</span>
                                {isLocked && <Lock className="w-3 h-3 absolute top-2 right-2 opacity-50" />}
                            </button>
                        )
                    })}
                </div>
            </section>

            {/* Animations Section */}
            <section>
                <h2 className="text-lg font-medium text-zinc-400 mb-4">Animação e Efeitos</h2>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {Object.entries(ANIMATIONS).map(([key, anim]) => {
                        const isLocked = isFeatureLocked('animations', key, isPro)
                        return (
                            <button
                                key={key}
                                onClick={() => {
                                    if (isLocked) return alert('Animação exclusiva PRO')
                                    updateSettings('animation', key)
                                }}
                                className={`p-3 rounded-xl border text-sm font-medium transition-all relative
                                    ${previewData.themeSettings?.animation === key
                                        ? 'bg-white text-black border-white'
                                        : 'bg-transparent border-white/10 text-zinc-400 hover:border-white/30 hover:text-white'}
                                    ${isLocked ? 'opacity-50 cursor-not-allowed' : ''}
                                `}
                            >
                                {anim.label}
                                {isLocked && <Lock className="w-3 h-3 absolute top-2 right-2 opacity-50" />}
                            </button>
                        )
                    })}
                </div>
            </section>

            {/* Icon Styles Section */}
            <section>
                <h2 className="text-lg font-medium text-zinc-400 mb-4">Estilo dos Ícones</h2>
                <div className="grid grid-cols-3 gap-3">
                    {[
                        { id: 'minimal', label: 'Minimalista' },
                        { id: 'colorful', label: 'Colorido' },
                        { id: 'boxed', label: 'Box' },
                    ].map((style) => (
                        <button
                            key={style.id}
                            onClick={() => updateSettings('socialIconStyle', style.id)}
                            className={`p-3 rounded-xl border text-sm font-medium transition-all relative
                                ${previewData.themeSettings?.socialIconStyle === style.id || (!previewData.themeSettings?.socialIconStyle && style.id === 'minimal')
                                    ? 'bg-white text-black border-white'
                                    : 'bg-transparent border-white/10 text-zinc-400 hover:border-white/30 hover:text-white'}
                            `}
                        >
                            {style.label}
                        </button>
                    ))}
                </div>
            </section>
        </div >
    )
}
