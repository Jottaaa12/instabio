import { Navbar } from "../../components/landing/Navbar";
import { Footer } from "../../components/landing/Footer";
import { Palette, BarChart3, Layout, Globe, Smartphone, Shield, Zap } from "lucide-react";
import Link from "next/link";

export const metadata = {
    title: "Recursos | InstaBio Pro",
    description: "Conheça todas as ferramentas que vão transformar seu link na bio em uma máquina de conversão.",
};

const featuresList = [
    {
        icon: <Palette className="w-8 h-8 text-purple-400" />,
        title: "Temas Premium",
        description: "Dezenas de temas criados por designers, prontos para usar. Do minimalista ao 'Cyberpunk', temos o visual perfeito para sua marca."
    },
    {
        icon: <BarChart3 className="w-8 h-8 text-blue-400" />,
        title: "Analytics em Tempo Real",
        description: "Acompanhe visualizações, cliques e CTR. Entenda de onde vem seu público e qual conteúdo gera mais resultado."
    },
    {
        icon: <Layout className="w-8 h-8 text-green-400" />,
        title: "Editor Arrasta e Solta",
        description: "Organize seus links facilmente. Adicione vídeos, músicas e textos com apenas alguns cliques. Sem necessidade de código."
    },
    {
        icon: <Globe className="w-8 h-8 text-cyan-400" />,
        title: "SEO Otimizado",
        description: "Seu perfil é otimizado para o Google. Defina meta tags, títulos e descrições para aparecer nas buscas."
    },
    {
        icon: <Smartphone className="w-8 h-8 text-pink-400" />,
        title: "Responsivo de Verdade",
        description: "Seu link na bio carrega instantaneamente e fica perfeito em qualquer tamanho de tela, do celular ao desktop."
    },
    {
        icon: <Shield className="w-8 h-8 text-yellow-400" />,
        title: "Segurança e Privacidade",
        description: "Dados criptografados e conformidade com as normas de privacidade. Seu público navega com segurança."
    }
];

export default function FeaturesPage() {
    return (
        <main className="min-h-screen bg-black text-white selection:bg-purple-500/30">
            <Navbar />

            {/* Hero Section */}
            <section className="pt-32 pb-20 px-6 relative overflow-hidden">
                <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-purple-500/50 to-transparent" />
                <div className="absolute -left-[20%] top-[20%] w-[500px] h-[500px] bg-purple-500/10 rounded-full blur-[100px] pointer-events-none" />

                <div className="max-w-4xl mx-auto text-center relative z-10">
                    <h1 className="text-4xl md:text-6xl font-bold bg-clip-text text-transparent bg-gradient-to-b from-white to-zinc-500 mb-6">
                        Poder ilimitado para<br />sua presença digital
                    </h1>
                    <p className="text-xl text-zinc-400 mb-10 max-w-2xl mx-auto">
                        Todas as ferramentas que você precisa para crescer, engajar e vender mais através do seu link na bio.
                    </p>
                    <div className="flex gap-4 justify-center">
                        <Link
                            href="/signup"
                            className="bg-white text-black px-8 py-3 rounded-full font-bold hover:bg-zinc-200 transition-colors flex items-center gap-2"
                        >
                            <Zap className="w-4 h-4" />
                            Começar Agora
                        </Link>
                    </div>
                </div>
            </section>

            {/* Feature Grid */}
            <section className="py-20 px-6 bg-zinc-950/50">
                <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {featuresList.map((feature, index) => (
                        <div key={index} className="p-8 rounded-3xl bg-zinc-900/30 border border-white/5 hover:border-purple-500/30 transition-all hover:bg-zinc-900/50 group">
                            <div className="bg-zinc-800/50 w-16 h-16 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
                                {feature.icon}
                            </div>
                            <h3 className="text-xl font-bold mb-4">{feature.title}</h3>
                            <p className="text-zinc-400 leading-relaxed">
                                {feature.description}
                            </p>
                        </div>
                    ))}
                </div>
            </section>

            {/* Call to Action */}
            <section className="py-32 px-6 relative overflow-hidden">
                <div className="max-w-4xl mx-auto text-center relative z-10">
                    <h2 className="text-3xl md:text-5xl font-bold mb-8">Pronto para elevar seu nível?</h2>
                    <p className="text-zinc-400 mb-10 text-lg">
                        Junte-se a milhares de criadores que já usam o InstaBio Pro.
                    </p>
                    <Link
                        href="/signup"
                        className="inline-block bg-gradient-to-r from-purple-600 to-pink-600 text-white px-10 py-4 rounded-full font-bold text-lg hover:shadow-lg hover:shadow-purple-500/25 transition-all transform hover:scale-105"
                    >
                        Criar meu InstaBio Grátis
                    </Link>
                </div>
            </section>

            <Footer />
        </main>
    );
}
