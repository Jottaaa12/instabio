'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '../../../lib/supabaseClient'
import { useUser } from '@supabase/auth-helpers-react'

interface Link {
  id: string
  title: string
  url: string
  order: number
}

export default function LinksPage() {
  const user = useUser()
  const router = useRouter()
  const [links, setLinks] = useState<Link[]>([])
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [showAddForm, setShowAddForm] = useState(false)
  const [editingLink, setEditingLink] = useState<Link | null>(null)
  const [formData, setFormData] = useState({ title: '', url: '' })

  // Proteção de rota
  useEffect(() => {
    if (user === null) {
      router.push('/login')
    }
  }, [user, router])

  // Carregar links
  useEffect(() => {
    if (user) {
      fetchLinks()
    }
  }, [user])

  const fetchLinks = async () => {
    setLoading(true)
    try {
      const { data, error } = await supabase
        .from('links')
        .select('*')
        .eq('user_id', user!.id)
        .order('order', { ascending: true })

      if (error) {
        console.error('Erro ao buscar links:', error)
        setError('Erro ao carregar links.')
      } else {
        setLinks(data || [])
      }
    } catch (err) {
      console.error('Erro inesperado:', err)
      setError('Erro inesperado ao carregar links.')
    } finally {
      setLoading(false)
    }
  }

  const handleAddLink = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setError('')
    setSuccess('')

    try {
      const maxOrder = links.length > 0 ? Math.max(...links.map(l => l.order)) : 0
      const { error } = await supabase
        .from('links')
        .insert({
          user_id: user!.id,
          title: formData.title,
          url: formData.url,
          order: maxOrder + 1
        })

      if (error) {
        setError('Erro ao adicionar link. Tente novamente.')
        console.error('Erro ao adicionar:', error)
      } else {
        setSuccess('Link adicionado com sucesso!')
        setFormData({ title: '', url: '' })
        setShowAddForm(false)
        fetchLinks()
      }
    } catch (err) {
      setError('Erro inesperado. Tente novamente.')
      console.error('Erro inesperado:', err)
    } finally {
      setSaving(false)
    }
  }

  const handleEditLink = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editingLink) return

    setSaving(true)
    setError('')
    setSuccess('')

    try {
      const { error } = await supabase
        .from('links')
        .update({
          title: formData.title,
          url: formData.url
        })
        .eq('id', editingLink.id)

      if (error) {
        setError('Erro ao editar link. Tente novamente.')
        console.error('Erro ao editar:', error)
      } else {
        setSuccess('Link editado com sucesso!')
        setFormData({ title: '', url: '' })
        setEditingLink(null)
        fetchLinks()
      }
    } catch (err) {
      setError('Erro inesperado. Tente novamente.')
      console.error('Erro inesperado:', err)
    } finally {
      setSaving(false)
    }
  }

  const handleDeleteLink = async (id: string) => {
    if (!confirm('Tem certeza que deseja excluir este link?')) return

    setSaving(true)
    setError('')
    setSuccess('')

    try {
      const { error } = await supabase
        .from('links')
        .delete()
        .eq('id', id)

      if (error) {
        setError('Erro ao excluir link. Tente novamente.')
        console.error('Erro ao excluir:', error)
      } else {
        setSuccess('Link excluído com sucesso!')
        fetchLinks()
      }
    } catch (err) {
      setError('Erro inesperado. Tente novamente.')
      console.error('Erro inesperado:', err)
    } finally {
      setSaving(false)
    }
  }

  const handleMoveUp = async (index: number) => {
    if (index === 0) return

    const newLinks = [...links]
    const temp = newLinks[index]
    newLinks[index] = newLinks[index - 1]
    newLinks[index - 1] = temp

    // Update orders
    const updates = newLinks.map((link, i) => ({
      id: link.id,
      order: i + 1
    }))

    try {
      for (const update of updates) {
        await supabase
          .from('links')
          .update({ order: update.order })
          .eq('id', update.id)
      }
      setLinks(newLinks)
    } catch (err) {
      console.error('Erro ao reordenar:', err)
      setError('Erro ao reordenar links.')
      fetchLinks() // Revert
    }
  }

  const handleMoveDown = async (index: number) => {
    if (index === links.length - 1) return

    const newLinks = [...links]
    const temp = newLinks[index]
    newLinks[index] = newLinks[index + 1]
    newLinks[index + 1] = temp

    // Update orders
    const updates = newLinks.map((link, i) => ({
      id: link.id,
      order: i + 1
    }))

    try {
      for (const update of updates) {
        await supabase
          .from('links')
          .update({ order: update.order })
          .eq('id', update.id)
      }
      setLinks(newLinks)
    } catch (err) {
      console.error('Erro ao reordenar:', err)
      setError('Erro ao reordenar links.')
      fetchLinks() // Revert
    }
  }

  const startEdit = (link: Link) => {
    setEditingLink(link)
    setFormData({ title: link.title, url: link.url })
  }

  const cancelEdit = () => {
    setEditingLink(null)
    setFormData({ title: '', url: '' })
  }

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.push('/login')
  }

  if (!user) {
    return <div>Carregando...</div>
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <h1 className="text-3xl font-bold text-gray-900">Meus Links</h1>
            <button
              onClick={handleLogout}
              className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-md text-sm font-medium"
            >
              Sair
            </button>
          </div>
        </div>
      </header>

      {/* Navegação */}
      <nav className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex space-x-8 py-4">
            <a
              href="/admin/links"
              className="bg-gray-100 text-gray-900 px-3 py-2 rounded-md text-sm font-medium"
            >
              Meus Links
            </a>
            <a
              href="/admin/profile"
              className="text-gray-500 hover:text-gray-700 px-3 py-2 rounded-md text-sm font-medium"
            >
              Meu Perfil
            </a>
          </div>
        </div>
      </nav>

      {/* Conteúdo */}
      <main className="max-w-3xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="bg-white shadow-md rounded-lg p-6">
          {error && (
            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
              {error}
            </div>
          )}
          {success && (
            <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded mb-4">
              {success}
            </div>
          )}

          {/* Botão Adicionar */}
          <div className="mb-6">
            <button
              onClick={() => setShowAddForm(!showAddForm)}
              className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-md text-sm font-medium"
            >
              {showAddForm ? 'Cancelar' : 'Adicionar Link'}
            </button>
          </div>

          {/* Formulário Adicionar */}
          {showAddForm && (
            <form onSubmit={handleAddLink} className="mb-6 p-4 border border-gray-200 rounded-md">
              <h3 className="text-lg font-medium mb-4">Adicionar Novo Link</h3>
              <div className="space-y-4">
                <div>
                  <label htmlFor="title" className="block text-sm font-medium text-gray-700">
                    Título
                  </label>
                  <input
                    type="text"
                    id="title"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    required
                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="url" className="block text-sm font-medium text-gray-700">
                    URL
                  </label>
                  <input
                    type="url"
                    id="url"
                    value={formData.url}
                    onChange={(e) => setFormData({ ...formData, url: e.target.value })}
                    required
                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                  />
                </div>
                <div>
                  <button
                    type="submit"
                    disabled={saving}
                    className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50"
                  >
                    {saving ? 'Adicionando...' : 'Adicionar Link'}
                  </button>
                </div>
              </div>
            </form>
          )}

          {/* Formulário Editar */}
          {editingLink && (
            <form onSubmit={handleEditLink} className="mb-6 p-4 border border-gray-200 rounded-md">
              <h3 className="text-lg font-medium mb-4">Editar Link</h3>
              <div className="space-y-4">
                <div>
                  <label htmlFor="edit-title" className="block text-sm font-medium text-gray-700">
                    Título
                  </label>
                  <input
                    type="text"
                    id="edit-title"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    required
                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="edit-url" className="block text-sm font-medium text-gray-700">
                    URL
                  </label>
                  <input
                    type="url"
                    id="edit-url"
                    value={formData.url}
                    onChange={(e) => setFormData({ ...formData, url: e.target.value })}
                    required
                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                  />
                </div>
                <div className="flex space-x-2">
                  <button
                    type="submit"
                    disabled={saving}
                    className="flex-1 flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50"
                  >
                    {saving ? 'Salvando...' : 'Salvar'}
                  </button>
                  <button
                    type="button"
                    onClick={cancelEdit}
                    className="flex-1 flex justify-center py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                  >
                    Cancelar
                  </button>
                </div>
              </div>
            </form>
          )}

          {/* Lista de Links */}
          {loading ? (
            <div>Carregando links...</div>
          ) : links.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-gray-500">Você ainda não tem links. Adicione o primeiro!</p>
            </div>
          ) : (
            <div className="space-y-4">
              {links.map((link, index) => (
                <div key={link.id} className="flex items-center justify-between p-4 border border-gray-200 rounded-md">
                  <div className="flex-1">
                    <h4 className="font-medium">{link.title}</h4>
                    <p className="text-sm text-gray-600">{link.url}</p>
                  </div>
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => handleMoveUp(index)}
                      disabled={index === 0}
                      className="text-gray-400 hover:text-gray-600 disabled:opacity-50"
                      title="Mover para cima"
                    >
                      ↑
                    </button>
                    <button
                      onClick={() => handleMoveDown(index)}
                      disabled={index === links.length - 1}
                      className="text-gray-400 hover:text-gray-600 disabled:opacity-50"
                      title="Mover para baixo"
                    >
                      ↓
                    </button>
                    <button
                      onClick={() => startEdit(link)}
                      className="text-indigo-600 hover:text-indigo-800 text-sm"
                    >
                      Editar
                    </button>
                    <button
                      onClick={() => handleDeleteLink(link.id)}
                      className="text-red-600 hover:text-red-800 text-sm"
                    >
                      Excluir
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  )
}
