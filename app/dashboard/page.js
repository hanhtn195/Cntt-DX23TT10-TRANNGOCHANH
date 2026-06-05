'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabaseClient'
import AdminLayout from '@/components/AdminLayout'

export default function DashboardPage() {
  const [totalDevices, setTotalDevices] = useState(0)
  const [totalCategories, setTotalCategories] = useState(0)
  const [totalRooms, setTotalRooms] = useState(0)
  const [brokenDevices, setBrokenDevices] = useState(0)
  const [borrowedDevices, setBorrowedDevices] = useState(0)
  const [latestDevices, setLatestDevices] = useState([])

  useEffect(() => {
    loadDashboard()
  }, [])

  async function loadDashboard() {
    const { count: deviceCount } = await supabase
      .from('devices')
      .select('*', { count: 'exact', head: true })

    const { count: categoryCount } = await supabase
      .from('categories')
      .select('*', { count: 'exact', head: true })

    const { count: roomCount } = await supabase
      .from('rooms')
      .select('*', { count: 'exact', head: true })

    const { count: brokenCount } = await supabase
      .from('devices')
      .select('*', { count: 'exact', head: true })
      .eq('status', 'Đã hỏng')

    const { count: borrowedCount } = await supabase
      .from('devices')
      .select('*', { count: 'exact', head: true })
      .eq('status', 'Đang mượn')

    const { data: latest } = await supabase
      .from('devices')
      .select('*, categories(category_name), rooms(room_name)')
      .order('created_at', { ascending: false })
      .limit(5)

    setTotalDevices(deviceCount || 0)
    setTotalCategories(categoryCount || 0)
    setTotalRooms(roomCount || 0)
    setBrokenDevices(brokenCount || 0)
    setBorrowedDevices(borrowedCount || 0)
    setLatestDevices(latest || [])
  }

  const cards = [
    {
      label: 'Tổng thiết bị',
      value: totalDevices,
      icon: '💻',
      color: 'bg-blue-600'
    },
    {
      label: 'Danh mục',
      value: totalCategories,
      icon: '📁',
      color: 'bg-green-600'
    },
    {
      label: 'Phòng / Kho',
      value: totalRooms,
      icon: '🏢',
      color: 'bg-purple-600'
    },
    {
      label: 'Đang mượn',
      value: borrowedDevices,
      icon: '🔁',
      color: 'bg-orange-500'
    },
    {
      label: 'Thiết bị hỏng',
      value: brokenDevices,
      icon: '🛠️',
      color: 'bg-red-600'
    }
  ]

  return (
    <AdminLayout>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">
          Dashboard
        </h1>
        <p className="text-gray-500 mt-1">
          Tổng quan hệ thống quản lý kho thiết bị Khoa CNTT
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-5">
        {cards.map((card) => (
          <div
            key={card.label}
            className="bg-white rounded-2xl shadow p-5 border border-gray-100"
          >
            <div className="flex items-center justify-between">
              <div className={`${card.color} w-12 h-12 rounded-2xl flex items-center justify-center text-white text-xl`}>
                {card.icon}
              </div>

              <span className="text-sm text-gray-400">
                TVU
              </span>
            </div>

            <p className="text-gray-500 mt-5">
              {card.label}
            </p>

            <h2 className="text-4xl font-bold text-gray-900 mt-2">
              {card.value}
            </h2>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 mt-8">
        <div className="xl:col-span-2 bg-white rounded-2xl shadow p-6">
          <h2 className="text-xl font-bold mb-5">
            Thiết bị mới thêm gần đây
          </h2>

          <div className="overflow-x-auto">
            <table className="w-full border border-gray-200">
              <thead className="bg-slate-100">
                <tr>
                  <th className="border p-3 text-left">Mã</th>
                  <th className="border p-3 text-left">Tên thiết bị</th>
                  <th className="border p-3 text-left">Danh mục</th>
                  <th className="border p-3 text-left">Phòng/Kho</th>
                  <th className="border p-3 text-left">SL</th>
                </tr>
              </thead>

              <tbody>
                {latestDevices.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50">
                    <td className="border p-3">{item.device_code}</td>
                    <td className="border p-3 font-medium">{item.device_name}</td>
                    <td className="border p-3">
                      {item.categories?.category_name || 'Chưa có'}
                    </td>
                    <td className="border p-3">
                      {item.rooms?.room_name || 'Chưa có'}
                    </td>
                    <td className="border p-3">
                      {item.quantity} {item.unit}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="bg-gradient-to-br from-blue-700 to-cyan-500 rounded-2xl shadow p-6 text-white">
          <h2 className="text-2xl font-bold">
            Khoa Công nghệ Thông tin
          </h2>

          <p className="mt-4 text-blue-100">
            Hệ thống hỗ trợ quản lý thiết bị, phòng kho, nhập kho,
            xuất kho, mượn trả và báo hỏng thiết bị.
          </p>

          <div className="mt-8 space-y-4">
            <div className="bg-white/15 rounded-xl p-4">
              Quản lý tập trung
            </div>

            <div className="bg-white/15 rounded-xl p-4">
              Theo dõi thiết bị chính xác
            </div>

            <div className="bg-white/15 rounded-xl p-4">
              Hỗ trợ báo cáo đồ án tốt nghiệp
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  )
}
