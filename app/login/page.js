'use client'

import Link from 'next/link'
import { useState } from 'react'
import { supabase } from '@/lib/supabaseClient'
import { useRouter } from 'next/navigation'
import AnimatedBackground from '@/components/AnimatedBackground'

export default function LoginPage() {
  const router = useRouter()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)

  async function handleLogin(e) {
    e.preventDefault()
    setMessage('')
    setLoading(true)

    const { data: loginData, error } = await supabase.auth.signInWithPassword({
      email,
      password
    })

    if (error) {
      setLoading(false)

      if (error.message.includes('Invalid login credentials')) {
        setMessage('Sai email hoặc mật khẩu. Vui lòng kiểm tra lại.')
        return
      }

      setMessage('Đăng nhập thất bại: ' + error.message)
      return
    }

    const userId = loginData.user.id

    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('*, roles(role_name)')
      .eq('id', userId)
      .single()

    setLoading(false)

    if (profileError || !profile) {
      setMessage('Không tìm thấy hồ sơ người dùng.')
      return
    }

    if (profile.status === 'Tạm khóa') {
      await supabase.auth.signOut()
      setMessage('Tài khoản của bạn đang bị tạm khóa.')
      return
    }

    if (profile.roles?.role_name === 'Admin') {
      router.push('/dashboard')
      return
    }

    router.push('/user-dashboard')
  }

  return (
    <main className="min-h-screen grid grid-cols-1 lg:grid-cols-2 relative overflow-hidden">
      <AnimatedBackground />

      <section className="hidden lg:flex flex-col justify-center px-16 text-white">
        <div className="max-w-xl">
          <div className="w-20 h-20 bg-white/15 backdrop-blur rounded-3xl flex items-center justify-center text-3xl font-bold mb-8 shadow-xl">
            TVU
          </div>

          <h1 className="text-5xl font-bold leading-tight">
            Quản lý kho thiết bị thông minh
          </h1>

          <p className="text-blue-100 mt-6 text-lg">
            Hệ thống quản lý thiết bị, phòng lab, nhập kho, xuất kho và mượn trả
            cho Khoa Công nghệ Thông tin - Đại học Trà Vinh.
          </p>

          <div className="grid grid-cols-3 gap-4 mt-10">
            <div className="bg-white/10 backdrop-blur rounded-2xl p-4 border border-white/10">
              <p className="text-2xl font-bold">Admin</p>
              <p className="text-sm text-blue-100">Quản trị</p>
            </div>

            <div className="bg-white/10 backdrop-blur rounded-2xl p-4 border border-white/10">
              <p className="text-2xl font-bold">User</p>
              <p className="text-sm text-blue-100">Người dùng</p>
            </div>

            <div className="bg-white/10 backdrop-blur rounded-2xl p-4 border border-white/10">
              <p className="text-2xl font-bold">TVU</p>
              <p className="text-sm text-blue-100">CNTT</p>
            </div>
          </div>
        </div>
      </section>

      <section className="flex items-center justify-center px-4">
        <form
          onSubmit={handleLogin}
          className="w-full max-w-md bg-white/95 backdrop-blur rounded-3xl shadow-2xl p-8 border border-white/40"
        >
          <div className="text-center">
            <div className="mx-auto w-16 h-16 bg-blue-100 text-blue-700 rounded-2xl flex items-center justify-center text-2xl font-bold">
              TVU
            </div>

            <h1 className="text-3xl font-bold text-gray-900 mt-5">
              Đăng nhập
            </h1>

            <p className="text-gray-500 mt-2">
              Vui lòng đăng nhập để vào hệ thống
            </p>
          </div>

          <div className="mt-8">
            <label className="block mb-2 font-medium text-gray-700">
              Email
            </label>

            <input
              className="w-full border border-gray-300 rounded-xl px-4 py-3 focus:border-blue-600"
              type="email"
              placeholder="Nhập email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="mt-5">
            <label className="block mb-2 font-medium text-gray-700">
              Mật khẩu
            </label>

            <div className="relative">
              <input
                className="w-full border border-gray-300 rounded-xl px-4 py-3 pr-14 focus:border-blue-600"
                type={showPassword ? 'text' : 'password'}
                placeholder="Nhập mật khẩu"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />

              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-blue-700"
              >
                {showPassword ? 'Ẩn' : 'Xem'}
              </button>
            </div>
          </div>

          {message && (
            <div className="mt-4 bg-red-50 border border-red-200 text-red-700 rounded-xl p-3 text-sm">
              {message}
            </div>
          )}

          <button
            disabled={loading}
            className="mt-6 w-full bg-blue-700 text-white py-3 rounded-xl hover:bg-blue-800 disabled:bg-gray-400 shadow-lg shadow-blue-700/20"
          >
            {loading ? 'Đang đăng nhập...' : 'Đăng nhập'}
          </button>

          <p className="text-center text-gray-600 mt-5">
            Chưa có tài khoản?{' '}
            <Link href="/register" className="text-blue-700 font-semibold">
              Đăng ký
            </Link>
          </p>

          <p className="text-center text-gray-600 mt-3">
            Chưa nhận được email?{' '}
            <Link href="/resend-confirmation" className="text-blue-700 font-semibold">
              Gửi lại xác nhận
            </Link>
          </p>

          <div className="mt-5 text-xs text-gray-500 bg-gray-50 rounded-xl p-3">
            Admin: admin@tvu.edu.vn / 12345678
          </div>
        </form>
      </section>
    </main>
  )
}
