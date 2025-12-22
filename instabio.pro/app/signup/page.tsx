'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { Mail, Lock, Sparkles, User, ArrowRight } from 'lucide-react'
import { supabase } from '../../lib/supabaseClient'
import { Input } from '../../components/ui/Input'
import { Button } from '../../components/ui/Button'

export default function SignupPage() {
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const router = useRouter()

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    // 1. Basic Validation
    if (password !== confirmPassword) {
      setError('As senhas não coincidem')
      setLoading(false)
      return
    }

    if (username.length < 3) {
      setError('O usuário deve ter pelo menos 3 caracteres')
      setLoading(false)
      return
    }

    // Normalize username
    const finalUsername = username.toLowerCase().replace(/[^a-z0-9_]/g, '')

    try {
      // 2. Check availability
      const { data: existingUser } = await supabase
        .from('profiles')
        .select('username')
        .eq('username', finalUsername)
        .single()

      if (existingUser) {
        setError('Este nome de usuário já está em uso. Escolha outro.')
        setLoading(false)
        return
      }

      // 3. Create Auth User
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            username: finalUsername,
          },
        },
      })

      if (authError) {
        setError(authError.message)
      } else {
        // 4. Create Profile (Best Effort - if session exists)
        if (authData.session) {
          const { error: profileError } = await supabase
            .from('profiles')
            .upsert({
              id: authData.user?.id,
              username: finalUsername,
              email: email,
            })

          if (profileError) {
            console.error('Error creating profile:', profileError)
            // Non-blocking, as Auth metadata has it
          }

          router.push('/dashboard')
        } else {
          router.push('/login?message=Verifique seu email para confirmar a conta')
        }
      }
    } catch (err) {
      setError('Ocorreu um erro inesperado')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-black relative overflow-hidden px-4">
      {/* Background Ambience */}
      <div className="absolute bottom-0 right-0 w-[500px] h-[500px] bg-blue-600/10 blur-[120px] rounded-full pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.3 }}
        className="max-w-md w-full glass rounded-3xl p-8 border border-white/10 relative z-10"
      >
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2 mb-6 group">
            <div className="bg-primary/20 p-2 rounded-lg group-hover:bg-primary/30 transition-colors">
              <Sparkles className="w-6 h-6 text-primary" />
            </div>
            <span className="font-bold text-xl tracking-tight text-white">InstaBio<span className="text-primary">Pro</span></span>
          </Link>
          <h2 className="text-2xl font-bold text-white mb-2">Garanta seu link único.</h2>
          <p className="text-zinc-400">Crie sua bio perfeita em segundos.</p>
        </div>

        <form className="space-y-6" onSubmit={handleSignup}>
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
            <div>
              <label className="block text-sm font-medium text-zinc-400 mb-1">Seu Link</label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500 font-medium tracking-tight">instabio.pro/</span>
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ''))}
                  className="w-full bg-black/50 border border-white/10 rounded-xl pl-28 pr-4 py-3 text-white focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/50 transition-all placeholder:text-zinc-700 font-bold"
                  placeholder="seu-nome"
                />
              </div>
            </div>

            <Input
              label="Email"
              placeholder="seu@email.com"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              icon={<Mail className="w-5 h-5" />}
            />

            <Input
              label="Senha"
              placeholder="Minimo 6 caracteres"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              icon={<Lock className="w-5 h-5" />}
            />

            <Input
              label="Confirmar Senha"
              placeholder="Repita sua senha"
              type="password"
              required
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              icon={<Lock className="w-5 h-5" />}
            />
          </div>

          <Button type="submit" isLoading={loading} className="w-full">
            Criar meu InstaBio <ArrowRight className="w-4 h-4 ml-2" />
          </Button>

          <p className="text-center text-sm text-zinc-500 mt-6">
            Já tem uma conta?{' '}
            <Link href="/login" className="font-bold text-white hover:text-primary transition-colors">
              Entrar
            </Link>
          </p>
        </form>
      </motion.div>
    </div>
  )
}
