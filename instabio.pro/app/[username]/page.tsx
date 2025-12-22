import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { notFound } from 'next/navigation'
import { ProfileView } from '../../components/profile/ProfileView'

export async function generateMetadata({ params }: { params: Promise<{ username: string }> }) {
  const { username } = await params
  const cookieStore = await cookies()
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) => {
            cookieStore.set(name, value, options)
          })
        }
      },
    }
  )

  const { data: profile } = await supabase
    .from('profiles')
    .select('username, bio, avatar_url, display_name, seo_title, seo_description, seo_image_url, theme_settings')
    .eq('username', username)
    .single()

  if (!profile) {
    return { title: 'Usuário não encontrado | Instabio.pro' }
  }

  // Use SEO settings if available, otherwise fall back to defaults
  const metaTitle = profile.seo_title || `${profile.display_name || profile.username} | Instabio.pro`
  const metaDescription = profile.seo_description || profile.bio || `Confira os links de ${profile.display_name || profile.username}`
  const metaImage = profile.seo_image_url || profile.avatar_url || ''

  const themeSettings = profile.theme_settings as any
  const customFavicon = themeSettings?.favicon || '/logo.png'

  return {
    title: metaTitle,
    description: metaDescription,
    openGraph: {
      title: metaTitle,
      description: metaDescription,
      images: metaImage ? [metaImage] : []
    },
    twitter: {
      card: 'summary_large_image',
      title: metaTitle,
      description: metaDescription,
      images: metaImage ? [metaImage] : [],
    },
    icons: {
      icon: customFavicon,
      apple: customFavicon,
    }
  }
}

export default async function PublicProfilePage({ params }: { params: Promise<{ username: string }> }) {
  const { username } = await params
  const cookieStore = await cookies()
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { cookies: { getAll: () => cookieStore.getAll(), setAll: () => { } } }
  )

  // Fetch Profile & Theme Settings
  const { data: profile } = await supabase
    .from('profiles')
    .select('id, username, display_name, bio, avatar_url, theme_settings, social_links') // Added social_links
    .eq('username', username)
    .single()

  if (!profile) {
    notFound()
  }

  // Fetch Links
  const { data: links } = await supabase
    .from('links')
    .select('id, title, url, type, icon, image_url')
    .eq('user_id', profile.id)
    .order('order', { ascending: true })

  return (
    <ProfileView
      userId={profile.id}
      username={profile.username}
      display_name={profile.display_name} // Added prop
      bio={profile.bio}
      avatar_url={profile.avatar_url}
      links={links || []}
      themeSettings={profile.theme_settings}
      social_links={profile.social_links}
    />
  )
}
