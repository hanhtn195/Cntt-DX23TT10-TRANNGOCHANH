'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import UserLayout from '@/components/UserLayout'
import { supabase } from '@/lib/supabaseClient'

export default function UserBorrowPage() {
  const router = useRouter()

  const [devices, setDevices] = useState([])
  const [selectedDeviceId, setSelectedDeviceId] = useState('')
  const [quantity, setQuantity] = useState(1)
  const [expectedReturnDate, setExpectedReturnDate] = useState('')
  const [reason, setReason] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    loadDevices()
  }, [])

  async function loadDevices() {
    const { data, error } = await supabase
      .from('devices')
      .select('*, categories(category_name), rooms(room_name)')
      .eq('status', 'Còn sử dụng')
      .gt('quantity', 0)
      .order('device_name', { ascending: true })

    if (error) {
      alert('Lỗi tải thiết bị: ' + error.message)
      return
    }

    setDevices(data || [])
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setMessage('')

    if (!selectedDeviceId) {
      setMessage('Vui lòng chọn thiết bị cần mượn.')
      return
    }

    if (!expectedReturnDate) {
      setMessage('Vui lòng chọn ngày dự kiến trả.')
      return
    }

    const selectedDevice = devices.find(
      (item) => item.id === Number(selectedDeviceId)
    )

    if (!selectedDevice) {
      setMessage('Thiết bị không hợp lệ.')
      return
    }

    if (Number(quantity) <= 0) {
      setMessage('Số lượng mượn phải lớn hơn 0.')
      return
    }

    if (Number(quantity) > selectedDevice.quantity) {
      setMessage(`Số lượng trong kho chỉ còn ${selectedDevice.quantity} ${selectedDevice.unit}.`)
      return
    }

    setLoading(true)

    const { data: userData } = await supabase.auth.getUser()

    if (!userData.user) {
      setLoading(false)
      router.push('/login')
      return
    }

    const { data: requestData, error: requestError } = await supabase
      .from('borrow_requests')
      .insert([
        {
          user_id: userData.user.id,
          expected_return_date: expectedReturnDate,
          reason,
          status: 'Chờ duyệt'
        }
      ])
      .select()
      .single()

    if (requestError) {
      setLoading(false)
      setMessage('Lỗi tạo yêu cầu: ' + requestError.message)
      return
    }

    const { error: detailError } = await supabase
      .from('borrow_details')
      .insert([
        {
          borrow_request_id: requestData.id,
          device_id: Number(selectedDeviceId),
          quantity: Number(quantity),
          note: reason
        }
      ])

    setLoading(false)

    if (detailError) {
      setMessage('Lỗi lưu chi tiết yêu cầu: ' + detailError.message)
      return
    }

    alert('Gửi yêu cầu mượn thiết bị thành công. Vui lòng chờ Admin duyệt.')
    router.push('/user-requests')
  }

  const selectedDevice = devices.find(
    (item) => item.id === Number(selectedDeviceId)
  )

  return (
    <UserLayout>
      <section className="relative overflow-hidden rounded-[32px] bg-gradient-to-br from-blue-700 via-sky-500 to-cyan-400 text-white p-8 shadow-xl mb-8">
        <div className="absolute -right-10 -top-10 w-64 h-64 bg-white/20 rounded-full blur-3xl" />

        <div className="relative">
          <span className="bg-white/20 px-4 py-2 rounded-full text-sm font-bold">
            Gửi yêu cầu mượn thiết bị
          </span>

          <h1 className="text-4xl font-black mt-5">
            Mượn thiết bị phục vụ học tập / giảng dạy
          </h1>

          <p className="text-blue-50 mt-3 max-w-2xl">
            Chọn thiết bị trong kho, nhập số lượng, ngày dự kiến trả và lý do mượn.
            Yêu cầu sẽ được gửi đến Admin để xét duyệt.
          </p>
        </div>
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-2 bg-white rounded-3xl shadow-sm border border-white p-6"
        >
          <h2 className="text-2xl font-black text-slate-900 mb-5">
            Thông tin yêu cầu
          </h2>

          <div className="space-y-5">
            <div>
              <label className="block font-bold text-gray-700 mb-2">
                Chọn thiết bị
              </label>

              <select
                className="w-full border border-gray-200 bg-slate-50 rounded-2xl px-5 py-4 focus:bg-white focus:border-blue-600"
                value={selectedDeviceId}
                onChange={(e) => setSelectedDeviceId(e.target.value)}
                required
              >
                <option value="">-- Chọn thiết bị --</option>
                {devices.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.device_code} - {item.device_name} - còn {item.quantity} {item.unit}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-bold text-gray-700 mb-2">
                Số lượng mượn
              </label>

              <input
                className="w-full border border-gray-200 bg-slate-50 rounded-2xl px-5 py-4 focus:bg-white focus:border-blue-600"
                type="number"
                min="1"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                required
              />
            </div>

            <div>
              <label className="block font-bold text-gray-700 mb-2">
                Ngày dự kiến trả
              </label>

              <input
                className="w-full border border-gray-200 bg-slate-50 rounded-2xl px-5 py-4 focus:bg-white focus:border-blue-600"
                type="date"
                value={expectedReturnDate}
                onChange={(e) => setExpectedReturnDate(e.target.value)}
                required
              />
            </div>

            <div>
              <label className="block font-bold text-gray-700 mb-2">
                Lý do mượn
              </label>

              <textarea
                className="w-full border border-gray-200 bg-slate-50 rounded-2xl px-5 py-4 focus:bg-white focus:border-blue-600"
                rows="4"
                placeholder="Ví dụ: Mượn máy chiếu phục vụ buổi thuyết trình..."
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                required
              />
            </div>
          </div>

          {message && (
            <div className="mt-5 bg-red-50 border border-red-200 text-red-700 rounded-2xl p-4">
              {message}
            </div>
          )}

          <button
            disabled={loading}
            className="mt-6 w-full bg-slate-950 text-white py-4 rounded-2xl font-bold hover:bg-blue-700 disabled:bg-gray-400"
          >
            {loading ? 'Đang gửi yêu cầu...' : 'Gửi yêu cầu mượn'}
          </button>
        </form>

        <aside className="bg-slate-950 text-white rounded-3xl shadow-xl p-6 h-fit">
          <div className="text-5xl mb-4">
            📦
          </div>

          <h3 className="text-2xl font-black">
            Thiết bị đang chọn
          </h3>

          {selectedDevice ? (
            <div className="mt-5 space-y-4">
              <Info label="Mã thiết bị" value={selectedDevice.device_code} />
              <Info label="Tên thiết bị" value={selectedDevice.device_name} />
              <Info label="Danh mục" value={selectedDevice.categories?.category_name || 'Chưa có'} />
              <Info label="Phòng/Kho" value={selectedDevice.rooms?.room_name || 'Chưa có'} />
              <Info label="Số lượng còn" value={`${selectedDevice.quantity} ${selectedDevice.unit}`} />
              <Info label="Tình trạng" value={selectedDevice.status} />
            </div>
          ) : (
            <p className="text-slate-300 mt-4">
              Chưa chọn thiết bị nào. Vui lòng chọn thiết bị ở form bên trái.
            </p>
          )}
        </aside>
      </section>
    </UserLayout>
  )
}

function Info({ label, value }) {
  return (
    <div className="bg-white/10 rounded-2xl p-4">
      <p className="text-xs text-blue-200">
        {label}
      </p>

      <p className="font-bold mt-1">
        {value}
      </p>
    </div>
  )
}
