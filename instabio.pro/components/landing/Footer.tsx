import Link from "next/link";

export function Footer() {
    return (
        <footer className="py-12 px-6 border-t border-white/5 bg-black">
            <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-12">

                <div className="col-span-1 md:col-span-2">
                    <Link href="/" className="flex items-center gap-2 mb-4">
                        <img src="/logo.png" alt="InstaBio Pro" className="w-8 h-8 rounded-lg" />
                        <span className="font-bold text-xl">InstaBio<span className="text-primary">Pro</span></span>
                    </Link>
                    <p className="text-zinc-500 max-w-sm">
                        A plataforma completa para você centralizar seus links, capturar leads e vender mais.
                    </p>
                </div>

                <div>
                    <h4 className="font-bold text-white mb-4">Plataforma</h4>
                    <ul className="space-y-2 text-zinc-500 text-sm">
                        <li><Link href="/login" className="hover:text-primary">Login</Link></li>
                        <li><Link href="/signup" className="hover:text-primary">Criar Conta</Link></li>
                        <li><Link href="/pricing" className="hover:text-primary">Preços</Link></li>
                        <li><Link href="/features" className="hover:text-primary">Recursos</Link></li>
                    </ul>
                </div>

                <div>
                    <h4 className="font-bold text-white mb-4">Legal</h4>
                    <ul className="space-y-2 text-zinc-500 text-sm">
                        <li><Link href="/termos" className="hover:text-primary">Termos de Uso</Link></li>
                        <li><Link href="/privacidade" className="hover:text-primary">Privacidade</Link></li>
                        <li><Link href="mailto:contato@instabio.pro" className="hover:text-primary">Contato</Link></li>
                    </ul>
                </div>

            </div>

            <div className="max-w-7xl mx-auto mt-12 pt-8 border-t border-white/5 text-center text-zinc-600 text-sm">
                <p>&copy; {new Date().getFullYear()} InstaBio Pro. Todos os direitos reservados.</p>
            </div>
        </footer>
    );
}
