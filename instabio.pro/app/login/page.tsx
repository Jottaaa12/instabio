'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { Mail, Lock, Sparkles, ArrowRight } from 'lucide-react'
import { supabase } from '../../lib/supabaseClient'
import { Input } from '../../components/ui/Input'
import { Button } from '../../components/ui/Button'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const router = useRouter()

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      })

      if (error) {
        setError("Email ou senha inválidos. Tente novamente.")
      } else {
        router.push('/dashboard')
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
          <Link href="/" className="inline-flex items-center gap-2 mb-6 group">
            <div className="bg-primary/20 p-2 rounded-lg group-hover:bg-primary/30 transition-colors">
              <Sparkles className="w-6 h-6 text-primary" />
            </div>
            <span className="font-bold text-xl tracking-tight text-white">InstaBio<span className="text-primary">Pro</span></span>
          </Link>
          <h2 className="text-2xl font-bold text-white mb-2">Bem-vindo de volta!</h2>
          <p className="text-zinc-400">Entre para gerenciar seus links.</p>
        </div>

        <form className="space-y-6" onSubmit={handleLogin}>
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
              label="Email"
              placeholder="seu@email.com"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              icon={<Mail className="w-5 h-5" />}
            />

            <div className="space-y-2">
              <Input
                label="Senha"
                placeholder="••••••••"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                icon={<Lock className="w-5 h-5" />}
              />
              <div className="flex justify-end">
                <Link href="/forgot-password" className="text-xs text-zinc-400 hover:text-white transition-colors">
                  Esqueceu a senha?
                </Link>
              </div>
            </div>
          </div>

          <Button type="submit" isLoading={loading} className="w-full">
            Entrar <ArrowRight className="w-4 h-4 ml-2" />
          </Button>



          <p className="text-center text-sm text-zinc-500 mt-8">
            Não tem uma conta?{' '}
            <Link href="/signup" className="font-bold text-white hover:text-primary transition-colors">
              Criar agora
            </Link>
          </p>
        </form>
      </motion.div>
    </div>
  )
}
