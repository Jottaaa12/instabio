import { Navbar } from "../../components/landing/Navbar";
import { Footer } from "../../components/landing/Footer";
import { Pricing } from "../../components/landing/Pricing";
import { Check, X, HelpCircle } from "lucide-react";

export const metadata = {
    title: "Preços e Planos | InstaBio Pro",
    description: "Escolha o plano ideal para suas necessidades. Comece gratuitamente ou desbloqueie todo o potêncial com o plano Pro.",
};

const comparisonData = [
    { feature: "Links Ilimitados", free: true, pro: true },
    { feature: "Temas Básicos", free: true, pro: true },
    { feature: "Temas Premium", free: false, pro: true },
    { feature: "Remover Branding", free: false, pro: true },
    { feature: "Google Fonts", free: false, pro: true },
    { feature: "Animações", free: false, pro: true },
    { feature: "Fundo Personalizado", free: false, pro: true },
    { feature: "Prioridade no Suporte", free: false, pro: true },
    { feature: "Analytics Avançado", free: false, pro: true },
    { feature: "SEO Personalizado", free: false, pro: true },
];

const faqs = [
    {
        question: "Posso cancelar a qualquer momento?",
        answer: "Sim! Não temos fidelidade. Você pode cancelar sua assinatura Pro a qualquer momento através do painel de controle e continuará com acesso até o fim do ciclo de cobrança.",
    },
    {
        question: "O que acontece com meus links se eu voltar para o Grátis?",
        answer: "Seus links continuarão funcionando normalmente. No entanto, funcionalidades Pro como temas premium e fontes personalizadas serão revertidas para as configurações padrão do plano Gratuito, e a marca d'água do InstaBio voltará a aparecer.",
    },
    {
        question: "Preciso de cartão de crédito para o plano Grátis?",
        answer: "Não. O plano gratuito é realmente grátis e não requer nenhum dado de pagamento.",
    },
    {
        question: "Como funciona o pagamento?",
        answer: "Aceitamos cartões de crédito e Pix. O pagamento é processado de forma segura através do nosso parceiro de pagamentos.",
    },
];

export default function PricingPage() {
    return (
        <main className="min-h-screen bg-black text-white selection:bg-purple-500/30">
            <Navbar />

            <div className="pt-20">
                <Pricing />
            </div>

            {/* Comparison Table */}
            <section className="py-20 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto">
                <h2 className="text-3xl font-bold text-center mb-12">Comparativo Detalhado</h2>
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="border-b border-white/10">
                                <th className="py-4 px-6 text-lg font-medium text-zinc-400">Recurso</th>
                                <th className="py-4 px-6 text-xl font-bold text-center w-1/4">Gratuito</th>
                                <th className="py-4 px-6 text-xl font-bold text-center text-purple-400 w-1/4">Pro</th>
                            </tr>
                        </thead>
                        <tbody>
                            {comparisonData.map((item, index) => (
                                <tr key={index} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                                    <td className="py-4 px-6 text-zinc-300 font-medium">{item.feature}</td>
                                    <td className="py-4 px-6 text-center">
                                        {item.free ? <Check className="w-5 h-5 text-green-500 mx-auto" /> : <X className="w-5 h-5 text-zinc-700 mx-auto" />}
                                    </td>
                                    <td className="py-4 px-6 text-center">
                                        {item.pro ? <Check className="w-5 h-5 text-purple-500 mx-auto" /> : <X className="w-5 h-5 text-zinc-700 mx-auto" />}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </section>

            {/* FAQ */}
            <section className="py-20 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto">
                <h2 className="text-3xl font-bold text-center mb-16">Perguntas Frequentes</h2>
                <div className="grid gap-8 md:grid-cols-2">
                    {faqs.map((faq, index) => (
                        <div key={index} className="bg-zinc-900/50 border border-white/5 rounded-2xl p-6 hover:border-white/10 transition-colors">
                            <h3 className="font-bold text-lg mb-3 flex items-start gap-2">
                                <HelpCircle className="w-5 h-5 text-purple-500 shrink-0 mt-1" />
                                {faq.question}
                            </h3>
                            <p className="text-zinc-400 leading-relaxed text-sm pl-7">
                                {faq.answer}
                            </p>
                        </div>
                    ))}
                </div>
            </section>

            <Footer />
        </main>
    );
}
