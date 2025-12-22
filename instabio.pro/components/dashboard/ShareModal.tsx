'use client'

import { useState, useRef } from 'react'
import { QRCodeSVG } from 'qrcode.react'
import { Copy, Download, X, Check, Share2 } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { Button } from '../ui/Button'

interface ShareModalProps {
    isOpen: boolean
    onClose: () => void
    username: string
}

export default function ShareModal({ isOpen, onClose, username }: ShareModalProps) {
    const [copied, setCopied] = useState(false)
    const qrRef = useRef<SVGSVGElement>(null)
    const url = typeof window !== 'undefined' ? `${window.location.protocol}//${window.location.host}/${username}` : `https://instabio.pro/${username}`

    const handleCopy = () => {
        navigator.clipboard.writeText(url)
        setCopied(true)
        setTimeout(() => setCopied(false), 2000)
    }

    const downloadQR = () => {
        const svg = qrRef.current
        if (!svg) return

        const svgData = new XMLSerializer().serializeToString(svg)
        const canvas = document.createElement("canvas")
        const ctx = canvas.getContext("2d")
        const img = new Image()

        img.onload = () => {
            canvas.width = img.width
            canvas.height = img.height
            ctx?.drawImage(img, 0, 0)
            const pngFile = canvas.toDataURL("image/png")
            const downloadLink = document.createElement("a")
            downloadLink.download = `qrcode-${username}.png`
            downloadLink.href = pngFile
            downloadLink.click()
        }
        img.src = "data:image/svg+xml;base64," + btoa(svgData)
    }

    const shareSocial = (platform: 'whatsapp' | 'twitter' | 'linkedin') => {
        let shareUrl = ''
        const text = `Confira meus links em: ${url}`

        switch (platform) {
            case 'whatsapp':
                shareUrl = `https://wa.me/?text=${encodeURIComponent(text)}`
                break
            case 'twitter':
                shareUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}`
                break
            case 'linkedin':
                shareUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`
                break
        }
        window.open(shareUrl, '_blank')
    }

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
                    >
                        <motion.div
                            initial={{ scale: 0.95, opacity: 0, y: 20 }}
                            animate={{ scale: 1, opacity: 1, y: 0 }}
                            exit={{ scale: 0.95, opacity: 0, y: 20 }}
                            onClick={(e) => e.stopPropagation()}
                            className="bg-[#09090b] border border-zinc-800 rounded-2xl w-full max-w-md p-6 relative shadow-2xl"
                        >
                            <button
                                onClick={onClose}
                                className="absolute top-4 right-4 text-zinc-400 hover:text-white transition-colors"
                            >
                                <X className="w-5 h-5" />
                            </button>

                            <div className="text-center mb-8">
                                <h3 className="text-xl font-bold text-white mb-2">Compartilhe seu Perfil</h3>
                                <p className="text-zinc-400 text-sm">Mostre seu link para o mundo.</p>
                            </div>

                            {/* QR Code Section */}
                            <div className="bg-white p-4 rounded-xl w-fit mx-auto mb-6 shadow-lg">
                                <QRCodeSVG
                                    id="qr-code"
                                    ref={qrRef}
                                    value={url}
                                    size={180}
                                    level="H"
                                    includeMargin={true}
                                />
                            </div>

                            <div className="flex justify-center mb-8">
                                <button
                                    onClick={downloadQR}
                                    className="text-sm font-medium text-primary hover:text-primary/80 flex items-center gap-2 transition-colors"
                                >
                                    <Download className="w-4 h-4" />
                                    Baixar QR Code
                                </button>
                            </div>

                            {/* Copy Link */}
                            <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-2 flex items-center gap-2 mb-6">
                                <div className="flex-1 px-2">
                                    <p className="text-xs text-zinc-500 font-medium uppercase mb-0.5">Seu Link</p>
                                    <p className="text-zinc-200 text-sm truncate">{url.replace('https://', '')}</p>
                                </div>
                                <Button
                                    onClick={handleCopy}
                                    variant={copied ? "secondary" : "primary"}
                                    className="!w-auto !py-2 !px-4"
                                >
                                    {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                                </Button>
                            </div>

                            {/* Social Share grid */}
                            <div className="grid grid-cols-3 gap-3">
                                <button onClick={() => shareSocial('whatsapp')} className="flex flex-col items-center gap-2 p-3 rounded-xl bg-[#25D366]/10 text-[#25D366] hover:bg-[#25D366]/20 transition-colors">
                                    <Share2 className="w-5 h-5" />
                                    <span className="text-xs font-bold">WhatsApp</span>
                                </button>
                                <button onClick={() => shareSocial('twitter')} className="flex flex-col items-center gap-2 p-3 rounded-xl bg-[#1DA1F2]/10 text-[#1DA1F2] hover:bg-[#1DA1F2]/20 transition-colors">
                                    <Share2 className="w-5 h-5" />
                                    <span className="text-xs font-bold">Twitter</span>
                                </button>
                                <button onClick={() => shareSocial('linkedin')} className="flex flex-col items-center gap-2 p-3 rounded-xl bg-[#0A66C2]/10 text-[#0A66C2] hover:bg-[#0A66C2]/20 transition-colors">
                                    <Share2 className="w-5 h-5" />
                                    <span className="text-xs font-bold">LinkedIn</span>
                                </button>
                            </div>

                        </motion.div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    )
}
