'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Menu, X, Sparkles, Eye, AtSign } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { usePreview } from '../../app/dashboard/PreviewContext'

export function MobileHeader() {
    const [isOpen, setIsOpen] = useState(false)
    const { setShowMobilePreview } = usePreview()

    return (
        <>
            <div className="lg:hidden flex items-center justify-between p-4 bg-black/50 backdrop-blur-xl border-b border-white/10 sticky top-0 z-50">
                <Link href="/dashboard" className="flex items-center gap-2">
                    <div className="bg-primary/20 p-2 rounded-lg">
                        <Sparkles className="w-5 h-5 text-primary" />
                    </div>
                    <span className="font-bold text-lg tracking-tight text-white">InstaBio<span className="text-primary">Pro</span></span>
                </Link>

                <div className="flex items-center gap-2">
                    {/* Preview Button Mobile */}
                    <button
                        onClick={() => setShowMobilePreview(true)}
                        className="p-2 text-zinc-400 hover:text-white transition-colors"
                        title="Ver Preview"
                    >
                        <Eye className="w-5 h-5" />
                    </button>

                    <button
                        onClick={() => setIsOpen(true)}
                        className="p-2 text-zinc-400 hover:text-white transition-colors"
                    >
                        <Menu className="w-6 h-6" />
                    </button>
                </div>
            </div>

            {/* Mobile Menu Drawer */}
            <AnimatePresence>
                {isOpen && (
                    <>
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setIsOpen(false)}
                            className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 lg:hidden"
                        />
                        <motion.div
                            initial={{ x: '-100%' }}
                            animate={{ x: 0 }}
                            exit={{ x: '-100%' }}
                            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                            className="fixed left-0 top-0 bottom-0 w-[280px] bg-black border-r border-white/10 z-50 lg:hidden overflow-y-auto"
                        >
                            <div className="flex justify-end p-4">
                                <button
                                    onClick={() => setIsOpen(false)}
                                    className="p-2 text-zinc-400 hover:text-white"
                                >
                                    <X className="w-5 h-5" />
                                </button>
                            </div>

                            {/* Re-use Sidebar content or structure roughly */}
                            {/* Since Sidebar is a component, we can't easily 'embed' it without it handling its own hidden state. 
                                Ideally Sidebar should accept a prop to be 'always visible' or we just copy the nav links here for simplicity 
                                OR we refactor Sidebar to be a responsive component. 
                                
                                Refactoring Sidebar is cleaner. I will skip duplicating code here and instead 
                                refactor Sidebar to handle mobile state or just render a simplified list here?
                                
                                actually, Sidebar.tsx has 'hidden lg:flex'. 
                                If I render <Sidebar /> inside here, it will be hidden.
                                
                                I should modify Sidebar.tsx to accept a className prop or remove the 'hidden lg:flex' from the root 
                                and handle visibility in the parent or pass a prop 'mobile'.
                                
                                Let's just hardcode the nav here for now to ensure it works beautifully and quickly, 
                                and then I can refactor Sidebar later if needed. The Sidebar is small.
                            */}
                            <div className="px-4 pb-4">
                                {/* Navigation Content duplicated for now for speed/safety */}
                                <nav className="space-y-2">
                                    <Link href="/dashboard" onClick={() => setIsOpen(false)} className="flex items-center gap-3 px-4 py-3 rounded-xl text-zinc-400 hover:text-white hover:bg-white/5">
                                        <span>Editor</span>
                                    </Link>

                                    <Link href="/dashboard/social" onClick={() => setIsOpen(false)} className="flex items-center gap-3 px-4 py-3 rounded-xl text-zinc-400 hover:text-white hover:bg-white/5">
                                        <AtSign className="w-5 h-5" />
                                        <span>Redes Sociais</span>
                                    </Link>

                                    <Link href="/dashboard/analytics" onClick={() => setIsOpen(false)} className="flex items-center gap-3 px-4 py-3 rounded-xl text-zinc-400 hover:text-white hover:bg-white/5">
                                        <span>Analytics</span>
                                    </Link>

                                    <Link href="/dashboard/social" onClick={() => setIsOpen(false)} className="flex items-center gap-3 px-4 py-3 rounded-xl text-zinc-400 hover:text-white hover:bg-white/5">
                                        <AtSign className="w-5 h-5" />
                                        <span>Redes Sociais</span>
                                    </Link>

                                    <div className="pt-2 mt-2 border-t border-white/5 px-4 text-xs font-semibold text-zinc-500 uppercase tracking-wider">
                                        Configuração
                                    </div>

                                    <Link href="/dashboard/seo" onClick={() => setIsOpen(false)} className="flex items-center gap-3 px-4 py-3 rounded-xl text-zinc-400 hover:text-white hover:bg-white/5">
                                        <span>SEO</span>
                                    </Link>
                                    <Link href="/dashboard/settings" onClick={() => setIsOpen(false)} className="flex items-center gap-3 px-4 py-3 rounded-xl text-zinc-400 hover:text-white hover:bg-white/5">
                                        <span>Configurações</span>
                                    </Link>

                                    <button className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-zinc-400 hover:text-red-400 hover:bg-red-500/10 text-left mt-4">
                                        <span>Sair</span>
                                    </button>
                                </nav>
                            </div>
                        </motion.div>
                    </>
                )}
            </AnimatePresence>
        </>
    )
}
