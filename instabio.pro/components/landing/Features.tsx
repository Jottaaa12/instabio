"use client";

import { motion } from "framer-motion";
import {
    Palette,
    BarChart3,
    Share2,
    Zap,
    ShieldCheck,
    Globe
} from "lucide-react";

const features = [
    {
        icon: <Palette className="w-6 h-6 text-purple-400" />,
        title: "Personalização Total",
        description: "Cores, fontes, fundos e animações. Deixe seu link com a cara da sua marca."
    },
    {
        icon: <BarChart3 className="w-6 h-6 text-blue-400" />,
        title: "Analytics Avançado",
        description: "Saiba exatamente quantos cliques você teve, de onde vieram e o que converteu mais."
    },
    {
        icon: <Share2 className="w-6 h-6 text-green-400" />,
        title: "Links Ilimitados",
        description: "Adicione quantos links quiser: WhatsApp, Instagram, vídeos, música e muito mais."
    },
    {
        icon: <Zap className="w-6 h-6 text-yellow-400" />,
        title: "Carregamento Rápido",
        description: "Otimizado para abrir instantaneamente em qualquer dispositivo, sem travar."
    },
    {
        icon: <ShieldCheck className="w-6 h-6 text-red-400" />,
        title: "Segurança Garantida",
        description: "Seus dados e de seus visitantes protegidos com criptografia de ponta a ponta."
    },
    {
        icon: <Globe className="w-6 h-6 text-cyan-400" />,
        title: "Domínio Próprio",
        description: "Use seu próprio domínio (ex: seunome.com.br) para passar mais autoridade."
    }
];

export function Features() {
    return (
        <section id="features" className="py-24 px-6 relative">
            <div className="max-w-7xl mx-auto">
                <div className="text-center mb-16">
                    <h2 className="text-3xl md:text-5xl font-bold mb-6">
                        Tudo o que você precisa em um só lugar
                    </h2>
                    <p className="text-zinc-400 max-w-2xl mx-auto text-lg">
                        Ferramentas poderosas para criadores de conteúdo, empresas e influenciadores digitais.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {features.map((feature, index) => (
                        <motion.div
                            key={index}
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.1 }}
                            viewport={{ once: true }}
                            className="p-8 rounded-3xl bg-zinc-900/50 border border-zinc-800 hover:border-zinc-700 hover:bg-zinc-900 transition-all group"
                        >
                            <div className="bg-zinc-800 w-12 h-12 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                                {feature.icon}
                            </div>
                            <h3 className="text-xl font-bold mb-3">{feature.title}</h3>
                            <p className="text-zinc-400 leading-relaxed">
                                {feature.description}
                            </p>
                        </motion.div>
                    ))}
                </div>
            </div>
        </section>
    );
}
