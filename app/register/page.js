'use client'

import Link from 'next/link'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabaseClient'

export default function RegisterPage() {
  const router = useRouter()

  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: ''
  })

  const [message, setMessage] = useState('')
  const [successMessage, setSuccessMessage] = useState('')
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)

  function handleChange(e) {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    })
  }

  async function handleRegister(e) {
    e.preventDefault()
    setMessage('')
    setSuccessMessage('')

    if (form.password !== form.confirmPassword) {
      setMessage('Mật khẩu nhập lại không khớp')
      return
    }

    if (form.password.length < 6) {
      setMessage('Mật khẩu phải có ít nhất 6 ký tự')
      return
    }

    setLoading(true)

    const { error } = await supabase.auth.signUp({
      email: form.email,
      password: form.password,
      options: {
        data: {
          full_name: form.fullName,
          phone: form.phone
        }
      }
    })

    setLoading(false)

    if (error) {
      if (error.message.includes('email rate limit exceeded')) {
        setMessage('Supabase đang giới hạn gửi email xác nhận. Bạn chờ vài phút rồi thử lại, hoặc dùng email khác.')
        return
      }

      setMessage('Đăng ký thất bại: ' + error.message)
      return
    }

    setSuccessMessage('Đăng ký thành công. Bạn có thể đăng nhập ngay.')

    setForm({
      fullName: '',
      email: '',
      phone: '',
      password: '',
      confirmPassword: ''
    })

    setTimeout(() => {
      router.push('/login')
    }, 3000)
  }

  return (
    <main className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-700 via-blue-600 to-cyan-500 px-4">
      <form
        onSubmit={handleRegister}
        className="w-full max-w-lg bg-white rounded-3xl shadow-2xl p-8"
      >
        <div className="text-center">
          <div className="mx-auto w-16 h-16 bg-blue-100 text-blue-700 rounded-2xl flex items-center justify-center text-2xl font-bold">
            TVU
          </div>

          <h1 className="text-3xl font-bold mt-5 text-gray-900">
            Đăng ký tài khoản
          </h1>

          <p className="text-gray-500 mt-2">
            Hệ thống quản lý kho thiết bị Khoa CNTT
          </p>
        </div>

        <div className="mt-6 space-y-4">
          <input
            className="w-full border border-gray-300 rounded-xl px-4 py-3 focus:border-blue-600"
            name="fullName"
            placeholder="Họ và tên"
            value={form.fullName}
            onChange={handleChange}
            required
          />

          <input
            className="w-full border border-gray-300 rounded-xl px-4 py-3 focus:border-blue-600"
            name="email"
            type="email"
            placeholder="Email"
            value={form.email}
            onChange={handleChange}
            required
          />

          <input
            className="w-full border border-gray-300 rounded-xl px-4 py-3 focus:border-blue-600"
            name="phone"
            placeholder="Số điện thoại"
            value={form.phone}
            onChange={handleChange}
          />

          <div className="relative">
            <input
              className="w-full border border-gray-300 rounded-xl px-4 py-3 pr-14 focus:border-blue-600"
              name="password"
              type={showPassword ? 'text' : 'password'}
              placeholder="Mật khẩu"
              value={form.password}
              onChange={handleChange}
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

          <div className="relative">
            <input
              className="w-full border border-gray-300 rounded-xl px-4 py-3 pr-14 focus:border-blue-600"
              name="confirmPassword"
              type={showConfirmPassword ? 'text' : 'password'}
              placeholder="Nhập lại mật khẩu"
              value={form.confirmPassword}
              onChange={handleChange}
              required
            />

            <button
              type="button"
              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-blue-700"
            >
              {showConfirmPassword ? 'Ẩn' : 'Xem'}
            </button>
          </div>
        </div>

        {message && (
          <p className="mt-4 text-red-600 text-sm">
            {message}
          </p>
        )}

        {successMessage && (
          <div className="mt-4 bg-green-50 border border-green-200 text-green-700 rounded-xl p-4 text-sm">
            {successMessage}
          </div>
        )}

        <button
          disabled={loading}
          className="mt-6 w-full bg-blue-700 text-white py-3 rounded-xl hover:bg-blue-800 disabled:bg-gray-400"
        >
          {loading ? 'Đang đăng ký...' : 'Đăng ký'}
        </button>

        <p className="text-center text-gray-600 mt-5">
          Đã có tài khoản?{' '}
          <Link href="/login" className="text-blue-700 font-semibold">
            Đăng nhập
          </Link>
        </p>
      </form>
    </main>
  )
}
