'use client'

import { useState, useEffect } from 'react'
import { useAuth } from '../../../lib/auth-context'
import { useRouter } from 'next/navigation'
import { LogOut, User, Mail, ShieldAlert, KeyRound, Trash2, AlertTriangle, EyeOff, Shield, Star } from 'lucide-react'
import { Button } from '../../../components/ui/Button'
import { useSubscription } from '../../../hooks/useSubscription'
import { usePreview } from '../PreviewContext'

export default function SettingsPage() {
    const { user, supabase } = useAuth()
    const router = useRouter()
    const { isPro } = useSubscription()
    const { data: previewData, updateData } = usePreview()

    const [resetting, setResetting] = useState(false)
    const [resetSent, setResetSent] = useState(false)
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
    const [deleteInput, setDeleteInput] = useState('')
    const [deleting, setDeleting] = useState(false)

    // New States for features
    const [sensitiveContent, setSensitiveContent] = useState(false)
    const [hideBranding, setHideBranding] = useState(false)
    const [savingSettings, setSavingSettings] = useState(false)

    // Load initial settings
    useEffect(() => {
        if (!user) return

        const loadSettings = async () => {
            const { data } = await supabase
                .from('profiles')
                .select('theme_settings')
                .eq('id', user.id)
                .single()

            if (data?.theme_settings) {
                const settings = data.theme_settings as any
                setSensitiveContent(settings.sensitiveContent || false)
                setHideBranding(settings.hideBranding || false)
            }
        }
        loadSettings()
    }, [user])

    const updateSetting = async (key: string, value: boolean) => {
        if (!user) return
        setSavingSettings(true)

        // Security check for Pro features
        if (key === 'hideBranding' && value === true && !isPro) {
            alert('Recurso exclusivo PRO! Assine para remover a marca d\'água.')
            setSavingSettings(false)
            return
        }

        try {
            // First get current settings to merge
            const { data: currentData } = await supabase
                .from('profiles')
                .select('theme_settings')
                .eq('id', user.id)
                .single()

            const currentSettings = currentData?.theme_settings as any || {}
            const newSettings = { ...currentSettings, [key]: value }

            // Update local state
            if (key === 'sensitiveContent') setSensitiveContent(value)
            if (key === 'hideBranding') setHideBranding(value)

            // Update Preview Context immediately
            if (previewData?.themeSettings) {
                updateData({
                    themeSettings: {
                        ...previewData.themeSettings,
                        [key]: value
                    }
                })
            }

            const { error } = await supabase
                .from('profiles')
                .update({ theme_settings: newSettings })
                .eq('id', user.id)

            if (error) throw error

        } catch (error) {
            console.error('Error updating settings:', error)
            alert('Erro ao salvar configuração.')
        } finally {
            setSavingSettings(false)
        }
    }

    const handleSignOut = async () => {
        await supabase.auth.signOut()
        router.push('/login')
    }

    const handlePasswordReset = async () => {
        if (!user?.email) return
        setResetting(true)
        try {
            await supabase.auth.resetPasswordForEmail(user.email, {
                redirectTo: `${window.location.origin}/dashboard/settings`,
            })
            setResetSent(true)
        } catch (error) {
            console.error('Error sending reset email:', error)
        } finally {
            setResetting(false)
        }
    }

    const handleDeleteAccount = async () => {
        if (deleteInput !== 'DELETAR') return
        setDeleting(true)
        try {
            const { error } = await supabase.from('profiles').delete().eq('id', user!.id)
            if (error) throw error
            await supabase.auth.signOut()
            router.push('/login')
        } catch (error) {
            console.error('Error deleting account:', error)
            setDeleting(false)
        }
    }

    return (
        <div className="max-w-4xl mx-auto p-4 sm:p-8 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            {/* Subscription Section */}
            <div className={`p-6 rounded-2xl border ${isPro ? 'bg-gradient-to-r from-purple-900/40 to-pink-900/40 border-purple-500/30' : 'bg-zinc-900/50 border-white/10'}`}>
                <div className="flex items-center justify-between flex-wrap gap-4">
                    <div className="flex items-center gap-4">
                        <div className={`p-3 rounded-xl ${isPro ? 'bg-purple-500/20 text-purple-400' : 'bg-zinc-800 text-zinc-400'}`}>
                            {isPro ? <Star className="w-8 h-8 fill-current" /> : <Shield className="w-8 h-8" />}
                        </div>
                        <div>
                            <h3 className="text-xl font-bold text-white flex items-center gap-2">
                                Plano Atual: {isPro ? <span className="text-purple-400">PRO</span> : 'Gratuito'}
                            </h3>
                            <p className="text-sm text-zinc-400">
                                {isPro
                                    ? 'Você tem acesso a todos os recursos exclusivos.'
                                    : 'Desbloqueie análises, temas premium e remova a marca d\'água.'}
                            </p>
                        </div>
                    </div>

                    {!isPro && (
                        <button
                            onClick={async () => {
                                try {
                                    const res = await fetch('/api/checkout', { method: 'POST' })
                                    const data = await res.json()
                                    if (data.url) {
                                        window.location.href = data.url
                                    } else {
                                        alert('Erro ao iniciar: ' + data.error)
                                    }
                                } catch (e) {
                                    alert('Erro de conexão')
                                }
                            }}
                            className="px-6 py-3 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 text-white font-bold hover:shadow-lg hover:shadow-purple-500/25 transition-all transform hover:scale-105"
                        >
                            Assinar PRO (R$ 19,90)
                        </button>
                    )}
                </div>
            </div>

            {/* Admin Debug Tool (Hidden for regular users in production, but visible for now) */}
            <details className="group">
                <summary className="list-none cursor-pointer p-4 bg-zinc-900/30 hover:bg-zinc-900/50 rounded-lg border border-white/5 text-xs text-zinc-500 flex items-center justify-between">
                    <span>Ferramentas de Desenvolvedor (Admin)</span>
                    <span className="group-open:rotate-180 transition-transform">▼</span>
                </summary>
                <div className="mt-2 p-4 bg-black/20 rounded-lg border border-red-900/20 flex items-center justify-between">
                    <span className="text-xs text-red-400">Forçar Status no Banco de Dados:</span>
                    <button
                        onClick={async () => {
                            const newStatus = !isPro
                            try {
                                await supabase.from('profiles').update({ plan: newStatus ? 'pro' : 'free' }).eq('id', user!.id)
                                // Force reload to see effective changes since we removed local toggle
                                window.location.reload()
                            } catch (e) {
                                console.error('Error updating plan in DB', e)
                            }
                        }}
                        className={`px-3 py-1 rounded text-xs font-bold ${isPro ? 'bg-red-500/10 text-red-500 border border-red-500/20' : 'bg-green-500/10 text-green-500 border border-green-500/20'}`}
                    >
                        {isPro ? 'Downgrade para Free' : 'Forçar Upgrade PRO'}
                    </button>
                </div>
            </details>

            <div className="flex items-center justify-between">

                <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                    <Shield className="w-6 h-6 text-primary" />
                    Configurações
                </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* General Settings */}
                <div className="space-y-6">
                    {/* Page Settings */}
                    <div className="glass p-6 rounded-2xl border border-white/10">
                        <h3 className="text-lg font-medium text-white mb-4">Preferências da Página</h3>

                        <div className="space-y-4">
                            {/* Sensitive Content */}
                            <div className="flex items-center justify-between p-4 bg-white/5 rounded-xl border border-white/5">
                                <div className="flex items-center gap-3">
                                    <div className="p-2 bg-pink-500/10 rounded-lg">
                                        <EyeOff className="w-5 h-5 text-pink-500" />
                                    </div>
                                    <div>
                                        <div className="font-medium text-white">Conteúdo Sensível (+18)</div>
                                        <div className="text-xs text-zinc-500">Exibir aviso antes de entrar</div>
                                    </div>
                                </div>
                                <label className="relative inline-flex items-center cursor-pointer">
                                    <input
                                        type="checkbox"
                                        className="sr-only peer"
                                        checked={sensitiveContent}
                                        onChange={(e) => updateSetting('sensitiveContent', e.target.checked)}
                                        disabled={savingSettings}
                                    />
                                    <div className="w-11 h-6 bg-zinc-700 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-primary rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
                                </label>
                            </div>

                        </div>

                        {/* Branding Toggle (Pro) */}
                        <div className="flex items-center justify-between p-4 bg-white/5 rounded-xl border border-white/5">
                            <div className="flex items-center gap-3 flex-1">
                                <div className="p-2 bg-purple-500/10 rounded-lg shrink-0">
                                    <Shield className="w-5 h-5 text-purple-500" />
                                </div>
                                <div className="flex-1">
                                    <div className="font-medium text-white flex flex-wrap items-center gap-2">
                                        Ocultar Logo InstaBio
                                        <span className="text-[10px] font-bold bg-gradient-to-r from-amber-400 to-yellow-600 text-black px-1.5 py-0.5 rounded leading-none">PRO</span>
                                    </div>
                                    <div className="text-xs text-zinc-500">Remover marca d'água do rodapé</div>
                                </div>
                            </div>
                            <label className={`relative inline-flex items-center ml-4 ${!isPro ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'}`} title={!isPro ? "Disponível apenas no plano PRO" : "Ativar/Desativar"}>
                                <input
                                    type="checkbox"
                                    className="sr-only peer"
                                    checked={hideBranding}
                                    onChange={(e) => updateSetting('hideBranding', e.target.checked)}
                                    disabled={savingSettings || !isPro}
                                />
                                <div className="w-11 h-6 bg-zinc-800 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-purple-500 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-zinc-400 after:border-zinc-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-purple-600 peer-checked:after:bg-white"></div>
                            </label>
                        </div>
                    </div>
                </div>

                {/* Account Info */}
                <div className="glass p-6 rounded-2xl border border-white/10">
                    <h3 className="text-lg font-medium text-white mb-6 flex items-center gap-2">
                        <User className="w-5 h-5 text-primary" />
                        Dados Pessoais
                    </h3>

                    <div className="space-y-6">
                        <div>
                            <label className="block text-sm font-medium text-zinc-400 mb-2">Email Cadastrado</label>
                            <div className="flex items-center gap-3 p-4 bg-black/50 border border-white/5 rounded-xl text-zinc-300">
                                <Mail className="w-5 h-5 opacity-50" />
                                <span>{user?.email}</span>
                            </div>
                        </div>

                        <div className="pt-4 border-t border-white/5">
                            <h4 className="text-sm font-medium text-white mb-3 flex items-center gap-2">
                                <KeyRound className="w-4 h-4 text-zinc-400" />
                                Segurança
                            </h4>

                            {!resetSent ? (
                                <button
                                    onClick={handlePasswordReset}
                                    disabled={resetting}
                                    className="text-sm text-primary hover:text-primary/80 hover:underline transition-colors disabled:opacity-50"
                                >
                                    {resetting ? 'Enviando email...' : 'Enviar email para redefinir senha'}
                                </button>
                            ) : (
                                <div className="p-3 bg-green-500/10 border border-green-500/20 rounded-lg text-green-400 text-sm">
                                    Email de redefinição enviado! Verifique sua caixa de entrada.
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            <div className="space-y-6">
                {/* Session Management */}
                <div className="glass p-6 rounded-2xl border border-white/10">
                    <h3 className="text-lg font-medium text-white mb-6 flex items-center gap-2">
                        <ShieldAlert className="w-5 h-5 text-zinc-400" />
                        Zona de Sessão
                    </h3>

                    <button
                        onClick={handleSignOut}
                        className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-zinc-800 text-zinc-200 border border-white/5 rounded-xl hover:bg-zinc-700 transition-all font-bold"
                    >
                        <LogOut className="w-5 h-5" />
                        Sair da Conta
                    </button>
                </div>

                {/* Danger Zone */}
                <div className="glass p-6 rounded-2xl border border-red-500/10">
                    <h3 className="text-lg font-medium text-red-400 mb-4 flex items-center gap-2">
                        <AlertTriangle className="w-5 h-5" />
                        Zona de Perigo
                    </h3>

                    {!showDeleteConfirm ? (
                        <button
                            onClick={() => setShowDeleteConfirm(true)}
                            className="text-sm text-red-500 hover:text-red-400 hover:underline transition-colors flex items-center gap-2"
                        >
                            <Trash2 className="w-4 h-4" />
                            Quero excluir minha conta
                        </button>
                    ) : (
                        <div className="space-y-4 bg-red-500/5 p-4 rounded-xl border border-red-500/20">
                            <p className="text-sm text-zinc-300">
                                Esta ação é irreversível. Todos os seus links e dados serão apagados permanentemente.
                                Digite <strong>DELETAR</strong> abaixo para confirmar.
                            </p>
                            <input
                                type="text"
                                value={deleteInput}
                                onChange={(e) => setDeleteInput(e.target.value)}
                                className="w-full bg-black/50 border border-white/10 rounded-lg px-3 py-2 text-white text-sm"
                                placeholder="Digite DELETAR"
                            />
                            <div className="flex gap-3">
                                <Button
                                    variant="secondary"
                                    onClick={() => setShowDeleteConfirm(false)}
                                    className="flex-1"
                                >
                                    Cancelar
                                </Button>
                                <Button
                                    className={`flex-1 ${deleteInput === 'DELETAR' ? 'bg-red-600 hover:bg-red-700 text-white border-transparent' : 'opacity-50 cursor-not-allowed'}`}
                                    disabled={deleteInput !== 'DELETAR' || deleting}
                                    onClick={handleDeleteAccount}
                                    isLoading={deleting}
                                >
                                    Excluir Tudo
                                </Button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}
