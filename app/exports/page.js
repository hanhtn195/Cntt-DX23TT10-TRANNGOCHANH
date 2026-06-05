'use client'

import { useEffect, useState } from 'react'
import AdminLayout from '@/components/AdminLayout'
import { supabase } from '@/lib/supabaseClient'

export default function ExportsPage() {
  const [devices, setDevices] = useState([])
  const [receipts, setReceipts] = useState([])
  const [form, setForm] = useState({
    receipt_code: '',
    receiver_name: '',
    reason: '',
    device_id: '',
    quantity: '',
    note: ''
  })
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    loadDevices()
    loadReceipts()
  }, [])

  async function loadDevices() {
    const { data } = await supabase
      .from('devices')
      .select('*, categories(category_name), rooms(room_name)')
      .order('device_name', { ascending: true })

    setDevices(data || [])
  }

  async function loadReceipts() {
    const { data, error } = await supabase
      .from('export_receipts')
      .select(`
        *,
        export_details(
          id,
          quantity,
          devices(device_code, device_name, unit)
        )
      `)
      .order('created_at', { ascending: false })

    if (error) {
      alert('Lỗi tải phiếu xuất: ' + error.message)
      return
    }

    setReceipts(data || [])
  }

  function handleChange(e) {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    })
  }

  async function handleSubmit(e) {
    e.preventDefault()

    if (!form.device_id) {
      alert('Vui lòng chọn thiết bị')
      return
    }

    if (Number(form.quantity) <= 0) {
      alert('Số lượng phải lớn hơn 0')
      return
    }

    const device = devices.find(item => item.id === Number(form.device_id))

    if (!device) {
      alert('Thiết bị không hợp lệ')
      return
    }

    if (Number(form.quantity) > Number(device.quantity)) {
      alert(`Trong kho chỉ còn ${device.quantity} ${device.unit}`)
      return
    }

    setLoading(true)

    const { data: userData } = await supabase.auth.getUser()
    const receiptCode = form.receipt_code || `PX${Date.now()}`

    const { data: receipt, error: receiptError } = await supabase
      .from('export_receipts')
      .insert([
        {
          receipt_code: receiptCode,
          receiver_name: form.receiver_name,
          reason: form.reason,
          created_by: userData.user?.id || null,
          note: form.note
        }
      ])
      .select()
      .single()

    if (receiptError) {
      setLoading(false)
      alert('Lỗi tạo phiếu xuất: ' + receiptError.message)
      return
    }

    const { error: detailError } = await supabase
      .from('export_details')
      .insert([
        {
          export_receipt_id: receipt.id,
          device_id: Number(form.device_id),
          quantity: Number(form.quantity)
        }
      ])

    if (detailError) {
      setLoading(false)
      alert('Lỗi lưu chi tiết phiếu xuất: ' + detailError.message)
      return
    }

    const newQuantity = Number(device.quantity) - Number(form.quantity)

    const { error: updateError } = await supabase
      .from('devices')
      .update({
        quantity: newQuantity,
        status: newQuantity === 0 ? 'Đã thanh lý' : device.status
      })
      .eq('id', Number(form.device_id))

    setLoading(false)

    if (updateError) {
      alert('Lỗi cập nhật số lượng thiết bị: ' + updateError.message)
      return
    }

    alert('Xuất kho thành công')

    setForm({
      receipt_code: '',
      receiver_name: '',
      reason: '',
      device_id: '',
      quantity: '',
      note: ''
    })

    loadDevices()
    loadReceipts()
  }

  return (
    <AdminLayout>
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-white">
          Xuất kho
        </h1>
        <p className="mt-2 text-slate-300">
          Tạo phiếu xuất kho và tự động trừ số lượng thiết bị.
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <div className="rounded-3xl bg-slate-900/80 p-8 shadow-2xl">
            <h2 className="mb-6 text-2xl font-bold text-white">
              Tạo phiếu xuất
            </h2>

            <form onSubmit={handleSubmit} className="space-y-5">
              <input
                type="text"
                name="receipt_code"
                placeholder="Mã phiếu (để trống tự tạo)"
                value={form.receipt_code}
                onChange={handleChange}
                className="w-full rounded-xl border border-slate-700 bg-slate-800 px-4 py-3 text-white placeholder-slate-500"
              />

              <input
                type="text"
                name="receiver_name"
                placeholder="Tên người nhận"
                value={form.receiver_name}
                onChange={handleChange}
                className="w-full rounded-xl border border-slate-700 bg-slate-800 px-4 py-3 text-white placeholder-slate-500"
              />

              <input
                type="text"
                name="reason"
                placeholder="Lý do xuất kho"
                value={form.reason}
                onChange={handleChange}
                className="w-full rounded-xl border border-slate-700 bg-slate-800 px-4 py-3 text-white placeholder-slate-500"
              />

              <select
                name="device_id"
                value={form.device_id}
                onChange={handleChange}
                className="w-full rounded-xl border border-slate-700 bg-slate-800 px-4 py-3 text-white"
              >
                <option value="">Chọn thiết bị</option>
                {devices.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.device_code} - {item.device_name} - còn {item.quantity} {item.unit}
                  </option>
                ))}
              </select>

              <input
                type="number"
                name="quantity"
                placeholder="Số lượng"
                value={form.quantity}
                onChange={handleChange}
                className="w-full rounded-xl border border-slate-700 bg-slate-800 px-4 py-3 text-white placeholder-slate-500"
              />

              <textarea
                name="note"
                placeholder="Ghi chú"
                value={form.note}
                onChange={handleChange}
                className="w-full rounded-xl border border-slate-700 bg-slate-800 px-4 py-3 text-white placeholder-slate-500"
              />

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-xl bg-cyan-500 py-3 font-bold text-slate-950 hover:bg-cyan-400 disabled:opacity-50"
              >
                {loading ? 'Đang xuất kho...' : 'Lưu phiếu xuất'}
              </button>
            </form>
          </div>
        </div>

        <div>
          <div className="rounded-3xl bg-slate-900/80 p-6 shadow-2xl">
            <h3 className="mb-4 text-lg font-bold text-white">
              Lịch sử xuất kho
            </h3>

            <div className="space-y-4 max-h-96 overflow-y-auto">
              {receipts.map((item) => (
                <div key={item.id} className="rounded-xl border border-slate-700 bg-slate-800 p-4">
                  <div className="mb-3 space-y-1">
                    <p className="font-bold text-cyan-300">
                      {item.receipt_code}
                    </p>
                    <p className="text-sm text-slate-400">
                      Người nhận: {item.receiver_name}
                    </p>
                    <p className="text-sm text-slate-400">
                      Lý do: {item.reason}
                    </p>
                    <p className="text-sm text-slate-400">
                      Ngày xuất: {new Date(item.created_at).toLocaleString('vi-VN')}
                    </p>
                  </div>

                  <div className="mb-3 border-t border-slate-700 pt-3">
                    <p className="text-xs font-bold text-slate-300">
                      Xuất kho
                    </p>
                  </div>

                  <div className="space-y-2">
                    {item.export_details?.map((detail) => (
                      <div key={detail.id} className="text-sm text-slate-400">
                        <p>
                          {detail.devices?.device_name}
                        </p>
                        <p>
                          Mã: {detail.devices?.device_code}
                        </p>
                        <p>
                          Xuất: {detail.quantity} {detail.devices?.unit}
                        </p>
                      </div>
                    ))}
                  </div>

                  {item.note && (
                    <p className="mt-3 border-t border-slate-700 pt-3 text-sm text-slate-400">
                      Ghi chú: {item.note}
                    </p>
                  )}
                </div>
              ))}

              {receipts.length === 0 && (
                <p className="text-center text-slate-500">
                  Chưa có phiếu xuất nào
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  )
}
