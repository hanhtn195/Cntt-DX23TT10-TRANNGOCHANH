'use client'

import { useEffect, useState } from 'react'
import AdminLayout from '@/components/AdminLayout'
import { supabase } from '@/lib/supabaseClient'

export default function BorrowRequestsPage() {
  const [requests, setRequests] = useState([])
  const [adminNote, setAdminNote] = useState('')

  useEffect(() => {
    loadRequests()
  }, [])

  async function loadRequests() {
    const { data, error } = await supabase
      .from('borrow_requests')
      .select(`
        *,
        profiles!borrow_requests_user_id_profiles_fkey(
          full_name,
          email,
          phone
        ),
        borrow_details(
          id,
          quantity,
          devices(
            id,
            device_code,
            device_name,
            quantity,
            unit,
            rooms(room_name),
            categories(category_name)
          )
        )
      `)
      .order('created_at', { ascending: false })

    if (error) {
      alert('Lỗi tải yêu cầu mượn: ' + error.message)
      return
    }

    setRequests(data || [])
  }

  async function handleApprove(request) {
    const confirmApprove = confirm('Duyệt yêu cầu này? Số lượng thiết bị sẽ bị trừ khỏi kho.')

    if (!confirmApprove) {
      return
    }

    const detail = request.borrow_details?.[0]

    if (!detail) {
      alert('Yêu cầu không có thiết bị.')
      return
    }

    const device = detail.devices
    const borrowQuantity = Number(detail.quantity)

    if (device.quantity < borrowQuantity) {
      alert('Số lượng trong kho không đủ để duyệt yêu cầu này.')
      return
    }

    const newQuantity = device.quantity - borrowQuantity

    const { error: updateDeviceError } = await supabase
      .from('devices')
      .update({
        quantity: newQuantity,
        status: newQuantity === 0 ? 'Đang mượn' : 'Còn sử dụng'
      })
      .eq('id', device.id)

    if (updateDeviceError) {
      alert('Lỗi cập nhật thiết bị: ' + updateDeviceError.message)
      return
    }

    const { data: userData } = await supabase.auth.getUser()

    const { error } = await supabase
      .from('borrow_requests')
      .update({
        status: 'Đã duyệt',
        approved_by: userData.user?.id || null,
        admin_note: adminNote || 'Yêu cầu đã được duyệt.'
      })
      .eq('id', request.id)

    if (error) {
      alert('Lỗi duyệt yêu cầu: ' + error.message)
      return
    }

    setAdminNote('')
    loadRequests()
  }

  async function handleReject(requestId) {
    const confirmReject = confirm('Từ chối yêu cầu này?')

    if (!confirmReject) {
      return
    }

    const { error } = await supabase
      .from('borrow_requests')
      .update({
        status: 'Từ chối',
        admin_note: adminNote || 'Yêu cầu không được duyệt.'
      })
      .eq('id', requestId)

    if (error) {
      alert('Lỗi từ chối yêu cầu: ' + error.message)
      return
    }

    setAdminNote('')
    loadRequests()
  }

  async function handleReturned(request) {
    const confirmReturn = confirm('Xác nhận người dùng đã trả thiết bị? Số lượng sẽ được cộng lại vào kho.')

    if (!confirmReturn) {
      return
    }

    const detail = request.borrow_details?.[0]

    if (!detail) {
      alert('Yêu cầu không có thiết bị.')
      return
    }

    const device = detail.devices
    const returnQuantity = Number(detail.quantity)
    const newQuantity = Number(device.quantity) + returnQuantity

    const { error: deviceError } = await supabase
      .from('devices')
      .update({
        quantity: newQuantity,
        status: 'Còn sử dụng'
      })
      .eq('id', device.id)

    if (deviceError) {
      alert('Lỗi cộng lại thiết bị: ' + deviceError.message)
      return
    }

    const { error } = await supabase
      .from('borrow_requests')
      .update({
        status: 'Đã trả',
        actual_return_date: new Date().toISOString().slice(0, 10),
        admin_note: adminNote || 'Đã xác nhận trả thiết bị.'
      })
      .eq('id', request.id)

    if (error) {
      alert('Lỗi xác nhận trả: ' + error.message)
      return
    }

    setAdminNote('')
    loadRequests()
  }

  return (
    <AdminLayout>
      <div className="mb-6">
        <h1 className="text-3xl font-black text-slate-900">
          Duyệt yêu cầu mượn thiết bị
        </h1>

        <p className="text-gray-500 mt-1">
          Admin kiểm tra, duyệt, từ chối và xác nhận trả thiết bị.
        </p>
      </div>

      <div className="bg-white rounded-3xl shadow p-6 mb-6">
        <label className="block font-bold text-gray-700 mb-2">
          Ghi chú phản hồi cho người dùng
        </label>

        <textarea
          className="w-full border rounded-2xl px-5 py-4"
          rows="3"
          placeholder="Ví dụ: Vui lòng đến phòng kho CNTT để nhận thiết bị..."
          value={adminNote}
          onChange={(e) => setAdminNote(e.target.value)}
        />
      </div>

      <div className="space-y-5">
        {requests.map((item) => (
          <div
            key={item.id}
            className="bg-white rounded-3xl shadow p-6 border border-gray-100"
          >
            <div className="flex flex-col xl:flex-row xl:items-start xl:justify-between gap-5">
              <div>
                <div className="flex items-center gap-3">
                  <h2 className="text-2xl font-black">
                    Phiếu mượn #{item.id}
                  </h2>

                  <StatusBadge status={item.status} />
                </div>

                <p className="text-gray-500 mt-2">
                  Người gửi: <b>{item.profiles?.full_name || 'Không rõ'}</b> - {item.profiles?.email}
                </p>

                <p className="text-gray-500">
                  Ngày gửi: {new Date(item.created_at).toLocaleString('vi-VN')}
                </p>

                <p className="text-gray-500">
                  Dự kiến trả: {item.expected_return_date || 'Chưa có'}
                </p>

                <p className="text-gray-700 mt-3">
                  Lý do: {item.reason}
                </p>
              </div>

              <div className="flex flex-wrap gap-3">
                {item.status === 'Chờ duyệt' && (
                  <>
                    <button
                      onClick={() => handleApprove(item)}
                      className="bg-green-600 text-white px-5 py-3 rounded-2xl font-bold hover:bg-green-700"
                    >
                      Duyệt
                    </button>

                    <button
                      onClick={() => handleReject(item.id)}
                      className="bg-red-600 text-white px-5 py-3 rounded-2xl font-bold hover:bg-red-700"
                    >
                      Từ chối
                    </button>
                  </>
                )}

                {item.status === 'Đã duyệt' && (
                  <button
                    onClick={() => handleReturned(item)}
                    className="bg-blue-700 text-white px-5 py-3 rounded-2xl font-bold hover:bg-blue-800"
                  >
                    Xác nhận đã trả
                  </button>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-5">
              {item.borrow_details?.map((detail) => (
                <div
                  key={detail.id}
                  className="bg-slate-50 rounded-2xl p-4"
                >
                  <p className="font-black">
                    {detail.devices?.device_name}
                  </p>

                  <p className="text-gray-500 text-sm">
                    Mã: {detail.devices?.device_code}
                  </p>

                  <p className="text-gray-500 text-sm">
                    Phòng: {detail.devices?.rooms?.room_name || 'Chưa có'}
                  </p>

                  <p className="text-blue-700 font-bold mt-2">
                    Mượn: {detail.quantity} {detail.devices?.unit}
                  </p>

                  <p className="text-gray-500 text-sm">
                    Trong kho hiện tại: {detail.devices?.quantity} {detail.devices?.unit}
                  </p>
                </div>
              ))}
            </div>

            {item.admin_note && (
              <div className="mt-5 bg-yellow-50 border border-yellow-100 rounded-2xl p-4">
                <p className="font-bold text-yellow-700">
                  Ghi chú Admin
                </p>

                <p className="text-yellow-800 mt-1">
                  {item.admin_note}
                </p>
              </div>
            )}
          </div>
        ))}

        {requests.length === 0 && (
          <div className="bg-white rounded-3xl shadow p-10 text-center">
            <div className="text-6xl mb-4">
              📭
            </div>

            <h3 className="text-2xl font-black">
              Chưa có yêu cầu mượn thiết bị
            </h3>
          </div>
        )}
      </div>
    </AdminLayout>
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

  if (status === 'Đã trả') {
    className = 'bg-blue-100 text-blue-700'
  }

  return (
    <span className={`${className} px-4 py-2 rounded-full text-sm font-black`}>
      {status}
    </span>
  )
}
