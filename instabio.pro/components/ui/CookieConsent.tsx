'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Cookie } from 'lucide-react'
import { Button } from './Button'

export default function CookieConsent() {
    const [show, setShow] = useState(false)

    useEffect(() => {
        const consent = localStorage.getItem('cookie_consent')
        if (!consent) {
            // Small delay to not overwhelm immediate page load
            const timer = setTimeout(() => setShow(true), 1500)
            return () => clearTimeout(timer)
        }
    }, [])

    const handleAccept = () => {
        localStorage.setItem('cookie_consent', 'true')
        setShow(false)
    }

    return (
        <AnimatePresence>
            {show && (
                <motion.div
                    initial={{ y: 100, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: 100, opacity: 0 }}
                    className="fixed bottom-4 left-4 right-4 md:left-auto md:right-4 z-50 md:max-w-md"
                >
                    <div className="bg-zinc-900/90 backdrop-blur-xl border border-white/10 p-5 rounded-2xl shadow-2xl flex flex-col md:flex-row items-start md:items-center gap-4">
                        <div className="bg-primary/20 p-2 rounded-xl text-primary">
                            <Cookie className="w-6 h-6" />
                        </div>
                        <div className="flex-1">
                            <h4 className="text-white font-bold text-sm mb-1">Usamos cookies 🍪</h4>
                            <p className="text-zinc-400 text-xs leading-relaxed">
                                Para melhorar sua experiência e analisar o tráfego. Ao continuar, você concorda com nossa{' '}
                                <a href="/privacidade" className="text-primary hover:underline">Política de Privacidade</a>.
                            </p>
                        </div>
                        <Button
                            onClick={handleAccept}
                            className="w-full md:w-auto whitespace-nowrap px-4 py-2 text-sm"
                        >
                            Entendi e Aceito
                        </Button>
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
    )
}
