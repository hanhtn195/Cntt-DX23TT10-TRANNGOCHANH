'use client'

import { useEffect, useState } from 'react'
import AdminLayout from '@/components/AdminLayout'
import { supabase } from '@/lib/supabaseClient'

export default function UsersPage() {
  const [users, setUsers] = useState([])
  const [roles, setRoles] = useState([])
  const [search, setSearch] = useState('')

  useEffect(() => {
    loadUsers()
    loadRoles()
  }, [])

  async function loadUsers() {
    const { data, error } = await supabase
      .from('profiles')
      .select('*, roles(role_name)')
      .order('created_at', { ascending: false })

    if (error) {
      alert('Lỗi tải người dùng: ' + error.message)
      return
    }

    setUsers(data || [])
  }

  async function loadRoles() {
    const { data } = await supabase
      .from('roles')
      .select('*')
      .order('id', { ascending: true })

    setRoles(data || [])
  }

  async function handleChangeRole(userId, roleId) {
    const { error } = await supabase
      .from('profiles')
      .update({ role_id: Number(roleId) })
      .eq('id', userId)

    if (error) {
      alert('Lỗi cập nhật vai trò: ' + error.message)
      return
    }

    loadUsers()
  }

  async function handleChangeStatus(userId, status) {
    const { error } = await supabase
      .from('profiles')
      .update({ status })
      .eq('id', userId)

    if (error) {
      alert('Lỗi cập nhật trạng thái: ' + error.message)
      return
    }

    loadUsers()
  }

  const filteredUsers = users.filter((item) => {
    const keyword = search.toLowerCase()

    return (
      item.full_name?.toLowerCase().includes(keyword) ||
      item.email?.toLowerCase().includes(keyword) ||
      item.phone?.toLowerCase().includes(keyword)
    )
  })

  return (
    <AdminLayout>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            Quản lý người dùng
          </h1>
          <p className="text-gray-500 mt-1">
            Quản lý tài khoản, vai trò và trạng thái người dùng
          </p>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow p-6">
        <div className="flex items-center justify-between mb-5">
          <input
            className="border border-gray-300 rounded-xl px-4 py-3 w-96"
            placeholder="Tìm theo tên, email hoặc số điện thoại..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <div className="text-sm text-gray-500">
            Tổng người dùng: {filteredUsers.length}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border border-gray-200">
            <thead className="bg-slate-100">
              <tr>
                <th className="border p-3 text-left">Họ tên</th>
                <th className="border p-3 text-left">Email</th>
                <th className="border p-3 text-left">Số điện thoại</th>
                <th className="border p-3 text-left">Vai trò</th>
                <th className="border p-3 text-left">Trạng thái</th>
                <th className="border p-3 text-left">Ngày tạo</th>
              </tr>
            </thead>

            <tbody>
              {filteredUsers.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50">
                  <td className="border p-3 font-medium">
                    {item.full_name}
                  </td>

                  <td className="border p-3">
                    {item.email}
                  </td>

                  <td className="border p-3">
                    {item.phone || 'Chưa có'}
                  </td>

                  <td className="border p-3">
                    <select
                      className="border rounded-lg px-3 py-2"
                      value={item.role_id || ''}
                      onChange={(e) => handleChangeRole(item.id, e.target.value)}
                    >
                      {roles.map((role) => (
                        <option key={role.id} value={role.id}>
                          {role.role_name}
                        </option>
                      ))}
                    </select>
                  </td>

                  <td className="border p-3">
                    <select
                      className="border rounded-lg px-3 py-2"
                      value={item.status || 'Đang hoạt động'}
                      onChange={(e) => handleChangeStatus(item.id, e.target.value)}
                    >
                      <option value="Đang hoạt động">Đang hoạt động</option>
                      <option value="Tạm khóa">Tạm khóa</option>
                    </select>
                  </td>

                  <td className="border p-3">
                    {new Date(item.created_at).toLocaleDateString('vi-VN')}
                  </td>
                </tr>
              ))}

              {filteredUsers.length === 0 && (
                <tr>
                  <td
                    colSpan="6"
                    className="border p-5 text-center text-gray-500"
                  >
                    Chưa có người dùng nào
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </AdminLayout>
  )
}
