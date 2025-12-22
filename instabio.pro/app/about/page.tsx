import { Navbar } from "../../components/landing/Navbar";
import { Footer } from "../../components/landing/Footer";
import { Heart, Users, Target } from "lucide-react";

export const metadata = {
    title: "Sobre Nós | InstaBio Pro",
    description: "Nossa missão é empoderar criadores de conteúdo com as melhores ferramentas digitais.",
};

export default function AboutPage() {
    return (
        <main className="min-h-screen bg-black text-white selection:bg-purple-500/30">
            <Navbar />

            {/* Hero */}
            <section className="pt-32 pb-20 px-6">
                <div className="max-w-4xl mx-auto text-center">
                    <h1 className="text-4xl md:text-6xl font-bold bg-clip-text text-transparent bg-gradient-to-b from-white to-zinc-500 mb-8">
                        Nossa missão é<br />potencializar criadores
                    </h1>
                    <p className="text-xl text-zinc-400 leading-relaxed max-w-2xl mx-auto">
                        Acreditamos que todo criador, marca ou empresa merece uma presença digital impactante e profissional, sem a complexidade de criar um site do zero.
                    </p>
                </div>
            </section>

            {/* Values */}
            <section className="py-20 px-6 bg-zinc-950/50">
                <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-12">
                    <div className="text-center">
                        <div className="bg-purple-500/10 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
                            <Heart className="w-8 h-8 text-purple-400" />
                        </div>
                        <h3 className="text-2xl font-bold mb-4">Feito com Paixão</h3>
                        <p className="text-zinc-400">
                            Cada pixel, cada animação e cada recurso é pensado com carinho para oferecer a melhor experiência possível.
                        </p>
                    </div>
                    <div className="text-center">
                        <div className="bg-blue-500/10 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
                            <Users className="w-8 h-8 text-blue-400" />
                        </div>
                        <h3 className="text-2xl font-bold mb-4">Comunidade Primeiro</h3>
                        <p className="text-zinc-400">
                            Ouvimos nossos usuários constantemente. O InstaBio Pro evolui com base no feedback real da nossa comunidade.
                        </p>
                    </div>
                    <div className="text-center">
                        <div className="bg-green-500/10 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
                            <Target className="w-8 h-8 text-green-400" />
                        </div>
                        <h3 className="text-2xl font-bold mb-4">Foco em Resultado</h3>
                        <p className="text-zinc-400">
                            Design bonito é importante, mas conversão é essencial. Nossas ferramentas são otimizadas para gerar cliques.
                        </p>
                    </div>
                </div>
            </section>

            {/* History/Story */}
            <section className="py-24 px-6">
                <div className="max-w-3xl mx-auto">
                    <h2 className="text-3xl font-bold mb-8">Nossa História</h2>
                    <div className="space-y-6 text-zinc-400 text-lg leading-relaxed">
                        <p>
                            O InstaBio Pro nasceu da necessidade de simplificar. Víamos criadores talentosos lutando com ferramentas complexas ou usando soluções que não faziam jus à qualidade do seu conteúdo.
                        </p>
                        <p>
                            Decidimos criar algo diferente: uma plataforma que unisse a liberdade de design de um construtor de sites profissional com a simplicidade de um agregador de links.
                        </p>
                        <p>
                            Hoje, ajudamos milhares de pessoas a centralizarem sua presença online, capturarem leads e venderem seus produtos, tudo através de um único link poderoso.
                        </p>
                    </div>
                </div>
            </section>

            <Footer />
        </main>
    );
}
