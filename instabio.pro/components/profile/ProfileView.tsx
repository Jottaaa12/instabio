'use client'

import React, { useEffect } from 'react'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { Github, Twitter, Linkedin, Instagram, Facebook, ExternalLink } from 'lucide-react'
import { supabase } from '../../lib/supabaseClient'

// Theme definitions
export const THEMES = {
    dark: {
        name: 'Dark Premium',
        bg: 'bg-black',
        text: 'text-white',
        card: 'bg-white/5 border-white/10',
        button: 'bg-white text-black hover:bg-gray-200',
        buttonText: 'text-black',
    },
    light: {
        name: 'Minimal Light',
        bg: 'bg-gray-50',
        text: 'text-gray-900',
        card: 'bg-white border-gray-200 shadow-sm',
        button: 'bg-black text-white hover:bg-gray-800',
        buttonText: 'text-white',
    },
    blue: {
        name: 'Ocean Blue',
        bg: 'bg-gradient-to-br from-blue-900 to-slate-900',
        text: 'text-white',
        card: 'bg-white/10 border-white/20',
        button: 'bg-blue-500 text-white hover:bg-blue-400',
        buttonText: 'text-white',
    },
    sunset: {
        name: 'Sunset Flow',
        bg: 'bg-gradient-to-br from-orange-500 via-purple-600 to-blue-900 animate-gradient',
        text: 'text-white',
        card: 'bg-white/10 border-white/20 backdrop-blur-sm',
        button: 'bg-white/20 text-white hover:bg-white/30 backdrop-blur-sm border border-white/40',
        buttonText: 'text-white',
    },
    aurora: {
        name: 'Aurora Borealis',
        bg: 'bg-black bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-green-900 via-slate-900 to-black',
        text: 'text-white',
        card: 'bg-slate-900/50 border-emerald-500/20',
        button: 'bg-emerald-500/20 text-emerald-100 hover:bg-emerald-500/30 border border-emerald-500/40',
        buttonText: 'text-emerald-100',
    },
    cyber: {
        name: 'Cyber Grid',
        bg: 'bg-zinc-950 bg-grid-pattern animate-grid',
        text: 'text-cyan-400',
        card: 'bg-black/80 border-cyan-500/50',
        button: 'bg-cyan-500/10 text-cyan-400 hover:bg-cyan-500/20 border border-cyan-500/50',
        buttonText: 'text-cyan-400',
    },
    // NEW THEMES
    nature: {
        name: 'Nature Fresh',
        bg: 'bg-gradient-to-b from-[#3d5a45] to-[#1a2c20]',
        text: 'text-[#e8f3e8]',
        card: 'bg-[#e8f3e8]/10 border-[#e8f3e8]/20 backdrop-blur-md',
        button: 'bg-[#e8f3e8] text-[#1a2c20] hover:bg-white',
        buttonText: 'text-[#1a2c20]',
    },
    luxury: {
        name: 'Gold Luxury',
        bg: 'bg-black',
        text: 'text-[#d4af37]',
        card: 'bg-zinc-900/80 border-[#d4af37]/30',
        button: 'bg-gradient-to-r from-[#d4af37] to-[#f2d06b] text-black font-bold hover:brightness-110',
        buttonText: 'text-black',
    },
    candy: {
        name: 'Cotton Candy',
        bg: 'bg-gradient-to-br from-pink-100 via-purple-100 to-blue-100',
        text: 'text-purple-900',
        card: 'bg-white/60 border-white/80 shadow-sm backdrop-blur-xl',
        button: 'bg-white text-purple-600 hover:bg-purple-50 shadow-md',
        buttonText: 'text-purple-600',
    },
    vaporwave: {
        name: 'Vaporwave 80s',
        bg: 'bg-gradient-to-b from-[#ff71ce] to-[#01cdfe]',
        text: 'text-white drop-shadow-md',
        card: 'bg-black/20 border-white/20 backdrop-blur-md',
        button: 'bg-gradient-to-r from-[#b967ff] to-[#fffb96] text-black font-bold border-2 border-white',
        buttonText: 'text-black',
    },
    monochrome: {
        name: 'Ultra Mono',
        bg: 'bg-white',
        text: 'text-black',
        card: 'bg-transparent border-2 border-black rounded-none',
        button: 'bg-black text-white hover:bg-white hover:text-black border-2 border-black rounded-none transition-colors',
        buttonText: 'text-white hover:text-black',
    },
    print: {
        name: 'Newspaper',
        bg: 'bg-[#f4f1ea]',
        text: 'text-zinc-900',
        card: 'bg-transparent border-b-2 border-zinc-900 rounded-none pb-4',
        button: 'bg-transparent border-2 border-zinc-900 text-zinc-900 hover:bg-zinc-900 hover:text-[#f4f1ea] rounded-none uppercase tracking-widest',
        buttonText: 'text-zinc-900 hover:text-[#f4f1ea]',
    },
} as const

export const FONTS = {
    modern: { label: 'Moderna (Outfit)', class: 'font-sans' },
    elegant: { label: 'Elegante (Playfair)', class: 'font-serif' },
    tech: { label: 'Tech (Space Mono)', class: 'font-mono' },
    inter: { label: 'Inter', class: 'font-inter' },
    dm_sans: { label: 'DM Sans', class: 'font-dm-sans' },
    pt_serif: { label: 'PT Serif', class: 'font-pt-serif' },
    cinzel: { label: 'Cinzel', class: 'font-cinzel' },
    fira_code: { label: 'Code', class: 'font-fira-code' },
    press_start: { label: 'Retro 8-bit', class: 'font-press-start' },
    oswald: { label: 'Oswald', class: 'font-oswald' },
    dancing: { label: 'Handwritten', class: 'font-dancing' },
} as const

export const BUTTON_STYLES = {
    rounded: { label: 'Arredondado' },
    rectangle: { label: 'Retangular' },
    full: { label: 'Círculo' },
    outline: { label: 'Contorno' },
    'hard-shadow': { label: 'Neo-Brutalism' },
    glass: { label: 'Glassmorphism' },
    neumorphism: { label: 'Neumorphism' },
    gradient_border: { label: 'Borda Gradiente' },
    retro: { label: 'Retro 90s' },
} as const

export const ANIMATIONS = {
    none: { label: 'Nenhuma' },
    pulse: { label: 'Pulsar' },
    glow: { label: 'Brilho' },
    lift: { label: 'Levitar' },
    wobble: { label: 'Balançar' },
    shake: { label: 'Tremer' },
    slide_in: { label: 'Deslizar' },
    scale_up: { label: 'Escalar' },
} as const

export type ThemeKey = keyof typeof THEMES

interface ProfileViewProps {
    userId?: string
    username: string
    display_name?: string
    bio?: string
    avatar_url?: string
    links: {
        id: string
        title: string
        url: string
        type?: string
        image_url?: string
    }[]
    themeSettings?: {
        theme?: ThemeKey
        buttonStyle?: keyof typeof BUTTON_STYLES
        font?: keyof typeof FONTS
        animation?: keyof typeof ANIMATIONS
        customBackground?: string
        hideBranding?: boolean
        socialIconStyle?: 'minimal' | 'colorful' | 'boxed'
    }
    isPro?: boolean // Optional prop to override check logic if we want to force-preview, but usually we trust the data.
    // However, for the public view, we don't have the user session easily. 
    // We will assume the data saved in the DB is valid (enforced by editor).
    // The only thing questionable is if a user downgrades. 
    // For now, let's treat the saved settings as truth, except for specific features like Branding which we might double check if we had real subscription data here.
    // For this MVP, we will trust the passed 'hideBranding' setting from the DB.
    social_links?: {
        instagram?: string
        twitter?: string
        linkedin?: string
        github?: string
        whatsapp?: string
        facebook?: string
        position?: 'top' | 'bottom'
    }
}

export function ProfileView({ userId, username, display_name, bio, avatar_url, links, themeSettings, social_links }: ProfileViewProps) {
    const currentTheme = THEMES[themeSettings?.theme || 'dark'] || THEMES.dark

    // Analytics Tracking
    useEffect(() => {
        if (!userId) return

        const trackView = async () => {
            await supabase.from('analytics').insert({
                user_id: userId,
                event_type: 'page_view'
            })
        }
        trackView()
    }, [userId])

    // Font Handling
    const fontClass = FONTS[themeSettings?.font || 'modern']?.class || 'font-sans'

    // Button Style Handling
    const getButtonStyle = () => {
        const style = themeSettings?.buttonStyle || 'rounded'
        const base = 'block w-full p-4 transition-all font-medium text-center relative group'

        switch (style) {
            case 'rectangle': return `${base} rounded-md ${currentTheme.button}`
            case 'full': return `${base} rounded-full ${currentTheme.button}`
            case 'outline': return `${base} rounded-xl border-2 ${currentTheme.text} hover:bg-white/10`
            case 'hard-shadow': return `${base} rounded-xl border-2 border-black bg-white text-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]`
            case 'glass': return `${base} rounded-xl bg-white/10 backdrop-blur-md border border-white/20 text-white hover:bg-white/20 shadow-lg`
            case 'neumorphism': return `${base} rounded-2xl bg-[#e0e5ec] text-[#4d5b98] shadow-[5px_5px_10px_#b8b9be,-5px_-5px_10px_#ffffff] hover:shadow-[inset_5px_5px_10px_#b8b9be,inset_-5px_-5px_10px_#ffffff]`
            case 'gradient_border': return `${base} rounded-xl bg-black text-white border-2 border-transparent bg-clip-padding relative before:absolute before:inset-0 before:z-[-1] before:m-[-2px] before:rounded-xl before:bg-gradient-to-r before:from-purple-500 before:to-pink-500 hover:brightness-110`
            case 'retro': return `${base} rounded-none border-2 border-white bg-blue-700 text-white shadow-[4px_4px_0px_0px_#ffffff] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_0px_#ffffff]`
            default: return `${base} rounded-xl ${currentTheme.button}`
        }
    }

    // Animation Variants
    const itemVariants = {
        // Base states
        hidden: { y: 20, opacity: 0 },
        visible: (i: number) => ({
            y: 0,
            opacity: 1,
            transition: { delay: 0.3 + (i * 0.1) }
        }),

        // Entrances
        slide_in_hidden: { x: -50, opacity: 0 },
        slide_in_visible: (i: number) => ({
            x: 0,
            opacity: 1,
            transition: { delay: 0.2 + (i * 0.1) }
        }),

        scale_up_hidden: { scale: 0.8, opacity: 0 },
        scale_up_visible: (i: number) => ({
            scale: 1,
            opacity: 1,
            transition: { delay: 0.2 + (i * 0.1) }
        }),

        // Continuous Loops (includes entrance properties)
        pulse: (i: number) => ({
            y: 0,
            opacity: 1,
            scale: [1, 1.02, 1],
            transition: {
                opacity: { delay: 0.3 + (i * 0.1), duration: 0.3 },
                scale: { repeat: Infinity, duration: 2, delay: 0.3 + (i * 0.1) }
            }
        }),
        glow: (i: number) => ({
            y: 0,
            opacity: 1,
            boxShadow: ["0 0 0px rgba(255,255,255,0)", "0 0 20px rgba(255,255,255,0.5)", "0 0 0px rgba(255,255,255,0)"],
            transition: {
                opacity: { delay: 0.3 + (i * 0.1), duration: 0.3 },
                boxShadow: { repeat: Infinity, duration: 2, delay: 0.3 + (i * 0.1) }
            }
        }),
        wobble: (i: number) => ({
            y: 0,
            opacity: 1,
            rotate: [0, -2, 2, -2, 2, 0],
            transition: {
                opacity: { delay: 0.3 + (i * 0.1), duration: 0.3 },
                rotate: { repeat: Infinity, duration: 1.5, repeatDelay: 1, delay: 0.3 + (i * 0.1) }
            }
        }),
        shake: (i: number) => ({
            y: 0,
            opacity: 1,
            x: [0, -5, 5, -5, 5, 0],
            transition: {
                opacity: { delay: 0.3 + (i * 0.1), duration: 0.3 },
                x: { repeat: Infinity, duration: 0.5, repeatDelay: 2, delay: 0.3 + (i * 0.1) }
            }
        }),
        lift: (i: number) => ({
            y: 0,
            opacity: 1,
            transition: { delay: 0.3 + (i * 0.1) }
        })
    }

    const animationType = themeSettings?.animation || 'none'

    const trackClick = async (linkId: string, url: string, e: React.MouseEvent<HTMLAnchorElement, MouseEvent>) => {
        if (!userId) return

        e.preventDefault()
        try {
            await supabase.from('analytics').insert({
                user_id: userId,
                event_type: 'link_click',
                link_id: linkId
            })
        } catch (error) {
            console.error('Error tracking click:', error)
        } finally {
            window.open(url, '_blank', 'noopener,noreferrer')
        }
    }

    // Social Icons Component
    const SocialIcons = () => {
        if (!social_links || !Object.entries(social_links).some(([k, v]) => k !== 'position' && v)) return null

        const style = themeSettings?.socialIconStyle || 'minimal'

        const brands = {
            instagram: { color: 'bg-pink-600', hover: 'hover:bg-pink-700' },
            twitter: { color: 'bg-blue-400', hover: 'hover:bg-blue-500' },
            linkedin: { color: 'bg-blue-700', hover: 'hover:bg-blue-800' },
            github: { color: 'bg-zinc-800', hover: 'hover:bg-zinc-900' },
            whatsapp: { color: 'bg-green-500', hover: 'hover:bg-green-600' },
            facebook: { color: 'bg-blue-600', hover: 'hover:bg-blue-700' },
        }

        const getIconClass = (brandKey: keyof typeof brands) => {
            const base = "transition-all duration-200 flex items-center justify-center"

            if (style === 'minimal') {
                return `${base} w-6 h-6 ${currentTheme.text} hover:opacity-75`
            }

            // Colorful & Boxed share bg logic
            const shape = style === 'boxed' ? 'rounded-lg' : 'rounded-full'
            const brand = brands[brandKey]

            return `${base} w-10 h-10 ${shape} ${brand.color} ${brand.hover} text-white shadow-sm hover:scale-110`
        }

        const IconInnerClass = style === 'minimal' ? "w-5 h-5" : "w-5 h-5"

        return (
            <div className={`flex items-center justify-center gap-3 flex-wrap ${social_links.position === 'top' ? 'mb-3 mt-3' : 'mt-8'}`}>
                {social_links.instagram && (
                    <a href={social_links.instagram} target="_blank" rel="noopener noreferrer" className={getIconClass('instagram')}>
                        <Instagram className={IconInnerClass} />
                    </a>
                )}
                {social_links.twitter && (
                    <a href={social_links.twitter} target="_blank" rel="noopener noreferrer" className={getIconClass('twitter')}>
                        <Twitter className={IconInnerClass} />
                    </a>
                )}
                {social_links.linkedin && (
                    <a href={social_links.linkedin} target="_blank" rel="noopener noreferrer" className={getIconClass('linkedin')}>
                        <Linkedin className={IconInnerClass} />
                    </a>
                )}
                {social_links.github && (
                    <a href={social_links.github} target="_blank" rel="noopener noreferrer" className={getIconClass('github')}>
                        <Github className={IconInnerClass} />
                    </a>
                )}
                {social_links.facebook && (
                    <a href={social_links.facebook} target="_blank" rel="noopener noreferrer" className={getIconClass('facebook')}>
                        <Facebook className={IconInnerClass} />
                    </a>
                )}
                {social_links.whatsapp && (
                    <a href={`https://wa.me/${social_links.whatsapp.replace(/\D/g, '')}`} target="_blank" rel="noopener noreferrer" className={getIconClass('whatsapp')}>
                        <svg viewBox="0 0 24 24" className={`${IconInnerClass} fill-current`} xmlns="http://www.w3.org/2000/svg">
                            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.008-.57-.008-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
                        </svg>
                    </a>
                )}
            </div>
        )
    }

    return (
        <div
            className={`min-h-full w-full transition-colors duration-500 overflow-y-auto overflow-x-hidden ${fontClass} ${!themeSettings?.customBackground ? currentTheme.bg : ''}`}
            style={themeSettings?.customBackground ? { backgroundColor: themeSettings.customBackground } : {}}
        >
            <div className="max-w-md mx-auto px-6 py-12 flex flex-col items-center relative z-10">
                {/* Avatar */}
                <motion.div
                    initial={{ scale: 0.5, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className={`w-24 h-24 rounded-full ${currentTheme.card} border-2 flex items-center justify-center mb-6 overflow-hidden relative shadow-xl`}
                >
                    {avatar_url ? (
                        <img src={avatar_url} alt={username} className="w-full h-full object-cover" />
                    ) : (
                        <span className={`text-3xl font-bold ${currentTheme.text} opacity-50`}>
                            {username?.substring(0, 1).toUpperCase()}
                        </span>
                    )}
                </motion.div>

                {/* Info */}
                <div className="text-center mb-6 w-full max-w-lg mx-auto">
                    {display_name ? (
                        <>
                            <motion.h1
                                initial={{ y: 20, opacity: 0 }}
                                animate={{ y: 0, opacity: 1 }}
                                transition={{ delay: 0.1 }}
                                className={`text-3xl font-bold ${currentTheme.text} mb-1 tracking-tight`}
                            >
                                {display_name}
                            </motion.h1>
                            <span className={`text-sm ${currentTheme.text} opacity-60 font-medium`}>@{username}</span>
                        </>
                    ) : (
                        <motion.h1
                            initial={{ y: 20, opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            transition={{ delay: 0.1 }}
                            className={`text-2xl font-bold ${currentTheme.text} mb-2 tracking-tight`}
                        >
                            @{username}
                        </motion.h1>
                    )}

                    {bio && (
                        <motion.p
                            initial={{ y: 20, opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            transition={{ delay: 0.2 }}
                            className={`text-sm ${currentTheme.text} opacity-80 text-center mx-auto max-w-[90%] leading-relaxed ${social_links?.position === 'top' ? 'mb-2' : 'mb-8'}`}
                        >
                            {bio}
                        </motion.p>
                    )}

                    {/* Social Icons (Top Position) */}
                    {social_links?.position === 'top' && <SocialIcons />}

                    {/* Links & Blocks */}
                    <div className="w-full space-y-3">
                        {links.map((link, index) => {
                            // 1. HEADER
                            if (link.type === 'header') {
                                return (
                                    <motion.h2
                                        key={link.id}
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: 0.2 + (index * 0.1) }}
                                        className={`text-lg font-bold ${currentTheme.text} text-center mt-4 mb-2 opacity-90`}
                                    >
                                        {link.title}
                                    </motion.h2>
                                )
                            }

                            // 2. VIDEO
                            if (link.type === 'video') {
                                const isYouTube = link.url.includes('youtube.com') || link.url.includes('youtu.be')
                                let embedUrl = link.url
                                if (isYouTube) {
                                    const videoId = link.url.split('v=')[1]?.split('&')[0] || link.url.split('youtu.be/')[1]
                                    embedUrl = `https://www.youtube.com/embed/${videoId}`
                                }

                                return (
                                    <motion.div
                                        key={link.id}
                                        initial={{ opacity: 0, scale: 0.9 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        transition={{ delay: 0.2 + (index * 0.1) }}
                                        className="w-full aspect-video rounded-xl overflow-hidden shadow-lg border-2 border-white/10"
                                    >
                                        <iframe
                                            src={embedUrl}
                                            className="w-full h-full"
                                            title={link.title}
                                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                            allowFullScreen
                                        />
                                    </motion.div>
                                )
                            }

                            // 3. IMAGE
                            if (link.type === 'image' && link.image_url) {
                                return (
                                    <motion.div
                                        key={link.id}
                                        initial={{ opacity: 0, scale: 0.9 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        whileHover={{ scale: 1.02 }}
                                        transition={{ delay: 0.2 + (index * 0.1) }}
                                        className="w-full rounded-xl overflow-hidden shadow-lg border-2 border-white/10"
                                    >
                                        <img src={link.image_url} alt={link.title} className="w-full h-auto object-cover" />
                                        {link.title && <div className="bg-black/50 p-2 text-center text-sm font-medium text-white/80">{link.title}</div>}
                                    </motion.div>
                                )
                            }

                            // 4. TEXT
                            if (link.type === 'text') {
                                return (
                                    <motion.p
                                        key={link.id}
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        transition={{ delay: 0.2 + (index * 0.1) }}
                                        className={`text-sm ${currentTheme.text} opacity-80 text-center leading-relaxed whitespace-pre-wrap`}
                                    >
                                        {link.title}
                                    </motion.p>
                                )
                            }

                            // 5. STANDARD BUTTON
                            return (
                                <motion.a
                                    key={link.id}
                                    href={link.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    onClick={(e) => trackClick(link.id, link.url, e)}
                                    custom={index}
                                    initial={
                                        animationType === 'slide_in' ? 'slide_in_hidden' :
                                            animationType === 'scale_up' ? 'scale_up_hidden' :
                                                'hidden'
                                    }
                                    animate={
                                        animationType === 'slide_in' ? 'slide_in_visible' :
                                            animationType === 'scale_up' ? 'scale_up_visible' :
                                                animationType === 'none' ? 'visible' :
                                                    animationType === 'lift' ? 'visible' :
                                                        animationType // Use the animation name as the visible state for loops
                                    }
                                    whileHover={animationType === 'lift' ? { y: -5 } : { scale: 1.02 }}
                                    whileTap={{ scale: 0.98 }}
                                    variants={itemVariants}
                                    className={getButtonStyle()}
                                >
                                    <span>{link.title}</span>
                                    <ExternalLink className={`w-4 h-4 absolute right-4 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity ${themeSettings?.buttonStyle === 'outline' ? 'bg-current rounded-full p-0.5' : ''}`} />
                                </motion.a>
                            )
                        })}
                    </div>

                    {/* Social Icons (Bottom) */}
                    {(!social_links?.position || social_links?.position === 'bottom') && <SocialIcons />}


                    {/* Footer */}
                    {/* Footer */}
                    <footer className="mt-16 pb-8 flex flex-col items-center gap-4 animate-in fade-in slide-in-from-bottom-4 duration-700 delay-500">

                        {/* Branding - Only visible if NOT hidden */}
                        {!themeSettings?.hideBranding && (
                            <Link
                                href="/"
                                target="_blank"
                                className={`inline-flex items-center gap-2 px-4 py-2 rounded-full backdrop-blur-md border shadow-sm hover:scale-105 transition-all duration-300 group ${currentTheme.card?.includes('bg-') ? currentTheme.card : 'bg-white/10 border-white/10'}`}
                            >
                                <img src="/logo.png" alt="Logo" className="w-4 h-4 rounded-md object-contain opacity-90 group-hover:opacity-100 transition-opacity" />
                                <span className={`text-[11px] font-medium opacity-70 group-hover:opacity-100 transition-opacity ${currentTheme.text}`}>Criado com</span>
                                <span className={`text-[11px] font-extrabold tracking-wide uppercase opacity-90 group-hover:opacity-100 transition-opacity ${currentTheme.text}`}>InstaBio.Pro</span>
                            </Link>
                        )}

                        {/* Legal Links - Always visible */}
                        <div className="flex items-center gap-6 mt-2">
                            <Link href="/termos" target="_blank" className={`text-[10px] uppercase tracking-wider font-semibold opacity-40 hover:opacity-80 transition-all hover:scale-105 ${currentTheme.text}`}>Termos de Uso</Link>
                            <Link href="/privacidade" target="_blank" className={`text-[10px] uppercase tracking-wider font-semibold opacity-40 hover:opacity-80 transition-all hover:scale-105 ${currentTheme.text}`}>Privacidade</Link>
                        </div>
                    </footer>

                </div>
            </div>
        </div >
    )
}
