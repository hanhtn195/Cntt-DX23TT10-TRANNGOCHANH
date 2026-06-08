'use client'

import { useEffect, useState } from 'react'
import UserLayout from '@/components/UserLayout'
import { supabase } from '@/lib/supabaseClient'

export default function UserDevicesPage() {
  const [devices, setDevices] = useState([])
  const [selectedDevice, setSelectedDevice] = useState(null)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadDevices()
  }, [])

  async function loadDevices() {
    setLoading(true)

    const { data, error } = await supabase
      .from('devices')
      .select('*, categories(category_name), rooms(room_name)')
      .order('id', { ascending: false })

    setLoading(false)

    if (error) {
      alert('Lỗi tải thiết bị: ' + error.message)
      return
    }

    setDevices(data || [])
  }

  const categories = Array.from(
    new Set(
      devices
        .map((item) => item.categories?.category_name)
        .filter(Boolean)
    )
  )

  const filteredDevices = devices.filter((item) => {
    const keyword = search.toLowerCase()

    const matchSearch =
      item.device_code?.toLowerCase().includes(keyword) ||
      item.device_name?.toLowerCase().includes(keyword) ||
      item.description?.toLowerCase().includes(keyword)

    const matchStatus =
      statusFilter === '' || item.status === statusFilter

    const matchCategory =
      categoryFilter === '' || item.categories?.category_name === categoryFilter

    return matchSearch && matchStatus && matchCategory
  })

  const totalAvailable = devices.filter((item) => item.status === 'Còn sử dụng').length
  const totalBorrowed = devices.filter((item) => item.status === 'Đang mượn').length
  const totalBroken = devices.filter((item) => item.status === 'Đã hỏng').length

  return (
    <UserLayout>
      <section className="relative overflow-hidden rounded-[32px] bg-gradient-to-br from-slate-950 via-blue-900 to-cyan-600 text-white p-8 shadow-xl mb-8">
        <div className="absolute -right-10 -top-12 w-64 h-64 bg-cyan-300/30 rounded-full blur-3xl" />
        <div className="absolute left-10 bottom-0 w-48 h-48 bg-blue-400/20 rounded-full blur-2xl" />

        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-3xl">
            <p className="text-sm uppercase tracking-[0.2em] text-cyan-300">
              Cổng tra cứu thiết bị CNTT
            </p>
            <h1 className="mt-4 text-4xl font-black tracking-tight">
              Tìm thiết bị nhanh, xem trạng thái rõ ràng
            </h1>
            <p className="mt-4 max-w-2xl text-slate-300 leading-relaxed">
              Tra cứu thiết bị theo mã, tên, danh mục, phòng kho và tình trạng.
              Bấm “Xem chi tiết” để xem đầy đủ thông tin trước khi gửi yêu cầu mượn.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <HeroStat label="Còn sử dụng" value={totalAvailable} icon="💻" />
            <HeroStat label="Đang mượn" value={totalBorrowed} icon="📦" />
            <HeroStat label="Đã hỏng" value={totalBroken} icon="⚠️" />
          </div>
        </div>
      </section>

      <section className="bg-white/90 backdrop-blur rounded-3xl shadow-sm border border-white p-6 mb-8">
        <div className="grid gap-4 lg:grid-cols-[1.8fr_1fr_1fr] xl:grid-cols-[2fr_1fr_1fr]">
          <input
            type="text"
            placeholder="Tìm kiếm thiết bị..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-3xl border border-slate-300 bg-slate-50 px-5 py-4 text-slate-900 focus:border-blue-600 focus:outline-none"
          />

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="w-full rounded-3xl border border-slate-300 bg-slate-50 px-5 py-4 text-slate-900 focus:border-blue-600 focus:outline-none"
          >
            <option value="">Tất cả danh mục</option>
            {categories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full rounded-3xl border border-slate-300 bg-slate-50 px-5 py-4 text-slate-900 focus:border-blue-600 focus:outline-none"
          >
            <option value="">Tất cả tình trạng</option>
            <option value="Còn sử dụng">Còn sử dụng</option>
            <option value="Đang mượn">Đang mượn</option>
            <option value="Đang sửa chữa">Đang sửa chữa</option>
            <option value="Đã hỏng">Đã hỏng</option>
            <option value="Đã thanh lý">Đã thanh lý</option>
          </select>
        </div>

        <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-slate-600 font-semibold">
            Tìm thấy {filteredDevices.length} thiết bị phù hợp.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearch('')
              setStatusFilter('')
              setCategoryFilter('')
            }}
            className="self-start rounded-2xl bg-slate-950 px-5 py-3 text-sm font-bold text-white hover:bg-blue-700 transition"
          >
            Xóa bộ lọc
          </button>
        </div>
      </section>

      {loading ? (
        <section className="rounded-3xl bg-white p-8 shadow-sm text-center text-slate-500">
          <p className="text-xl font-semibold">Đang tải thiết bị...</p>
        </section>
      ) : (
        <section className="grid gap-6 xl:grid-cols-3">
          {filteredDevices.map((item) => (
            <DeviceCard key={item.id} item={item} onDetail={() => setSelectedDevice(item)} />
          ))}

          {filteredDevices.length === 0 && (
            <div className="xl:col-span-3 rounded-3xl bg-white p-10 text-center shadow-sm">
              <div className="text-6xl mb-4">🔍</div>
              <h3 className="text-2xl font-black text-slate-900">Không tìm thấy thiết bị</h3>
              <p className="mt-2 text-slate-500">
                Thử đổi từ khóa hoặc bỏ bộ lọc danh mục/tình trạng.
              </p>
            </div>
          )}
        </section>
      )}

      {selectedDevice && (
        <DeviceDetailModal device={selectedDevice} onClose={() => setSelectedDevice(null)} />
      )}
    </UserLayout>
  )
}

function DeviceCard({ item, onDetail }) {
  return (
    <div className="group rounded-3xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-2xl relative overflow-hidden">
      <div className="absolute -right-8 -top-8 h-28 w-28 rounded-full bg-blue-100 transition group-hover:bg-blue-200" />
      <div className="relative flex items-start justify-between gap-4">
        <div className="flex h-16 w-16 items-center justify-center overflow-hidden rounded-3xl bg-gradient-to-br from-blue-600 to-cyan-400 text-4xl shadow-lg">
          {item.image_url ? (
            <img
              src={item.image_url}
              alt={item.device_name}
              className="h-full w-full object-cover"
            />
          ) : (
            getDeviceIcon(item.categories?.category_name)
          )}
        </div>
        <StatusBadge status={item.status} />
      </div>

      <div className="mt-5">
        <p className="text-sm font-bold text-slate-500">{item.device_code}</p>
        <h2 className="mt-2 text-xl font-black text-slate-900">{item.device_name}</h2>
        <p className="mt-3 text-slate-500">
          {item.description || 'Thiết bị phục vụ học tập, thực hành và giảng dạy tại khoa.'}
        </p>
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        <InfoBox label="Danh mục" value={item.categories?.category_name || 'Chưa có'} />
        <InfoBox label="Phòng/Kho" value={item.rooms?.room_name || 'Chưa có'} />
        <InfoBox label="Số lượng" value={`${item.quantity ?? 0} ${item.unit || ''}`} />
        <InfoBox label="Tình trạng" value={item.status} />
      </div>

      <button
        type="button"
        onClick={onDetail}
        className="mt-6 w-full rounded-3xl bg-slate-950 py-3 text-sm font-bold text-white hover:bg-blue-700 transition"
      >
        Xem chi tiết
      </button>
    </div>
  )
}

function DeviceDetailModal({ device, onClose }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4">
      <div className="w-full max-w-5xl overflow-hidden rounded-3xl bg-slate-900 shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-700 px-6 py-5">
          <div>
            <h2 className="text-2xl font-bold text-white">Chi tiết thiết bị</h2>
            <p className="mt-1 text-sm text-slate-400">{device.device_code} • {device.device_name}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-3xl bg-slate-800 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-700 transition"
          >
            Đóng
          </button>
        </div>

        <div className="grid gap-6 p-6 xl:grid-cols-[1.2fr_0.8fr]">
          <div className="space-y-6">
            {device.image_url && (
              <div className="overflow-hidden rounded-3xl border border-slate-700 bg-slate-950">
                <img
                  src={device.image_url}
                  alt={device.device_name}
                  className="h-72 w-full object-cover"
                />
              </div>
            )}
            <div className="rounded-3xl border border-slate-700 bg-slate-950 p-6">
              <div className="flex items-center gap-4">
                <div className="flex h-16 w-16 items-center justify-center rounded-3xl bg-gradient-to-br from-blue-600 to-cyan-400 text-4xl">
                  {getDeviceIcon(device.categories?.category_name)}
                </div>
                <div>
                  <p className="text-sm uppercase tracking-[0.18em] text-slate-400">Danh mục</p>
                  <h3 className="text-xl font-bold text-white">{device.categories?.category_name || 'Chưa có'}</h3>
                </div>
              </div>

              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                <SmallDetail label="Phòng/Kho" value={device.rooms?.room_name || 'Chưa có'} />
                <SmallDetail label="Tình trạng" value={<StatusBadge status={device.status} />} />
                <SmallDetail label="Số lượng" value={`${device.quantity ?? 0} ${device.unit || ''}`} />
                <SmallDetail label="Đơn vị" value={device.unit || 'Chưa có'} />
              </div>
            </div>

            <div className="rounded-3xl border border-slate-700 bg-slate-950 p-6">
              <h3 className="text-xl font-bold text-white">Mô tả thiết bị</h3>
              <p className="mt-4 text-slate-300 leading-relaxed">
                {device.description || 'Thiết bị được quản lý trong kho của Khoa Công nghệ Thông tin - Đại học Trà Vinh. Người dùng có thể tra cứu thông tin và gửi yêu cầu mượn khi thiết bị còn khả dụng.'}
              </p>
            </div>
          </div>

          <div className="space-y-6">
            <div className="rounded-3xl border border-slate-700 bg-slate-950 p-6">
              <div className="flex items-center gap-4">
                <span className="text-4xl">{device.status === 'Còn sử dụng' ? '🚀' : '⚠️'}</span>
                <div>
                  <p className="text-sm uppercase tracking-[0.18em] text-slate-400">Khả năng mượn</p>
                  <p className="mt-3 text-white">
                    {device.status === 'Còn sử dụng' && Number(device.quantity) > 0
                      ? 'Thiết bị hiện còn trong kho. Bạn có thể gửi yêu cầu mượn ở mục Mượn thiết bị.'
                      : 'Thiết bị hiện chưa sẵn sàng để mượn. Vui lòng chọn thiết bị khác hoặc liên hệ Admin.'}
                  </p>
                </div>
              </div>
            </div>

            <div className="rounded-3xl border border-slate-700 bg-slate-950 p-6 text-center">
              <button className="w-full rounded-3xl bg-cyan-500 px-5 py-4 text-sm font-bold text-slate-950 hover:bg-cyan-400 transition">
                Gửi yêu cầu mượn
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function SmallDetail({ label, value }) {
  return (
    <div className="rounded-3xl bg-slate-900 p-4 text-white">
      <p className="text-sm text-slate-400">{label}</p>
      <p className="mt-2 font-semibold">{value}</p>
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

  if (status === 'Đã thanh lý') {
    className = 'bg-gray-100 text-gray-700'
  }

  return (
    <span className={`${className} inline-flex rounded-full px-3 py-1 text-xs font-semibold`}>
      {status}
    </span>
  )
}

function HeroStat({ label, value, icon }) {
  return (
    <div className="rounded-3xl border border-slate-700 bg-slate-950 p-5 text-white">
      <div className="flex items-center gap-3 text-3xl">{icon}</div>
      <p className="mt-4 text-3xl font-bold">{value}</p>
      <p className="mt-2 text-sm text-slate-400">{label}</p>
    </div>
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

function InfoBox({ label, value }) {
  return (
    <div className="bg-slate-50 rounded-2xl p-3">
      <p className="text-xs text-gray-400">{label}</p>
      <p className="font-bold text-slate-800 mt-1 truncate">{value}</p>
    </div>
  )
}

function DetailBox({ title, value, icon }) {
  return (
    <div className="rounded-3xl border border-slate-700 bg-slate-950 p-5 text-white">
      <div className="flex items-center gap-3 text-2xl">{icon}</div>
      <p className="mt-4 text-sm text-slate-400">{title}</p>
      <p className="mt-2 text-lg font-semibold">{value}</p>
    </div>
  )
}

function MiniBox({ title, value }) {
  return (
    <div className="rounded-3xl border border-slate-700 bg-slate-950 p-5 text-white">
      <p className="text-sm text-slate-400">{title}</p>
      <p className="mt-3 text-3xl font-bold">{value}</p>
    </div>
  )
}
