'use client'

import { motion } from 'framer-motion'
import { usePreview } from '../../app/dashboard/PreviewContext'
import { ProfileView } from '../profile/ProfileView'

import { X } from 'lucide-react'
import { AnimatePresence } from 'framer-motion'

export function MobilePreview() {
    const { data, showMobilePreview, setShowMobilePreview } = usePreview()

    return (
        <>
            {/* Desktop Side Preview */}
            <aside className="w-[400px] h-screen sticky top-0 border-l border-white/10 bg-black/50 backdrop-blur-xl hidden xl:flex items-center justify-center p-8">
                <div className="relative w-full max-w-[300px] aspect-[9/19] bg-black rounded-[3rem] border-4 border-zinc-800 shadow-2xl overflow-hidden">
                    {/* Notch */}
                    <div className="absolute top-0 left-1/2 -translate-x-1/2 h-6 w-32 bg-zinc-800 rounded-b-2xl z-20"></div>

                    {/* Screen Content */}
                    <div className="w-full h-full bg-zinc-900 overflow-y-auto scrollbar-hide">
                        <ProfileView
                            username={data.username}
                            display_name={data.display_name}
                            bio={data.bio}
                            avatar_url={data.avatar_url}
                            links={data.links}
                            themeSettings={data.themeSettings}
                            social_links={data.social_links}
                        />
                    </div>

                    {/* Reflection */}
                    <div className="absolute top-0 right-0 w-1/2 h-full bg-gradient-to-l from-white/5 to-transparent pointer-events-none"></div>
                </div>
            </aside>

            {/* Mobile Full Screen Preview Modal */}
            <AnimatePresence>
                {showMobilePreview && (
                    <motion.div
                        initial={{ opacity: 0, y: '100%' }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: '100%' }}
                        transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                        className="fixed inset-0 z-[60] bg-black flex flex-col xl:hidden"
                    >
                        {/* Header */}
                        <div className="flex items-center justify-between p-4 border-b border-white/10 bg-black/80 backdrop-blur-xl">
                            <span className="font-bold text-white">Preview ao Vivo</span>
                            <button
                                onClick={() => setShowMobilePreview(false)}
                                className="p-2 bg-white/10 rounded-full text-white hover:bg-white/20 transition-colors"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        {/* Content */}
                        <div className="flex-1 overflow-y-auto bg-black">
                            <ProfileView
                                username={data.username}
                                display_name={data.display_name}
                                bio={data.bio}
                                avatar_url={data.avatar_url}
                                links={data.links}
                                themeSettings={data.themeSettings}
                                social_links={data.social_links}
                            />
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    )
}
