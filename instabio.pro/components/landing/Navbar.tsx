"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { Menu, X } from "lucide-react";
import { useState } from "react";

export function Navbar() {
    const [isOpen, setIsOpen] = useState(false);
    const pathname = usePathname();

    const navLinks = [
        { name: "Recursos", href: "/features" },
        { name: "Preços", href: "/pricing" },
        { name: "Sobre", href: "/about" },
    ];

    return (
        <motion.nav
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="fixed top-0 left-0 right-0 z-50 px-6 py-4"
        >
            <div className="max-w-7xl mx-auto glass rounded-2xl px-6 py-3 flex items-center justify-between">
                <Link href="/" className="flex items-center gap-2 group">
                    <img src="/logo.png" alt="InstaBio Pro" className="w-10 h-10 rounded-lg shadow-lg shadow-purple-500/20" />
                    <span className="font-bold text-xl tracking-tight">InstaBio<span className="text-primary">Pro</span></span>
                </Link>

                {/* Desktop Nav */}
                <div className="hidden md:flex items-center gap-8">
                    {navLinks.map((link) => (
                        <Link
                            key={link.name}
                            href={link.href}
                            className="text-sm font-medium text-zinc-400 hover:text-white transition-colors"
                        >
                            {link.name}
                        </Link>
                    ))}
                </div>

                <div className="hidden md:flex items-center gap-4">
                    <Link
                        href="/login"
                        className="text-sm font-medium text-white hover:text-primary transition-colors"
                    >
                        Entrar
                    </Link>
                    <Link
                        href="/signup"
                        className="bg-white text-black px-5 py-2 rounded-full text-sm font-semibold hover:bg-zinc-200 transition-colors"
                    >
                        Criar Grátis
                    </Link>
                </div>

                {/* Mobile Toggle */}
                <button className="md:hidden text-white" onClick={() => setIsOpen(!isOpen)}>
                    {isOpen ? <X /> : <Menu />}
                </button>
            </div>

            {/* Mobile Menu */}
            {isOpen && (
                <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="absolute top-20 left-6 right-6 glass rounded-2xl p-6 md:hidden flex flex-col gap-4"
                >
                    {navLinks.map((link) => (
                        <Link
                            key={link.name}
                            href={link.href}
                            className="text-lg font-medium text-zinc-300"
                            onClick={() => setIsOpen(false)}
                        >
                            {link.name}
                        </Link>
                    ))}
                    <div className="h-px bg-white/10 my-2" />
                    <Link
                        href="/login"
                        className="text-center py-2 text-zinc-300"
                        onClick={() => setIsOpen(false)}
                    >
                        Entrar
                    </Link>
                    <Link
                        href="/signup"
                        className="bg-white text-black text-center py-3 rounded-xl font-bold"
                        onClick={() => setIsOpen(false)}
                    >
                        Começar Agora
                    </Link>
                </motion.div>
            )}
        </motion.nav>
    );
}
