"use client";

import { motion } from "framer-motion";
import { Instagram, Youtube, Twitter, Globe, Linkedin } from "lucide-react";

export function PreviewMockup() {
    return (
        <section id="demo" className="py-20 px-6 overflow-hidden">
            <div className="max-w-7xl mx-auto flex flex-col lg:flex-row items-center gap-16">

                {/* Text Side */}
                <div className="flex-1 text-center lg:text-left">
                    <h2 className="text-3xl md:text-5xl font-bold mb-6 leading-tight">
                        Veja como fica <br />
                        <span className="text-gradient">Incrível no Celular</span>
                    </h2>
                    <p className="text-zinc-400 text-lg mb-8 max-w-xl">
                        Seus seguidores acessam principalmente pelo celular. Garantimos que sua página
                        seja responsiva, rápida e linda em qualquer tamanho de tela.
                    </p>
                    <div className="flex flex-col gap-4 text-sm text-zinc-500">
                        <div className="p-4 bg-zinc-900/50 rounded-xl border border-zinc-800 flex items-center gap-4">
                            <div className="w-10 h-10 rounded-full bg-green-500/20 flex items-center justify-center text-green-500 font-bold">98</div>
                            <div>
                                <p className="font-bold text-white">Score de Performance</p>
                                <p>Google PageSpeed Insights</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Phone Mockup Side */}
                <div className="flex-1 relative flex justify-center">
                    {/* Glow behind phone */}
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[350px] h-[600px] bg-primary/20 blur-[100px] rounded-full pointer-events-none" />

                    <motion.div
                        initial={{ rotate: 6, y: 50, opacity: 0 }}
                        whileInView={{ rotate: 0, y: 0, opacity: 1 }}
                        transition={{ duration: 0.8, type: "spring" }}
                        className="relative w-[300px] h-[600px] bg-black border-8 border-zinc-800 rounded-[3rem] overflow-hidden shadow-2xl z-10"
                    >
                        {/* Phone Notch */}
                        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-6 bg-zinc-800 rounded-b-xl z-20" />

                        {/* Screen Content */}
                        <div className="w-full h-full bg-zinc-950 overflow-y-auto no-scrollbar pt-12 pb-6 px-4">

                            {/* Profile Header */}
                            <div className="flex flex-col items-center mb-8">
                                <div className="w-24 h-24 rounded-2xl mb-4 overflow-hidden shadow-2xl">
                                    <img src="/logo.png" alt="Profile" className="w-full h-full object-cover" />
                                </div>
                                <h3 className="font-bold text-xl text-white">Julia Marketing</h3>
                                <p className="text-zinc-400 text-sm">@julia.mkt</p>
                                <p className="text-zinc-300 text-center mt-3 text-sm">
                                    Ajudando marcas a crescerem no digital 🚀
                                    <br />Consultoria e Mentoria.
                                </p>
                            </div>

                            {/* Links */}
                            <div className="flex flex-col gap-3">
                                {['Meu Site Oficial', 'Agendar Consultoria', 'Canal do Youtube', 'Ebook Gratuito'].map((item, i) => (
                                    <div key={i} className="w-full p-4 bg-zinc-900 rounded-xl text-center text-white font-medium text-sm hover:scale-[1.02] transition-transform cursor-pointer border border-zinc-800/50">
                                        {item}
                                    </div>
                                ))}
                            </div>

                            {/* Social Icons */}
                            <div className="flex justify-center gap-4 mt-8">
                                <div className="w-10 h-10 rounded-full bg-zinc-900 flex items-center justify-center text-zinc-400 hover:text-white hover:bg-primary transition-colors cursor-pointer">
                                    <Instagram className="w-5 h-5" />
                                </div>
                                <div className="w-10 h-10 rounded-full bg-zinc-900 flex items-center justify-center text-zinc-400 hover:text-white hover:bg-blue-500 transition-colors cursor-pointer">
                                    <Twitter className="w-5 h-5" />
                                </div>
                                <div className="w-10 h-10 rounded-full bg-zinc-900 flex items-center justify-center text-zinc-400 hover:text-white hover:bg-red-500 transition-colors cursor-pointer">
                                    <Youtube className="w-5 h-5" />
                                </div>
                                <div className="w-10 h-10 rounded-full bg-zinc-900 flex items-center justify-center text-zinc-400 hover:text-white hover:bg-blue-700 transition-colors cursor-pointer">
                                    <Linkedin className="w-5 h-5" />
                                </div>
                            </div>

                        </div>
                    </motion.div>
                </div>

            </div >
        </section >
    );
}
