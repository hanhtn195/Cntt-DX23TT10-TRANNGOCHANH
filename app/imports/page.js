'use client'

import { useEffect, useState } from 'react'
import AdminLayout from '@/components/AdminLayout'
import { supabase } from '@/lib/supabaseClient'

export default function ImportsPage() {
  const [devices, setDevices] = useState([])
  const [receipts, setReceipts] = useState([])
  const [form, setForm] = useState({
    receipt_code: '',
    supplier_name: '',
    device_id: '',
    quantity: '',
    unit_price: '',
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
      .from('import_receipts')
      .select(`
        *,
        import_details(
          id,
          quantity,
          unit_price,
          devices(device_code, device_name, unit)
        )
      `)
      .order('created_at', { ascending: false })

    if (error) {
      alert('Lỗi tải phiếu nhập: ' + error.message)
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

    setLoading(true)

    const { data: userData } = await supabase.auth.getUser()
    const receiptCode = form.receipt_code || `PN${Date.now()}`

    const { data: receipt, error: receiptError } = await supabase
      .from('import_receipts')
      .insert([
        {
          receipt_code: receiptCode,
          supplier_name: form.supplier_name,
          created_by: userData.user?.id || null,
          note: form.note
        }
      ])
      .select()
      .single()

    if (receiptError) {
      setLoading(false)
      alert('Lỗi tạo phiếu nhập: ' + receiptError.message)
      return
    }

    const { error: detailError } = await supabase
      .from('import_details')
      .insert([
        {
          import_receipt_id: receipt.id,
          device_id: Number(form.device_id),
          quantity: Number(form.quantity),
          unit_price: Number(form.unit_price || 0)
        }
      ])

    if (detailError) {
      setLoading(false)
      alert('Lỗi lưu chi tiết phiếu nhập: ' + detailError.message)
      return
    }

    const device = devices.find(item => item.id === Number(form.device_id))
    const newQuantity = Number(device.quantity) + Number(form.quantity)

    const { error: updateError } = await supabase
      .from('devices')
      .update({
        quantity: newQuantity,
        status: 'Còn sử dụng'
      })
      .eq('id', Number(form.device_id))

    setLoading(false)

    if (updateError) {
      alert('Lỗi cập nhật số lượng thiết bị: ' + updateError.message)
      return
    }

    alert('Nhập kho thành công')

    setForm({
      receipt_code: '',
      supplier_name: '',
      device_id: '',
      quantity: '',
      unit_price: '',
      note: ''
    })

    loadDevices()
    loadReceipts()
  }

  return (
    <AdminLayout>
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-white">
          Nhập kho
        </h1>
        <p className="mt-2 text-slate-300">
          Tạo phiếu nhập kho và tự động cộng số lượng thiết bị.
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <div className="rounded-3xl bg-slate-900/80 p-8 shadow-2xl">
            <h2 className="mb-6 text-2xl font-bold text-white">
              Tạo phiếu nhập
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
                name="supplier_name"
                placeholder="Tên nhà cung cấp"
                value={form.supplier_name}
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
                    {item.device_code} - {item.device_name} - hiện có {item.quantity} {item.unit}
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

              <input
                type="number"
                name="unit_price"
                placeholder="Đơn giá"
                value={form.unit_price}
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
                {loading ? 'Đang nhập kho...' : 'Lưu phiếu nhập'}
              </button>
            </form>
          </div>
        </div>

        <div>
          <div className="rounded-3xl bg-slate-900/80 p-6 shadow-2xl">
            <h3 className="mb-4 text-lg font-bold text-white">
              Lịch sử nhập kho
            </h3>

            <div className="space-y-4 max-h-96 overflow-y-auto">
              {receipts.map((item) => (
                <div key={item.id} className="rounded-xl border border-slate-700 bg-slate-800 p-4">
                  <div className="mb-3 space-y-1">
                    <p className="font-bold text-cyan-300">
                      {item.receipt_code}
                    </p>
                    <p className="text-sm text-slate-400">
                      Nhà cung cấp: {item.supplier_name || 'Không có'}
                    </p>
                    <p className="text-sm text-slate-400">
                      Ngày nhập: {new Date(item.created_at).toLocaleString('vi-VN')}
                    </p>
                  </div>

                  <div className="mb-3 border-t border-slate-700 pt-3">
                    <p className="text-xs font-bold text-slate-300">
                      Nhập kho
                    </p>
                  </div>

                  <div className="space-y-2">
                    {item.import_details?.map((detail) => (
                      <div key={detail.id} className="text-sm text-slate-400">
                        <p>
                          {detail.devices?.device_name}
                        </p>
                        <p>
                          Mã: {detail.devices?.device_code}
                        </p>
                        <p>
                          Nhập: {detail.quantity} {detail.devices?.unit}
                        </p>
                        <p>
                          Đơn giá: {Number(detail.unit_price || 0).toLocaleString('vi-VN')}đ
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
                  Chưa có phiếu nhập nào
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  )
}
