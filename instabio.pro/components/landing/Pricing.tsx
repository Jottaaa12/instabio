'use client'

import { motion } from 'framer-motion'
import { Check, Star, Zap } from 'lucide-react'
import Link from 'next/link'
import { useState } from 'react'

const plans = [
    {
        name: 'Gratuito',
        price: 'R$ 0',
        period: '/mês',
        description: 'Tudo que você precisa para começar sua jornada.',
        features: [
            'Links Ilimitados',
            'Temas Básicos (Light/Dark)',
            'Botões Arredondados',
            'Análise de Cliques Básica',
            'Compartilhamento QR Code',
            'Suporte da Comunidade'
        ],
        cta: 'Começar Grátis',
        ctaLink: '/dashboard',
        popular: false,
        gradient: 'from-zinc-500 to-zinc-700'
    },
    {
        name: 'Pro',
        price: 'R$ 19,90',
        period: '/mês',
        description: 'Desbloqueie todo o potêncial da sua marca.',
        features: [
            'Tudo do plano Gratuito',
            'Remover Branding Instabio',
            'Todos os Temas Premium',
            'Todas as Fontes & Estilos',
            'Animações Personalizadas',
            'Fundo Personalizado',
            'Analytics Avançado',
            'Suporte Prioritário'
        ],
        cta: 'Virar Pro',
        ctaLink: '/dashboard/settings', // Will redirect to upgrade flow later
        popular: true,
        gradient: 'from-purple-600 to-pink-600'
    }
]

export function Pricing() {
    const [isYearly, setIsYearly] = useState(false)

    return (
        <section className="py-24 bg-black relative overflow-hidden" id="pricing">
            {/* Background Gradients */}
            <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />
            <div className="absolute -left-[20%] top-[20%] w-[500px] h-[500px] bg-purple-500/10 rounded-full blur-[100px] pointer-events-none" />
            <div className="absolute -right-[20%] bottom-[20%] w-[500px] h-[500px] bg-pink-500/10 rounded-full blur-[100px] pointer-events-none" />

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                <div className="text-center max-w-3xl mx-auto mb-16">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.5 }}
                    >
                        <h2 className="text-3xl md:text-5xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-zinc-500 mb-6">
                            Planos transparentes para<br />todos os criadores
                        </h2>
                        <p className="text-lg text-zinc-400 mb-8">
                            Escolha o plano ideal para você. Sem taxas escondidas, cancele quando quiser.
                        </p>

                        {/* Toggle */}
                        <div className="flex items-center justify-center gap-4">
                            <span className={`text-sm font-medium ${!isYearly ? 'text-white' : 'text-zinc-500'}`}>Mensal</span>
                            <button
                                onClick={() => setIsYearly(!isYearly)}
                                className="w-14 h-8 rounded-full bg-zinc-800 p-1 relative transition-colors hover:bg-zinc-700"
                            >
                                <motion.div
                                    animate={{ x: isYearly ? 24 : 0 }}
                                    className="w-6 h-6 rounded-full bg-white shadow-lg"
                                />
                            </button>
                            <span className={`text-sm font-medium ${isYearly ? 'text-white' : 'text-zinc-500'}`}>
                                Anual <span className="text-green-400 text-xs ml-1 font-bold">-20%</span>
                            </span>
                        </div>
                    </motion.div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
                    {plans.map((plan, index) => (
                        <motion.div
                            key={plan.name}
                            initial={{ opacity: 0, y: 30 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: index * 0.1, duration: 0.5 }}
                            className={`relative group rounded-3xl border p-8 flex flex-col
                                ${plan.popular
                                    ? 'bg-zinc-900/50 border-purple-500/50 shadow-2xl shadow-purple-900/20'
                                    : 'bg-zinc-950/50 border-white/5 hover:border-white/10'}`}
                        >
                            {plan.popular && (
                                <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-gradient-to-r from-purple-500 to-pink-500 text-white px-4 py-1 rounded-full text-xs font-bold shadow-lg flex items-center gap-1">
                                    <Star className="w-3 h-3 fill-current" />
                                    MAIS POPULAR
                                </div>
                            )}

                            {/* Plan Header */}
                            <div className="mb-8">
                                <h3 className="text-xl font-bold text-white mb-2">{plan.name}</h3>
                                <p className="text-sm text-zinc-400 h-10">{plan.description}</p>
                            </div>

                            {/* Price */}
                            <div className="mb-8 flex items-baseline gap-1">
                                <span className="text-4xl font-bold text-white">
                                    {isYearly && plan.popular ? 'R$ 15,90' : plan.price}
                                </span>
                                <span className="text-zinc-500">{plan.period}</span>
                            </div>

                            {/* Features */}
                            <div className="flex-1 space-y-4 mb-8">
                                {plan.features.map((feature) => (
                                    <div key={feature} className="flex items-center gap-3">
                                        <div className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0
                                            ${plan.popular ? 'bg-purple-500/20 text-purple-400' : 'bg-zinc-800 text-zinc-400'}`}>
                                            <Check className="w-3 h-3" />
                                        </div>
                                        <span className="text-sm text-zinc-300">{feature}</span>
                                    </div>
                                ))}
                            </div>

                            {/* CTA */}
                            {plan.name === 'Pro' ? (
                                <button
                                    onClick={async () => {
                                        try {
                                            const res = await fetch('/api/checkout', { method: 'POST' })
                                            const data = await res.json()
                                            if (data.url) {
                                                window.location.href = data.url
                                            } else {
                                                alert('Erro ao iniciar pagamento: ' + (data.error || 'Erro desconhecido'))
                                            }
                                        } catch (e) {
                                            alert('Erro de conexão.')
                                            console.error(e)
                                        }
                                    }}
                                    className={`w-full py-4 rounded-xl font-bold text-center transition-all duration-300 transform group-hover:scale-[1.02]
                                    ${plan.popular
                                            ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white hover:shadow-lg hover:shadow-purple-500/25'
                                            : 'bg-white text-black hover:bg-gray-200'}`}
                                >
                                    {plan.cta}
                                </button>
                            ) : (
                                <Link
                                    href={plan.ctaLink}
                                    className={`w-full py-4 rounded-xl font-bold text-center transition-all duration-300 transform group-hover:scale-[1.02]
                                        ${plan.popular
                                            ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white hover:shadow-lg hover:shadow-purple-500/25'
                                            : 'bg-white text-black hover:bg-gray-200'}`}
                                >
                                    {plan.cta}
                                </Link>
                            )}
                        </motion.div>
                    ))}
                </div>
            </div>
        </section>
    )
}
