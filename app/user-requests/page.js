'use client'

import { useEffect, useState } from 'react'
import UserLayout from '@/components/UserLayout'
import { supabase } from '@/lib/supabaseClient'

export default function UserRequestsPage() {
  const [requests, setRequests] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadRequests()
  }, [])

  async function loadRequests() {
    const { data: userData } = await supabase.auth.getUser()

    if (!userData.user) {
      setLoading(false)
      return
    }

    const { data, error } = await supabase
      .from('borrow_requests')
      .select(`
        *,
        borrow_details(
          id,
          quantity,
          note,
          devices(
            device_code,
            device_name,
            unit,
            categories(category_name),
            rooms(room_name)
          )
        )
      `)
      .eq('user_id', userData.user.id)
      .order('created_at', { ascending: false })

    if (error) {
      alert('Lỗi tải lịch sử yêu cầu: ' + error.message)
      setLoading(false)
      return
    }

    setRequests(data || [])
    setLoading(false)
  }

  return (
    <UserLayout>
      <section className="relative overflow-hidden rounded-[32px] bg-gradient-to-br from-slate-950 via-blue-900 to-cyan-600 text-white p-8 shadow-xl mb-8">
        <div className="absolute -right-10 -top-10 w-64 h-64 bg-cyan-300/30 rounded-full blur-3xl" />

        <div className="relative">
          <span className="bg-white/15 px-4 py-2 rounded-full text-sm font-bold">
            Lịch sử mượn thiết bị
          </span>

          <h1 className="text-4xl font-black mt-5">
            Theo dõi yêu cầu của bạn
          </h1>

          <p className="text-blue-100 mt-3 max-w-2xl">
            Xem trạng thái yêu cầu mượn thiết bị: chờ duyệt, đã duyệt, từ chối hoặc đã trả.
          </p>
        </div>
      </section>

      <section className="bg-white rounded-3xl shadow-sm border border-white p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-black text-slate-900">
              Danh sách yêu cầu
            </h2>

            <p className="text-gray-500 mt-1">
              Tổng số yêu cầu: {requests.length}
            </p>
          </div>

          <button
            onClick={loadRequests}
            className="bg-blue-700 text-white px-5 py-3 rounded-2xl font-bold hover:bg-blue-800"
          >
            Tải lại
          </button>
        </div>

        {loading ? (
          <div className="text-center p-10 text-gray-500">
            Đang tải dữ liệu...
          </div>
        ) : (
          <div className="space-y-5">
            {requests.map((item) => (
              <div
                key={item.id}
                className="border border-gray-100 rounded-3xl p-5 bg-gradient-to-br from-white to-slate-50"
              >
                <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                  <div>
                    <h3 className="text-xl font-black text-slate-900">
                      Phiếu mượn #{item.id}
                    </h3>

                    <p className="text-gray-500 mt-1">
                      Ngày gửi: {new Date(item.created_at).toLocaleString('vi-VN')}
                    </p>

                    <p className="text-gray-500">
                      Dự kiến trả: {item.expected_return_date || 'Chưa có'}
                    </p>
                  </div>

                  <StatusBadge status={item.status} />
                </div>

                <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-4">
                  {item.borrow_details?.map((detail) => (
                    <div
                      key={detail.id}
                      className="bg-white border border-gray-100 rounded-2xl p-4"
                    >
                      <p className="font-black text-slate-900">
                        {detail.devices?.device_name}
                      </p>

                      <p className="text-sm text-gray-500 mt-1">
                        Mã: {detail.devices?.device_code}
                      </p>

                      <p className="text-sm text-gray-500">
                        Phòng: {detail.devices?.rooms?.room_name || 'Chưa có'}
                      </p>

                      <p className="text-sm font-bold text-blue-700 mt-2">
                        Số lượng: {detail.quantity} {detail.devices?.unit}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="mt-5 bg-slate-50 rounded-2xl p-4">
                  <p className="text-sm text-gray-500">
                    Lý do mượn
                  </p>

                  <p className="font-medium text-slate-800 mt-1">
                    {item.reason}
                  </p>
                </div>

                {item.admin_note && (
                  <div className="mt-4 bg-yellow-50 border border-yellow-100 rounded-2xl p-4">
                    <p className="text-sm text-yellow-700 font-bold">
                      Phản hồi từ Admin
                    </p>

                    <p className="text-yellow-800 mt-1">
                      {item.admin_note}
                    </p>
                  </div>
                )}
              </div>
            ))}

            {requests.length === 0 && (
              <div className="text-center p-10">
                <div className="text-6xl mb-4">
                  📭
                </div>

                <h3 className="text-2xl font-black text-slate-900">
                  Bạn chưa có yêu cầu nào
                </h3>

                <p className="text-gray-500 mt-2">
                  Hãy vào mục "Mượn thiết bị" để gửi yêu cầu đầu tiên.
                </p>
              </div>
            )}
          </div>
        )}
      </section>
    </UserLayout>
  )
}

function StatusBadge({ status }) {
  let className = 'bg-gray-100 text-gray-700'

  if (status === 'Chờ duyệt') {
    className = 'bg-yellow-100 text-yellow-700'
  }

  if (status === 'Đã duyệt') {
    className = 'bg-green-100 text-green-700'
  }

  if (status === 'Từ chối') {
    className = 'bg-red-100 text-red-700'
  }

  if (status === 'Đang mượn') {
    className = 'bg-blue-100 text-blue-700'
  }

  if (status === 'Đã trả') {
    className = 'bg-slate-100 text-slate-700'
  }

  return (
    <span className={`${className} px-4 py-2 rounded-full text-sm font-black`}>
      {status}
    </span>
  )
}
