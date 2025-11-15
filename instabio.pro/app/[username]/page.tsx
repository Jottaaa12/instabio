import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { notFound } from 'next/navigation'

interface Profile {
  id: string
  username: string
  bio: string
}

interface Link {
  id: string
  title: string
  url: string
}

export async function generateMetadata({ params }: { params: { username: string } }) {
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
    .select('username')
    .eq('username', params.username)
    .single()

  if (!profile) {
    return {
      title: 'Usuário não encontrado | Instabio.pro'
    }
  }

  return {
    title: `${profile.username} | Instabio.pro`
  }
}

export default async function ProfilePage({ params }: { params: { username: string } }) {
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
    .select('id, username, bio')
    .eq('username', params.username)
    .single()

  if (!profile) {
    notFound()
  }

  const { data: links } = await supabase
    .from('links')
    .select('id, title, url')
    .eq('user_id', profile.id)
    .order('created_at', { ascending: true })

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="max-w-md mx-auto p-4">
        <div className="text-center text-gray-700 mb-6">
          {profile.bio || 'Sem biografia'}
        </div>
        <div className="space-y-4">
          {links && links.map((link: Link) => (
            <a
              key={link.id}
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              className="block w-full bg-white p-4 rounded-lg shadow-md text-center font-semibold text-gray-800 hover:scale-105 transform transition-transform"
            >
              {link.title}
            </a>
          ))}
        </div>
      </div>
    </div>
  )
}
