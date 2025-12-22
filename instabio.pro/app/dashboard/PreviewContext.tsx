'use client'

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import { useAuth } from '../../lib/auth-context'
import { ThemeKey } from '../../components/profile/ProfileView'

interface PreviewData {
    username: string
    display_name?: string
    bio: string
    avatar_url?: string
    links: {
        id: string
        title: string
        url: string
        type?: string
        image_url?: string
    }[]
    themeSettings: {
        theme: ThemeKey
        buttonStyle?: 'rounded' | 'rectangle' | 'full' | 'outline' | 'hard-shadow' | 'glass' | 'neumorphism' | 'gradient_border' | 'retro'
        font?: 'modern' | 'elegant' | 'tech' | 'inter' | 'dm_sans' | 'pt_serif' | 'cinzel' | 'fira_code' | 'press_start' | 'oswald' | 'dancing'
        animation?: 'none' | 'pulse' | 'glow' | 'lift'
        customBackground?: string
        favicon?: string
        hideBranding?: boolean
        socialIconStyle?: 'minimal' | 'colorful' | 'boxed'
    }
    plan: 'free' | 'pro'
    is_admin?: boolean
    system_message?: string | null
    social_links?: {
        instagram?: string
        twitter?: string
        linkedin?: string
        github?: string
        whatsapp?: string
        facebook?: string
    }
}

// ...

const defaultData: PreviewData = {
    username: 'seuusuario',
    display_name: '',
    bio: 'Sua biografia aparecerá aqui.',
    avatar_url: '',
    links: [
        { id: '1', title: 'Link de Exemplo 1', url: '#' },
        { id: '2', title: 'Link de Exemplo 2', url: '#' },
        { id: '3', title: 'Link de Exemplo 3', url: '#' }
    ],
    themeSettings: {
        theme: 'dark',
        buttonStyle: 'rounded',
        font: 'modern',
        animation: 'none',
        customBackground: '',
        favicon: ''
    },
    plan: 'free',
    is_admin: false,
    system_message: null,
    social_links: {
        instagram: '',
        twitter: '',
        linkedin: '',
        github: '',
        whatsapp: '',
        facebook: ''
    }
}

interface PreviewContextType {
    data: PreviewData
    updateData: (newData: Partial<PreviewData>) => void
    isLoading: boolean
    setIsLoading: (loading: boolean) => void
    showMobilePreview: boolean
    setShowMobilePreview: (show: boolean) => void
}

const PreviewContext = createContext<PreviewContextType | undefined>(undefined)

export function PreviewProvider({ children }: { children: ReactNode }) {
    const [data, setData] = useState<PreviewData>(defaultData)
    const [isLoading, setIsLoading] = useState(true) // Start loading by default
    const [showMobilePreview, setShowMobilePreview] = useState(false)

    // Auth hooks
    const { user, supabase } = useAuth()

    useEffect(() => {
        if (user) {
            loadGlobalData()
        } else {
            // If no user is present (yet), we might want to wait or keep loading. 
            // But if we are sure we are logged out, we might barely show default.
            setIsLoading(false)
        }
    }, [user])

    const loadGlobalData = async () => {
        try {
            setIsLoading(true)

            // 1. Fetch Profile
            const { data: profile, error: profileError } = await supabase
                .from('profiles')
                .select('*')
                .eq('id', user!.id)
                .single()

            if (profileError) throw profileError

            // 2. Fetch Links
            const { data: links, error: linksError } = await supabase
                .from('links')
                .select('*')
                .eq('user_id', user!.id)
                .order('order', { ascending: true })

            if (linksError) throw linksError

            // 3. Update State
            if (profile) {
                setData(prev => ({
                    ...prev,
                    username: profile.username || prev.username,
                    display_name: profile.display_name || prev.display_name,
                    bio: profile.bio || prev.bio,
                    avatar_url: profile.avatar_url || prev.avatar_url,
                    plan: profile.plan || 'free',
                    is_admin: profile.is_admin || false,
                    system_message: profile.system_message || null,
                    themeSettings: {
                        ...prev.themeSettings,
                        ...(profile.theme_settings as any)
                    },
                    social_links: {
                        ...prev.social_links,
                        ...(profile.social_links as any)
                    },
                    links: links?.map((l: any) => ({
                        id: l.id,
                        title: l.title,
                        url: l.url,
                        type: l.type,
                        image_url: l.image_url
                    })) || []
                }))
            }

        } catch (error) {
            console.error('Error loading global preview data:', error)
        } finally {
            setIsLoading(false)
        }
    }

    const updateData = (newData: Partial<PreviewData>) => {
        setData(prev => ({ ...prev, ...newData }))
    }

    return (
        <PreviewContext.Provider value={{
            data,
            updateData,
            isLoading,
            setIsLoading,
            showMobilePreview,
            setShowMobilePreview
        }}>
            {children}
        </PreviewContext.Provider>
    )
}

export function usePreview() {
    const context = useContext(PreviewContext)
    if (context === undefined) {
        throw new Error('usePreview must be used within a PreviewProvider')
    }
    return context
}
