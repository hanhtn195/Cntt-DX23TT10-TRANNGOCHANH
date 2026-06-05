'use client'

import { useEffect, useState } from 'react'
import UserLayout from '@/components/UserLayout'
import { supabase } from '@/lib/supabaseClient'

export default function UserDevicesPage() {
  const [devices, setDevices] = useState([])
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')

  useEffect(() => {
    loadDevices()
  }, [])

  async function loadDevices() {
    const { data } = await supabase
      .from('devices')
      .select('*, categories(category_name), rooms(room_name)')
      .order('id', { ascending: false })

    setDevices(data || [])
  }

  const filteredDevices = devices.filter((item) => {
    const keyword = search.toLowerCase()

    const matchSearch =
      item.device_code.toLowerCase().includes(keyword) ||
      item.device_name.toLowerCase().includes(keyword)

    const matchStatus =
      statusFilter === '' || item.status === statusFilter

    return matchSearch && matchStatus
  })

  return (
    <UserLayout>
      <section className="relative overflow-hidden rounded-[32px] bg-gradient-to-br from-slate-950 via-blue-900 to-cyan-600 text-white p-8 shadow-xl mb-8">
        <div className="absolute -right-10 -top-12 w-64 h-64 bg-cyan-300/30 rounded-full blur-3xl" />
        <div className="absolute left-10 bottom-0 w-48 h-48 bg-blue-400/20 rounded-full blur-2xl" />

        <div className="relative flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div>
            <span className="bg-white/15 px-4 py-2 rounded-full text-sm font-bold">
              Tra cứu kho thiết bị
            </span>

            <h1 className="text-4xl font-black mt-5">
              Danh sách thiết bị
            </h1>

            <p className="text-blue-100 mt-3 max-w-2xl">
              Tìm kiếm thiết bị theo mã, tên thiết bị, phòng kho và tình trạng sử dụng.
            </p>
          </div>

          <div className="bg-white/15 backdrop-blur rounded-3xl p-5 min-w-56">
            <p className="text-blue-100">
              Tổng kết quả
            </p>

            <h2 className="text-5xl font-black">
              {filteredDevices.length}
            </h2>
          </div>
        </div>
      </section>

      <section className="bg-white/90 backdrop-blur rounded-3xl shadow-sm border border-white p-6 mb-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <input
            className="md:col-span-2 border border-gray-200 bg-slate-50 rounded-2xl px-5 py-4 focus:bg-white focus:border-blue-600"
            placeholder="Tìm theo mã hoặc tên thiết bị..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <select
            className="border border-gray-200 bg-slate-50 rounded-2xl px-5 py-4 focus:bg-white focus:border-blue-600"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="">Tất cả tình trạng</option>
            <option value="Còn sử dụng">Còn sử dụng</option>
            <option value="Đang mượn">Đang mượn</option>
            <option value="Đang sửa chữa">Đang sửa chữa</option>
            <option value="Đã hỏng">Đã hỏng</option>
            <option value="Đã thanh lý">Đã thanh lý</option>
          </select>
        </div>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {filteredDevices.map((item) => (
          <div
            key={item.id}
            className="group bg-white rounded-3xl shadow-sm border border-white p-6 hover:-translate-y-1 hover:shadow-2xl transition overflow-hidden relative"
          >
            <div className="absolute -right-8 -top-8 w-28 h-28 bg-blue-100 rounded-full group-hover:bg-blue-200 transition" />

            <div className="relative flex items-start justify-between">
              <div className="w-16 h-16 rounded-3xl bg-gradient-to-br from-blue-600 to-cyan-400 flex items-center justify-center text-4xl shadow-lg">
                {getDeviceIcon(item.categories?.category_name)}
              </div>

              <StatusBadge status={item.status} />
            </div>

            <div className="relative mt-5">
              <p className="text-sm text-gray-400 font-bold">
                {item.device_code}
              </p>

              <h2 className="text-xl font-black text-slate-900 mt-1">
                {item.device_name}
              </h2>

              <p className="text-gray-500 mt-2">
                {item.description || 'Chưa có mô tả thiết bị'}
              </p>
            </div>

            <div className="relative grid grid-cols-2 gap-3 mt-6">
              <InfoBox label="Danh mục" value={item.categories?.category_name || 'Chưa có'} />
              <InfoBox label="Phòng/Kho" value={item.rooms?.room_name || 'Chưa có'} />
              <InfoBox label="Số lượng" value={`${item.quantity} ${item.unit}`} />
              <InfoBox label="Tình trạng" value={item.status} />
            </div>

            <button className="relative mt-6 w-full bg-slate-950 text-white py-3 rounded-2xl font-bold hover:bg-blue-700 transition">
              Xem chi tiết
            </button>
          </div>
        ))}

        {filteredDevices.length === 0 && (
          <div className="md:col-span-2 xl:col-span-3 bg-white rounded-3xl shadow p-10 text-center">
            <div className="text-6xl mb-4">
              🔍
            </div>

            <h3 className="text-2xl font-black text-slate-900">
              Không tìm thấy thiết bị
            </h3>

            <p className="text-gray-500 mt-2">
              Thử đổi từ khóa tìm kiếm hoặc bỏ bộ lọc tình trạng.
            </p>
          </div>
        )}
      </section>
    </UserLayout>
  )
}

function InfoBox({ label, value }) {
  return (
    <div className="bg-slate-50 rounded-2xl p-3">
      <p className="text-xs text-gray-400">
        {label}
      </p>

      <p className="font-bold text-slate-800 mt-1 truncate">
        {value}
      </p>
    </div>
  )
}

function StatusBadge({ status }) {
  let className = 'bg-blue-50 text-blue-700'

  if (status === 'Còn sử dụng') {
    className = 'bg-green-50 text-green-700'
  }

  if (status === 'Đã hỏng') {
    className = 'bg-red-50 text-red-700'
  }

  if (status === 'Đang mượn') {
    className = 'bg-orange-50 text-orange-700'
  }

  if (status === 'Đang sửa chữa') {
    className = 'bg-purple-50 text-purple-700'
  }

  return (
    <span className={`${className} px-3 py-1 rounded-full text-xs font-black`}>
      {status}
    </span>
  )
}

function getDeviceIcon(categoryName) {
  if (!categoryName) {
    return '📦'
  }

  const name = categoryName.toLowerCase()

  if (name.includes('máy tính')) {
    return '💻'
  }

  if (name.includes('laptop')) {
    return '🖥️'
  }

  if (name.includes('chiếu')) {
    return '📽️'
  }

  if (name.includes('mạng')) {
    return '🌐'
  }

  if (name.includes('kiện')) {
    return '⌨️'
  }

  return '📦'
}
