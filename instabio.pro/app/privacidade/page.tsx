
import { Navbar } from '../../components/landing/Navbar'
import { Footer } from '../../components/landing/Footer'

export default function PrivacyPage() {
    return (
        <div className="min-h-screen bg-black text-white">
            <Navbar />

            <main className="max-w-4xl mx-auto px-6 py-24">
                <h1 className="text-4xl font-bold mb-8 text-primary">Política de Privacidade</h1>

                <div className="prose prose-invert prose-lg">
                    <p>Última atualização: {new Date().toLocaleDateString()}</p>

                    <h3>1. Informações que Coletamos</h3>
                    <p>Coletamos informações que você nos fornece diretamente (como nome, email) e dados de uso (analytics).</p>

                    <h3>2. Como Usamos seus Dados</h3>
                    <p>Usamos suas informações para fornecer, manter e melhorar nossos serviços, além de comunicar novidades.</p>

                    <h3>3. Compartilhamento</h3>
                    <p>Não vendemos seus dados pessoais. Compartilhamos apenas com prestadores de serviço necessários para operar a plataforma (ex: hospedagem, banco de dados).</p>

                    <h3>4. Cookies</h3>
                    <p>Utilizamos cookies para melhorar sua experiência e analisar o tráfego.</p>

                    <h3>5. Seus Direitos</h3>
                    <p>Você tem o direito de acessar, corrigir ou excluir seus dados pessoais a qualquer momento através das configurações da sua conta.</p>
                </div>
            </main>

            <Footer />
        </div>
    )
}
