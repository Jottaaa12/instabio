
import { Navbar } from '../../components/landing/Navbar'
import { Footer } from '../../components/landing/Footer'

export default function TermsPage() {
    return (
        <div className="min-h-screen bg-black text-white">
            <Navbar />

            <main className="max-w-4xl mx-auto px-6 py-24">
                <h1 className="text-4xl font-bold mb-8 text-primary">Termos de Uso</h1>

                <div className="prose prose-invert prose-lg">
                    <p>Última atualização: {new Date().toLocaleDateString()}</p>

                    <h3>1. Aceitação dos Termos</h3>
                    <p>Ao acessar e usar o InstaBio.pro, você concorda em cumprir estes Termos de Uso e todas as leis aplicáveis.</p>

                    <h3>2. Descrição do Serviço</h3>
                    <p>O InstaBio.pro é uma plataforma que permite criar e gerenciar páginas de links personalizadas ("Bio Link").</p>

                    <h3>3. Uso Aceitável</h3>
                    <p>Você concorda em não usar o serviço para:</p>
                    <ul>
                        <li>Publicar conteúdo ilegal, ofensivo ou prejudicial.</li>
                        <li>Violar direitos de propriedade intelectual.</li>
                        <li>Spam ou phishing.</li>
                    </ul>

                    <h3>4. Cancelamento</h3>
                    <p>Podemos suspender ou encerrar sua conta se você violar estes termos.</p>

                    <h3>5. Limitação de Responsabilidade</h3>
                    <p>O serviço é fornecido "como está". Não garantimos que será ininterrupto ou livre de erros.</p>
                </div>
            </main>

            <Footer />
        </div>
    )
}
