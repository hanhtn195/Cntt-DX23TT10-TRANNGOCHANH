'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Sidebar from './Sidebar'
import { supabase } from '@/lib/supabaseClient'

export default function AdminLayout({ children }) {
  const router = useRouter()
  const [profile, setProfile] = useState(null)
  const [checking, setChecking] = useState(true)

  useEffect(() => {
    checkAdmin()
  }, [])

  async function checkAdmin() {
    const { data: userData } = await supabase.auth.getUser()

    if (!userData.user) {
      router.push('/login')
      return
    }

    const { data } = await supabase
      .from('profiles')
      .select('*, roles(role_name)')
      .eq('id', userData.user.id)
      .single()

    if (!data) {
      await supabase.auth.signOut()
      router.push('/login')
      return
    }

    if (data.status === 'Tạm khóa') {
      await supabase.auth.signOut()
      router.push('/login')
      return
    }

    if (data.roles?.role_name !== 'Admin') {
      router.push('/user-dashboard')
      return
    }

    setProfile(data)
    setChecking(false)
  }

  async function handleLogout() {
    await supabase.auth.signOut()
    router.push('/login')
  }

  if (checking) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950 text-white">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-400 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="mt-5 text-blue-100">
            Đang kiểm tra quyền quản trị...
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex min-h-screen bg-slate-100">
      <Sidebar />

      <main className="flex-1">
        <header className="h-20 bg-white/90 backdrop-blur border-b px-8 flex items-center justify-between sticky top-0 z-10">
          <div>
            <h1 className="text-xl font-bold text-gray-900">
              Trang quản trị kho thiết bị
            </h1>
            <p className="text-sm text-gray-500">
              Chỉ tài khoản Admin mới được truy cập
            </p>
          </div>

          <div className="flex items-center gap-4">
            <div className="text-right">
              <p className="font-semibold text-gray-900">
                {profile?.full_name || 'Admin'}
              </p>
              <p className="text-sm text-blue-600 font-medium">
                {profile?.roles?.role_name || 'Admin'}
              </p>
            </div>

            <div className="w-11 h-11 rounded-full bg-blue-700 text-white flex items-center justify-center font-bold">
              {profile?.full_name?.charAt(0)?.toUpperCase() || 'A'}
            </div>

            <button
              onClick={handleLogout}
              className="bg-red-600 text-white px-4 py-2 rounded-xl hover:bg-red-700"
            >
              Đăng xuất
            </button>
          </div>
        </header>

        <section className="p-8">
          {children}
        </section>
      </main>
    </div>
  )
}
