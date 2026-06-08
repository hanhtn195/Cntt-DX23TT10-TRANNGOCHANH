'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import { supabase } from '@/lib/supabaseClient'
import SettingsToggle from './SettingsToggle'
import { useAppSettings } from '@/contexts/AppSettingsContext'

export default function UserLayout({ children }) {
  const router = useRouter()
  const pathname = usePathname()
  const { t } = useAppSettings()

  const [profile, setProfile] = useState(null)
  const [checking, setChecking] = useState(true)

  useEffect(() => {
    loadUser()
  }, [])

  async function loadUser() {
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
      router.push('/login')
      return
    }

    if (data.status === 'Tạm khóa') {
      await supabase.auth.signOut()
      router.push('/login')
      return
    }

    if (data.roles?.role_name === 'Admin') {
      router.push('/dashboard')
      return
    }

    setProfile(data)
    setChecking(false)
  }

  async function handleLogout() {
    await supabase.auth.signOut()
    router.push('/login')
  }

  function activeClass(path) {
    if (pathname === path) {
      return 'bg-white text-blue-700 shadow'
    }

    return 'text-white/80 hover:bg-white/10 hover:text-white'
  }

  if (checking) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950 text-white">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-cyan-400 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="mt-5 text-cyan-100">
            Đang tải trang người dùng...
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen app-bg">
      <div className="fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute -top-28 -left-24 w-96 h-96 bg-blue-300/40 rounded-full blur-3xl" />
        <div className="absolute top-40 right-0 w-96 h-96 bg-cyan-300/40 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-1/3 w-96 h-96 bg-indigo-200/50 rounded-full blur-3xl" />
      </div>

      <header className="sticky top-0 z-30 bg-gradient-to-r from-slate-950 via-blue-950 to-slate-900 text-white shadow-xl">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link href="/user-dashboard" className="flex items-center gap-3">
            <div className="w-12 h-12 bg-white text-blue-700 rounded-2xl flex items-center justify-center font-black shadow">
              TVU
            </div>

            <div>
              <h1 className="text-xl font-bold leading-tight">
                {t('warehouseTitle')}
              </h1>
              <p className="text-xs text-blue-100">
                {t('university')}
              </p>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-2">
            <Link
              href="/user-dashboard"
              className={`px-4 py-2 rounded-xl transition ${activeClass('/user-dashboard')}`}
            >
              {t('home')}
            </Link>

            <Link
              href="/user-devices"
              className={`px-4 py-2 rounded-xl transition ${activeClass('/user-devices')}`}
            >
              {t('devices')}
            </Link>

            <Link
              href="/map"
              className={`px-4 py-2 rounded-xl transition ${activeClass('/map')}`}
            >
              {t('map')}
            </Link>

            <Link
              href="/user-borrow"
              className={`px-4 py-2 rounded-xl transition ${activeClass('/user-borrow')}`}
            >
              {t('borrow')}
            </Link>

            <Link
              href="/user-requests"
              className={`px-4 py-2 rounded-xl transition ${activeClass('/user-requests')}`}
            >
              {t('history')}
            </Link>
          </nav>

          <div className="flex items-center gap-3">
            <Link href="/profile" className="hidden lg:block text-right">
              <p className="text-sm font-semibold">
                {profile?.full_name}
              </p>
              <p className="text-xs text-blue-200">
                {profile?.roles?.role_name}
              </p>
            </Link>

            <Link href="/profile" className="w-11 h-11 overflow-hidden rounded-full bg-gradient-to-br from-cyan-400 to-blue-600 flex items-center justify-center font-bold shadow">
              {profile?.avatar_url ? (
                <img
                  src={profile.avatar_url}
                  alt="Avatar"
                  className="h-full w-full object-cover"
                />
              ) : (
                profile?.full_name?.charAt(0)?.toUpperCase() || 'U'
              )}
            </Link>

            <SettingsToggle />
            <button
              onClick={handleLogout}
              className="bg-red-600 px-4 py-2 rounded-xl hover:bg-red-700 shadow-lg shadow-red-900/20"
            >
              {t('logout')}
            </button>
          </div>
        </div>

        <div className="md:hidden max-w-7xl mx-auto px-6 pb-4 flex gap-2">
          <Link
            href="/user-dashboard"
            className={`flex-1 text-center px-4 py-2 rounded-xl transition ${activeClass('/user-dashboard')}`}
          >
            {t('home')}
          </Link>

          <Link
            href="/user-devices"
            className={`flex-1 text-center px-4 py-2 rounded-xl transition ${activeClass('/user-devices')}`}
          >
            {t('devices')}
          </Link>

          <Link
            href="/map"
            className={`flex-1 text-center px-4 py-2 rounded-xl transition ${activeClass('/map')}`}
          >
            {t('map')}
          </Link>

          <Link
            href="/user-borrow"
            className={`flex-1 text-center px-4 py-2 rounded-xl transition ${activeClass('/user-borrow')}`}
          >
            {t('borrow')}
          </Link>

          <Link
            href="/user-requests"
            className={`flex-1 text-center px-4 py-2 rounded-xl transition ${activeClass('/user-requests')}`}
          >
            {t('history')}
          </Link>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8">
        <div className="bg-white/80 backdrop-blur rounded-3xl shadow-sm border border-white p-5 mb-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <p className="app-muted text-sm">
              {t('hello')},
            </p>

            <h2 className="text-2xl font-black text-slate-900">
              {profile?.full_name}
            </h2>
          </div>

          <div className="flex items-center gap-3">
            <div className="bg-blue-50 text-blue-700 px-4 py-3 rounded-2xl">
              <p className="text-xs text-blue-500">{t('role')}</p>
              <p className="font-bold">
                {profile?.roles?.role_name}
              </p>
            </div>

            <div className="bg-green-50 text-green-700 px-4 py-3 rounded-2xl">
              <p className="text-xs text-green-500">{t('status')}</p>
              <p className="font-bold">
                {profile?.status}
              </p>
            </div>
          </div>
        </div>

        {children}
      </main>
    </div>
  )
}
