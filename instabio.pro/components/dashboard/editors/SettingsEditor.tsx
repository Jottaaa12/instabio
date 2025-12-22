'use client'

import { useState } from 'react'
import { useUser, useSupabaseClient } from '@supabase/auth-helpers-react'
import { useRouter } from 'next/navigation'
import { LogOut, User, Mail, ShieldAlert, KeyRound, Trash2, AlertTriangle } from 'lucide-react'
import { Button } from '../../ui/Button'

export default function SettingsEditor() {
    const user = useUser()
    const supabase = useSupabaseClient()
    const router = useRouter()

    const [resetting, setResetting] = useState(false)
    const [resetSent, setResetSent] = useState(false)
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
    const [deleteInput, setDeleteInput] = useState('')
    const [deleting, setDeleting] = useState(false)

    const handleSignOut = async () => {
        await supabase.auth.signOut()
        router.push('/login')
    }

    const handlePasswordReset = async () => {
        if (!user?.email) return
        setResetting(true)
        try {
            await supabase.auth.resetPasswordForEmail(user.email, {
                redirectTo: `${window.location.origin}/dashboard/settings/update-password`, // Ideal flow would have a dedicated page, but link works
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
            // 1. Delete Profile (Casino Delete set up on DB usually, but manual here to be safe)
            // Ideally we just delete the profile and let Postgres cascade to links/analytics
            const { error } = await supabase.from('profiles').delete().eq('id', user!.id)
            if (error) throw error

            // 2. Sign Out
            await supabase.auth.signOut()
            router.push('/login')
        } catch (error) {
            console.error('Error deleting account:', error)
            setDeleting(false)
        }
    }

    if (!user) return <div>Carregando...</div>

    return (
        <div className="space-y-6 max-w-2xl mx-auto pb-10">
            <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold text-white">Configurações da Conta</h2>
            </div>

            {/* Account Info */}
            <div className="glass p-8 rounded-2xl border border-white/10 animate-in fade-in slide-in-from-top-4">
                <h3 className="text-lg font-medium text-white mb-6 flex items-center gap-2">
                    <User className="w-5 h-5 text-primary" />
                    Dados Pessoais
                </h3>

                <div className="space-y-6">
                    <div>
                        <label className="block text-sm font-medium text-zinc-400 mb-2">Email Cadastrado</label>
                        <div className="flex items-center gap-3 p-4 bg-black/50 border border-white/5 rounded-xl text-zinc-300">
                            <Mail className="w-5 h-5 opacity-50" />
                            <span>{user.email}</span>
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

            {/* Session Management */}
            <div className="glass p-8 rounded-2xl border border-white/10 animate-in fade-in slide-in-from-top-4 delay-100">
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
            <div className="glass p-8 rounded-2xl border border-red-500/10 animate-in fade-in slide-in-from-top-4 delay-200">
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
    )
}
