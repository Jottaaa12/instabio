'use client'

import { useState } from 'react'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { Mail, ArrowLeft, Sparkles, CheckCircle2 } from 'lucide-react'
import { supabase } from '../../lib/supabaseClient'
import { Input } from '../../components/ui/Input'
import { Button } from '../../components/ui/Button'

export default function ForgotPasswordPage() {
    const [email, setEmail] = useState('')
    const [loading, setLoading] = useState(false)
    const [success, setSuccess] = useState(false)
    const [error, setError] = useState('')

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setLoading(true)
        setError('')

        try {
            const { error } = await supabase.auth.resetPasswordForEmail(email, {
                redirectTo: `${window.location.origin}/dashboard/settings/update-password`,
            })

            if (error) {
                // Rate limit or other error
                if (error.message.includes('rate limit')) {
                    setError('Muitas tentativas. Tente novamente em alguns minutos.')
                } else {
                    setError('Erro ao enviar email. Verifique se o endereço está correto.')
                }
            } else {
                setSuccess(true)
            }
        } catch (err) {
            setError('Ocorreu um erro inesperado')
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="min-h-screen flex items-center justify-center bg-black relative overflow-hidden px-4">
            {/* Background Ambience */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-[500px] bg-primary/10 blur-[120px] rounded-full pointer-events-none" />

            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.3 }}
                className="max-w-md w-full glass rounded-3xl p-8 border border-white/10 relative z-10"
            >
                <div className="text-center mb-10">
                    <Link href="/login" className="inline-flex items-center gap-2 mb-6 group text-zinc-400 hover:text-white transition-colors absolute top-0 left-0">
                        <ArrowLeft className="w-5 h-5" />
                        <span className="text-sm">Voltar</span>
                    </Link>

                    <div className="bg-primary/20 p-3 rounded-2xl w-fit mx-auto mb-4">
                        <Sparkles className="w-8 h-8 text-primary" />
                    </div>
                    <h2 className="text-2xl font-bold text-white mb-2">Recuperar Senha</h2>
                    <p className="text-zinc-400">Digite seu email para receber um link de redefinição.</p>
                </div>

                {!success ? (
                    <form className="space-y-6" onSubmit={handleSubmit}>
                        {error && (
                            <motion.div
                                initial={{ opacity: 0, y: -10 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="bg-red-500/10 border border-red-500/20 text-red-400 p-4 rounded-xl text-sm"
                            >
                                {error}
                            </motion.div>
                        )}

                        <div className="space-y-4">
                            <Input
                                label="Email Cadastrado"
                                placeholder="seu@email.com"
                                type="email"
                                required
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                icon={<Mail className="w-5 h-5" />}
                            />
                        </div>

                        <Button type="submit" isLoading={loading} className="w-full">
                            Enviar Link de Recuperação
                        </Button>
                    </form>
                ) : (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="text-center space-y-6"
                    >
                        <div className="bg-green-500/10 p-4 rounded-2xl border border-green-500/20 flex flex-col items-center gap-2">
                            <CheckCircle2 className="w-8 h-8 text-green-500" />
                            <p className="text-green-400 font-medium">Email Enviado!</p>
                            <p className="text-zinc-400 text-sm">
                                Verifique sua caixa de entrada (e spam) para redefinir sua senha.
                            </p>
                        </div>
                        <Button
                            onClick={() => setSuccess(false)} // Or redirect to login
                            variant="secondary"
                            className="w-full"
                        >
                            Tentar outro email
                        </Button>
                    </motion.div>
                )}
            </motion.div>
        </div>
    )
}
