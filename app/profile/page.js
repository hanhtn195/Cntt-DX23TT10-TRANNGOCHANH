'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabaseClient'
import { uploadFileToBucket } from '@/lib/uploadFile'

export default function ProfilePage() {
  const router = useRouter()
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [changingPassword, setChangingPassword] = useState(false)
  const [message, setMessage] = useState('')
  const [passwordMessage, setPasswordMessage] = useState('')
  const [form, setForm] = useState({
    full_name: '',
    phone: '',
    department: ''
  })
  const [passwordForm, setPasswordForm] = useState({
    newPassword: '',
    confirmPassword: ''
  })
  const [avatarFile, setAvatarFile] = useState(null)
  const [showPassword, setShowPassword] = useState(false)

  useEffect(() => {
    loadProfile()
  }, [])

  async function loadProfile() {
    setLoading(true)

    const { data: userData, error: userError } = await supabase.auth.getUser()

    if (userError || !userData?.user) {
      router.push('/login')
      return
    }

    const { data, error } = await supabase
      .from('profiles')
      .select('*, roles(role_name)')
      .eq('id', userData.user.id)
      .single()

    setLoading(false)

    if (error || !data) {
      alert('Lỗi tải hồ sơ: ' + (error?.message || 'Không tìm thấy dữ liệu'))
      return
    }

    setProfile(data)
    setForm({
      full_name: data.full_name || '',
      phone: data.phone || '',
      department: data.department || ''
    })
  }

  function handleChange(e) {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    })
  }

  function handlePasswordChange(e) {
    setPasswordForm({
      ...passwordForm,
      [e.target.name]: e.target.value
    })
  }

  async function handleUpdateProfile(e) {
    e.preventDefault()
    setMessage('')

    if (!form.full_name.trim()) {
      setMessage('Họ tên không được để trống.')
      return
    }

    setSaving(true)

    let avatarUrl = profile?.avatar_url || ''

    if (avatarFile) {
      avatarUrl = await uploadFileToBucket('avatars', avatarFile, 'users')
    }

    const { error } = await supabase
      .from('profiles')
      .update({
        full_name: form.full_name,
        phone: form.phone,
        department: form.department,
        avatar_url: avatarUrl
      })
      .eq('id', profile.id)

    if (!error) {
      setProfile((prev) => ({
        ...prev,
        full_name: form.full_name,
        phone: form.phone,
        department: form.department,
        avatar_url: avatarUrl
      }))
      setAvatarFile(null)
    }

    setSaving(false)

    if (error) {
      setMessage('Cập nhật thất bại: ' + error.message)
      return
    }

    setMessage('Cập nhật hồ sơ thành công.')
    loadProfile()
  }

  async function handleChangePassword(e) {
    e.preventDefault()
    setPasswordMessage('')

    if (passwordForm.newPassword.length < 8) {
      setPasswordMessage('Mật khẩu phải có ít nhất 8 ký tự.')
      return
    }

    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setPasswordMessage('Mật khẩu xác nhận không khớp.')
      return
    }

    setChangingPassword(true)

    const { error } = await supabase.auth.updateUser({
      password: passwordForm.newPassword
    })

    setChangingPassword(false)

    if (error) {
      setPasswordMessage('Đổi mật khẩu thất bại: ' + error.message)
      return
    }

    setPasswordMessage('Đổi mật khẩu thành công. Vui lòng đăng nhập lại nếu cần.')
    setPasswordForm({ newPassword: '', confirmPassword: '' })
    setShowPassword(false)
  }

  function handleBack() {
    if (profile?.roles?.role_name === 'Admin') {
      router.push('/dashboard')
      return
    }

    router.push('/user-dashboard')
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950 text-white">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-cyan-400 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="mt-5 text-cyan-100">Đang tải hồ sơ...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#f8fafc] py-10">
      <div className="mx-auto max-w-6xl px-6">
        <div className="mb-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.24em] text-cyan-600">Hồ sơ người dùng</p>
            <h1 className="mt-3 text-4xl font-black text-slate-900">Thông tin tài khoản</h1>
            <p className="mt-3 max-w-2xl text-slate-600 leading-relaxed">
              Xem thông tin tài khoản, cập nhật họ tên, số điện thoại, khoa/phòng ban và đổi mật khẩu.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              onClick={handleBack}
              className="rounded-3xl bg-slate-950 px-5 py-3 text-sm font-bold text-white transition hover:bg-slate-800"
            >
              Quay về trang chính
            </button>
            <Link href="/" className="rounded-3xl border border-slate-300 bg-white px-5 py-3 text-sm font-bold text-slate-900 transition hover:bg-slate-100">
              Đăng Xuất
            </Link>
          </div>
        </div>

        <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
          <div className="rounded-3xl bg-white p-8 shadow-lg border border-slate-200">
            <div className="mb-6 flex items-center justify-between gap-4">
              <div>
                <h2 className="text-2xl font-bold text-slate-900">Cập nhật hồ sơ</h2>
                <p className="text-sm text-slate-500">Chỉnh sửa thông tin cá nhân của bạn.</p>
              </div>
            </div>

            <form onSubmit={handleUpdateProfile} className="space-y-5">
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">Ảnh đại diện</label>
                <div className="mb-3 flex items-center gap-4">
                  <div className="h-20 w-20 overflow-hidden rounded-3xl bg-slate-100 flex items-center justify-center text-3xl text-slate-500">
                    {avatarFile ? (
                      <img
                        src={URL.createObjectURL(avatarFile)}
                        alt="Preview"
                        className="h-full w-full object-cover"
                      />
                    ) : profile?.avatar_url ? (
                      <img
                        src={profile.avatar_url}
                        alt="Avatar"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      profile?.full_name?.charAt(0)?.toUpperCase() || 'U'
                    )}
                  </div>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => setAvatarFile(e.target.files?.[0] || null)}
                    className="block w-full border border-gray-200 bg-slate-50 rounded-2xl px-5 py-4"
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">Họ tên</label>
                <input
                  name="full_name"
                  value={form.full_name}
                  onChange={handleChange}
                  className="w-full rounded-3xl border border-slate-300 bg-slate-50 px-5 py-4 text-slate-900 focus:border-cyan-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">Số điện thoại</label>
                <input
                  name="phone"
                  value={form.phone}
                  onChange={handleChange}
                  className="w-full rounded-3xl border border-slate-300 bg-slate-50 px-5 py-4 text-slate-900 focus:border-cyan-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">Khoa / Phòng ban</label>
                <input
                  name="department"
                  value={form.department}
                  onChange={handleChange}
                  className="w-full rounded-3xl border border-slate-300 bg-slate-50 px-5 py-4 text-slate-900 focus:border-cyan-500 focus:outline-none"
                />
              </div>

              {message && (
                <p className="rounded-3xl border border-cyan-200 bg-cyan-50 px-4 py-3 text-sm text-cyan-700">{message}</p>
              )}

              <button
                type="submit"
                disabled={saving}
                className="rounded-3xl bg-cyan-600 px-6 py-4 text-sm font-bold text-white hover:bg-cyan-500 transition disabled:opacity-60"
              >
                {saving ? 'Đang lưu...' : 'Lưu thay đổi'}
              </button>
            </form>
          </div>

          <div className="space-y-6">
            <div className="rounded-3xl bg-white p-8 shadow-lg border border-slate-200">
              <div className="mb-6">
                <h2 className="text-2xl font-bold text-slate-900">Đổi mật khẩu</h2>
                <p className="text-sm text-slate-500">Bảo mật tài khoản bằng mật khẩu mới.</p>
              </div>

              <form onSubmit={handleChangePassword} className="space-y-5">
                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">Mật khẩu mới</label>
                  <div className="relative">
                    <input
                      name="newPassword"
                      type={showPassword ? 'text' : 'password'}
                      value={passwordForm.newPassword}
                      onChange={handlePasswordChange}
                      className="w-full rounded-3xl border border-slate-300 bg-slate-50 px-5 py-4 text-slate-900 focus:border-cyan-500 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-sm text-slate-500"
                    >
                      {showPassword ? 'Ẩn' : 'Hiện'}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">Xác nhận mật khẩu</label>
                  <input
                    name="confirmPassword"
                    type={showPassword ? 'text' : 'password'}
                    value={passwordForm.confirmPassword}
                    onChange={handlePasswordChange}
                    className="w-full rounded-3xl border border-slate-300 bg-slate-50 px-5 py-4 text-slate-900 focus:border-cyan-500 focus:outline-none"
                  />
                </div>

                {passwordMessage && (
                  <p className="rounded-3xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-700">{passwordMessage}</p>
                )}

                <button
                  type="submit"
                  disabled={changingPassword}
                  className="w-full rounded-3xl bg-slate-950 px-6 py-4 text-sm font-bold text-white hover:bg-slate-800 transition disabled:opacity-60"
                >
                  {changingPassword ? 'Đang đổi mật khẩu...' : 'Đổi mật khẩu'}
                </button>
              </form>
            </div>

            <div className="rounded-3xl bg-white p-8 shadow-lg border border-slate-200">
              <h2 className="text-2xl font-bold text-slate-900">Thông tin tài khoản</h2>
              <div className="mt-5 space-y-3 text-slate-600">
                <div className="flex items-center justify-between rounded-3xl bg-slate-50 px-4 py-3">
                  <span className="text-sm font-medium">Email</span>
                  <span className="text-sm text-slate-900">{profile?.email}</span>
                </div>
                <div className="flex items-center justify-between rounded-3xl bg-slate-50 px-4 py-3">
                  <span className="text-sm font-medium">Vai trò</span>
                  <span className="text-sm text-slate-900">{profile?.roles?.role_name}</span>
                </div>
                <div className="flex items-center justify-between rounded-3xl bg-slate-50 px-4 py-3">
                  <span className="text-sm font-medium">Trạng thái</span>
                  <span className="text-sm text-slate-900">{profile?.status}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
