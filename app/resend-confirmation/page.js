'use client'

import Link from 'next/link'
import { useState } from 'react'
import { supabase } from '@/lib/supabaseClient'

export default function ResendConfirmationPage() {
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState('')
  const [successMessage, setSuccessMessage] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleResend(e) {
    e.preventDefault()
    setMessage('')
    setSuccessMessage('')
    setLoading(true)

    const { error } = await supabase.auth.resend({
      type: 'signup',
      email,
      options: {
        emailRedirectTo: `${window.location.origin}/login`
      }
    })

    setLoading(false)

    if (error) {
      if (error.message.includes('email rate limit exceeded')) {
        setMessage('Supabase đang giới hạn gửi email. Bạn chờ vài phút rồi thử lại.')
        return
      }

      setMessage('Gửi lại email thất bại: ' + error.message)
      return
    }

    setSuccessMessage('Đã gửi lại email xác nhận. Vui lòng kiểm tra Gmail.')
  }

  return (
    <main className="min-h-screen flex items-center justify-center bg-slate-100 px-4">
      <form
        onSubmit={handleResend}
        className="w-full max-w-md bg-white rounded-3xl shadow-xl p-8"
      >
        <h1 className="text-3xl font-bold text-gray-900">
          Gửi lại email xác nhận
        </h1>

        <p className="text-gray-500 mt-2">
          Nhập email đã đăng ký để nhận lại link xác nhận.
        </p>

        <div className="mt-6">
          <label className="block mb-2 font-medium text-gray-700">
            Email
          </label>

          <input
            className="w-full border border-gray-300 rounded-xl px-4 py-3"
            type="email"
            placeholder="Nhập email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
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
          {loading ? 'Đang gửi...' : 'Gửi lại email'}
        </button>

        <p className="text-center text-gray-600 mt-5">
          Quay lại{' '}
          <Link href="/login" className="text-blue-700 font-semibold">
            đăng nhập
          </Link>
        </p>
      </form>
    </main>
  )
}
