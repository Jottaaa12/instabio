'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { LayoutGrid, Palette, User } from 'lucide-react'
import { useAuth } from '../../lib/auth-context'
import { usePreview } from './PreviewContext'

// Editors
import LinksEditor from '../../components/dashboard/editors/LinksEditor'
import AppearanceEditor from '../../components/dashboard/editors/AppearanceEditor'
import ProfileEditor from '../../components/dashboard/editors/ProfileEditor'

type Tab = 'links' | 'appearance' | 'profile'

export default function DashboardBuilder() {
    const { user, supabase } = useAuth()
    const { updateData } = usePreview()
    const [activeTab, setActiveTab] = useState<Tab>('links')

    // Initial Data Hydration
    useEffect(() => {
        if (user) {
            const hydrateData = async () => {
                const { data } = await supabase
                    .from('profiles')
                    .select('username, bio, avatar_url, theme_settings, seo_title, seo_description')
                    .eq('id', user.id)
                    .single()

                if (data) {
                    updateData({
                        username: data.username,
                        bio: data.bio,
                        avatar_url: data.avatar_url,
                        themeSettings: data.theme_settings as any
                    })
                }
            }
            hydrateData()
        }
    }, [user])

    const tabs = [
        { id: 'links', label: 'Botões', icon: LayoutGrid },
        { id: 'appearance', label: 'Aparência', icon: Palette },
        { id: 'profile', label: 'Perfil', icon: User },
    ]

    return (
        <div className="max-w-4xl mx-auto h-full flex flex-col">
            {/* Top Tabs Navigation */}
            <div className="flex items-center gap-2 p-1 bg-white/5 rounded-2xl mb-8 mx-4 sm:mx-0 overflow-x-auto">
                {tabs.map((tab) => {
                    const isActive = activeTab === tab.id
                    const Icon = tab.icon

                    return (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id as Tab)}
                            className={`flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-xl transition-all font-medium whitespace-nowrap relative
                ${isActive ? 'text-black' : 'text-zinc-400 hover:text-white hover:bg-white/5'}
              `}
                        >
                            {isActive && (
                                <motion.div
                                    layoutId="activeTab"
                                    className="absolute inset-0 bg-white rounded-xl shadow-lg"
                                    transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                                />
                            )}
                            <span className="relative z-10 flex items-center gap-2">
                                <Icon className="w-4 h-4" />
                                {tab.label}
                            </span>
                        </button>
                    )
                })}
            </div>

            {/* Editor Content Area */}
            <div className="flex-1 overflow-y-auto px-4 sm:px-0 pb-20 custom-scrollbar">
                <AnimatePresence mode="wait">
                    <motion.div
                        key={activeTab}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        transition={{ duration: 0.2 }}
                    >
                        {activeTab === 'links' && <LinksEditor />}
                        {activeTab === 'appearance' && <AppearanceEditor />}
                        {activeTab === 'profile' && <ProfileEditor />}
                    </motion.div>
                </AnimatePresence>
            </div>
        </div>
    )
}
