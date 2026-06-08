'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import UserLayout from '@/components/UserLayout'
import { supabase } from '@/lib/supabaseClient'

export default function UserDashboardPage() {
  const [totalDevices, setTotalDevices] = useState(0)
  const [availableDevices, setAvailableDevices] = useState(0)
  const [brokenDevices, setBrokenDevices] = useState(0)
  const [latestDevices, setLatestDevices] = useState([])

  useEffect(() => {
    loadData()
  }, [])

  async function loadData() {
    const { count: total } = await supabase
      .from('devices')
      .select('*', { count: 'exact', head: true })

    const { count: available } = await supabase
      .from('devices')
      .select('*', { count: 'exact', head: true })
      .eq('status', 'Còn sử dụng')

    const { count: broken } = await supabase
      .from('devices')
      .select('*', { count: 'exact', head: true })
      .eq('status', 'Đã hỏng')

    const { data } = await supabase
      .from('devices')
      .select('*, categories(category_name), rooms(room_name)')
      .order('created_at', { ascending: false })
      .limit(4)

    setTotalDevices(total || 0)
    setAvailableDevices(available || 0)
    setBrokenDevices(broken || 0)
    setLatestDevices(data || [])
  }

  return (
    <UserLayout>
      <section className="relative overflow-hidden rounded-[32px] bg-gradient-to-br from-blue-700 via-sky-500 to-cyan-400 text-white p-8 md:p-10 shadow-2xl shadow-blue-500/20">
        <div className="absolute -right-10 -top-16 w-72 h-72 bg-white/20 rounded-full blur-3xl" />
        <div className="absolute right-20 bottom-0 w-52 h-52 bg-blue-900/20 rounded-full blur-2xl" />

        <div className="relative grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
          <div>
            <span className="inline-flex bg-white/20 backdrop-blur px-4 py-2 rounded-full text-sm font-semibold mb-5">
              Hệ thống quản lý kho thiết bị
            </span>

            <h1 className="text-4xl md:text-5xl font-black leading-tight">
              Tra cứu thiết bị nhanh chóng, dễ dàng
            </h1>

            <p className="mt-5 text-blue-50 max-w-xl text-lg">
              Người dùng có thể xem danh sách thiết bị, kiểm tra tình trạng,
              phòng lưu trữ và gửi yêu cầu mượn thiết bị khi cần.
            </p>

            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                href="/user-devices"
                className="bg-white text-blue-700 px-6 py-3 rounded-2xl font-bold shadow hover:scale-105 transition"
              >
                Xem thiết bị ngay
              </Link>

              <button className="bg-blue-950/30 border border-white/30 px-6 py-3 rounded-2xl font-bold">
                Khoa CNTT TVU
              </button>
            </div>
          </div>

          <div className="relative h-80 hidden lg:block">
            <div className="absolute right-0 top-4 w-72 h-72 bg-white/20 rounded-[40px] rotate-6" />

            <div className="absolute right-10 top-0 w-72 bg-white rounded-[32px] p-6 shadow-2xl text-slate-900 animate-float-card">
              <div className="flex items-center justify-between">
                <div className="w-14 h-14 rounded-2xl bg-blue-100 flex items-center justify-center text-3xl">
                  💻
                </div>

                <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-sm font-bold">
                  Còn dùng
                </span>
              </div>

              <h3 className="text-xl font-black mt-5">
                Máy tính phòng Lab
              </h3>

              <p className="text-gray-500 mt-2">
                Kiểm tra thiết bị theo mã, phòng và tình trạng thực tế.
              </p>

              <div className="grid grid-cols-3 gap-3 mt-5">
                <div className="bg-slate-100 rounded-2xl p-3 text-center">
                  <p className="font-black text-blue-700">
                    {totalDevices}
                  </p>
                  <p className="text-xs text-gray-500">
                    Tổng
                  </p>
                </div>

                <div className="bg-slate-100 rounded-2xl p-3 text-center">
                  <p className="font-black text-green-700">
                    {availableDevices}
                  </p>
                  <p className="text-xs text-gray-500">
                    Tốt
                  </p>
                </div>

                <div className="bg-slate-100 rounded-2xl p-3 text-center">
                  <p className="font-black text-red-700">
                    {brokenDevices}
                  </p>
                  <p className="text-xs text-gray-500">
                    Hỏng
                  </p>
                </div>
              </div>
            </div>

            <div className="absolute left-8 bottom-6 bg-white/90 text-slate-900 rounded-3xl p-5 shadow-xl animate-bounce-slow">
              <div className="text-4xl mb-2">
                📦
              </div>
              <p className="font-black">
                Kho thiết bị
              </p>
              <p className="text-sm text-gray-500">
                Quản lý tập trung
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-3 gap-5 mt-8">
        <StatCard
          title="Tổng thiết bị"
          value={totalDevices}
          icon="📦"
          color="from-blue-600 to-blue-400"
        />

        <StatCard
          title="Còn sử dụng"
          value={availableDevices}
          icon="✅"
          color="from-green-600 to-emerald-400"
        />

        <StatCard
          title="Thiết bị hỏng"
          value={brokenDevices}
          icon="🛠️"
          color="from-red-600 to-orange-400"
        />
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-8">
        <div className="lg:col-span-2 bg-white/90 backdrop-blur rounded-3xl shadow-sm border border-white p-6">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="text-2xl font-black text-slate-900">
                Thiết bị mới cập nhật
              </h3>
              <p className="text-gray-500 mt-1">
                Danh sách thiết bị vừa được thêm vào hệ thống
              </p>
            </div>

            <Link
              href="/user-devices"
              className="text-blue-700 font-bold hover:underline"
            >
              Xem tất cả
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {latestDevices.map((item) => (
              <div
                key={item.id}
                className="border border-gray-100 rounded-3xl p-5 hover:shadow-lg transition bg-gradient-to-br from-white to-slate-50"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="w-14 h-14 rounded-2xl bg-blue-100 flex items-center justify-center text-3xl">
                    {getDeviceIcon(item.categories?.category_name)}
                  </div>

                  <span className="text-xs bg-blue-50 text-blue-700 px-3 py-1 rounded-full font-bold">
                    {item.status}
                  </span>
                </div>

                <h4 className="font-black text-lg mt-4 text-slate-900">
                  {item.device_name}
                </h4>

                <p className="text-gray-500 text-sm mt-1">
                  Mã: {item.device_code}
                </p>

                <div className="mt-4 flex items-center justify-between text-sm">
                  <span className="text-gray-500">
                    {item.rooms?.room_name || 'Chưa có phòng'}
                  </span>

                  <span className="font-bold text-blue-700">
                    {item.quantity} {item.unit}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-slate-950 text-white rounded-3xl shadow-xl p-6 relative overflow-hidden">
          <div className="absolute -right-10 -top-10 w-40 h-40 bg-blue-500/40 rounded-full blur-3xl" />

          <h3 className="text-2xl font-black relative">
            Chức năng người dùng
          </h3>

          <div className="mt-6 space-y-4 relative">
            <FeatureItem icon="🔍" title="Tra cứu thiết bị" href="/user-devices" />
            <FeatureItem icon="📍" title="Xem vị trí phòng/kho" href="/user-devices" />
            <FeatureItem icon="📋" title="Theo dõi tình trạng" href="/user-devices" />
            <FeatureItem icon="📨" title="Gửi yêu cầu mượn" href="/user-borrow" />
            <FeatureItem icon="🕘" title="Theo dõi lịch sử yêu cầu" href="/user-requests" />
          </div>

          <div className="mt-8 bg-white/10 rounded-3xl p-5 relative">
            <p className="text-blue-100 text-sm">
              
              Thân Gửi Kho Thiết Bị CNTT Đại Học Trà Vinh, chúng tôi rất vui mừng được chào đón bạn đến với hệ thống quản lý kho thiết bị của chúng tôi. Đây là nơi bạn có thể dễ dàng tra cứu thông tin về các thiết bị, kiểm tra tình trạng và gửi yêu cầu mượn thiết bị khi cần thiết. Chúng tôi hy vọng rằng hệ thống này sẽ giúp bạn tiết kiệm thời gian và nâng cao hiệu quả trong việc sử dụng các thiết bị CNTT tại trường. Nếu bạn có bất kỳ câu hỏi hoặc cần hỗ trợ, đừng ngần ngại liên hệ với chúng tôi. Chúc bạn có trải nghiệm tuyệt vời khi sử dụng hệ thống!
            </p>
          </div>
        </div>
      </section>
    </UserLayout>
  )
}

function StatCard({ title, value, icon, color }) {
  return (
    <div className="bg-white rounded-3xl shadow-sm border border-white p-6 hover:-translate-y-1 hover:shadow-xl transition">
      <div className="flex items-center justify-between">
        <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${color} flex items-center justify-center text-3xl shadow-lg`}>
          {icon}
        </div>

        <span className="text-xs font-bold text-gray-400">
          TVU
        </span>
      </div>

      <p className="text-gray-500 mt-5">
        {title}
      </p>

      <h2 className="text-5xl font-black text-slate-900 mt-2">
        {value}
      </h2>
    </div>
  )
}

function FeatureItem({ icon, title, href }) {
  return (
    <a
      href={href}
      className="flex items-center gap-3 bg-white/10 rounded-2xl p-4 hover:bg-white/20 transition"
    >
      <div className="w-11 h-11 rounded-xl bg-white/15 flex items-center justify-center text-2xl">
        {icon}
      </div>

      <p className="font-bold">
        {title}
      </p>
    </a>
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
