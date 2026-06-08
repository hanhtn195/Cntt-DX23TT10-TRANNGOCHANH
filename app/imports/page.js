'use client'

import { useEffect, useMemo, useState } from 'react'
import AdminLayout from '@/components/AdminLayout'
import { supabase } from '@/lib/supabaseClient'

export default function ImportsPage() {
  const [devices, setDevices] = useState([])
  const [receipts, setReceipts] = useState([])
  const [selectedReceipt, setSelectedReceipt] = useState(null)
  const [loading, setLoading] = useState(false)

  const [receiptForm, setReceiptForm] = useState({
    receipt_code: '',
    supplier_name: '',
    delivery_person: '',
    invoice_number: '',
    note: ''
  })

  const [items, setItems] = useState([
    {
      device_id: '',
      quantity: 1,
      unit_price: 0
    }
  ])

  useEffect(() => {
    loadDevices()
    loadReceipts()
  }, [])

  async function loadDevices() {
    const { data, error } = await supabase
      .from('devices')
      .select('*, categories(category_name), rooms(room_name)')
      .order('device_name', { ascending: true })

    if (error) {
      alert('Lỗi tải thiết bị: ' + error.message)
      return
    }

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
          total_price,
          devices(
            id,
            device_code,
            device_name,
            unit,
            categories(category_name),
            rooms(room_name)
          )
        )
      `)
      .order('created_at', { ascending: false })

    if (error) {
      alert('Lỗi tải phiếu nhập: ' + error.message)
      return
    }

    setReceipts(data || [])
  }

  function handleReceiptChange(e) {
    setReceiptForm({
      ...receiptForm,
      [e.target.name]: e.target.value
    })
  }

  function handleItemChange(index, field, value) {
    const newItems = [...items]
    newItems[index][field] = value
    setItems(newItems)
  }

  function addItemRow() {
    setItems([
      ...items,
      {
        device_id: '',
        quantity: 1,
        unit_price: 0
      }
    ])
  }

  function removeItemRow(index) {
    if (items.length === 1) {
      alert('Phiếu nhập phải có ít nhất 1 thiết bị.')
      return
    }

    setItems(items.filter((_, itemIndex) => itemIndex !== index))
  }

  const totalAmount = useMemo(() => {
    return items.reduce((sum, item) => {
      return sum + Number(item.quantity || 0) * Number(item.unit_price || 0)
    }, 0)
  }, [items])

  const totalQuantity = useMemo(() => {
    return items.reduce((sum, item) => {
      return sum + Number(item.quantity || 0)
    }, 0)
  }, [items])

  async function handleSubmit(e) {
    e.preventDefault()

    const validItems = items.filter(
      (item) => item.device_id && Number(item.quantity) > 0
    )

    if (validItems.length === 0) {
      alert('Vui lòng chọn ít nhất 1 thiết bị hợp lệ.')
      return
    }

    const duplicated = validItems.some((item, index) => {
      return validItems.findIndex((x) => x.device_id === item.device_id) !== index
    })

    if (duplicated) {
      alert('Một thiết bị đang bị chọn nhiều lần. Vui lòng gộp số lượng vào một dòng.')
      return
    }

    setLoading(true)

    const { data: userData } = await supabase.auth.getUser()

    const receiptCode = receiptForm.receipt_code || `PN${Date.now()}`

    const { data: receipt, error: receiptError } = await supabase
      .from('import_receipts')
      .insert([
        {
          receipt_code: receiptCode,
          supplier_name: receiptForm.supplier_name,
          delivery_person: receiptForm.delivery_person,
          invoice_number: receiptForm.invoice_number,
          created_by: userData.user?.id || null,
          note: receiptForm.note,
          status: 'Đã hoàn tất',
          total_amount: totalAmount
        }
      ])
      .select()
      .single()

    if (receiptError) {
      setLoading(false)
      alert('Lỗi tạo phiếu nhập: ' + receiptError.message)
      return
    }

    const detailRows = validItems.map((item) => ({
      import_receipt_id: receipt.id,
      device_id: Number(item.device_id),
      quantity: Number(item.quantity),
      unit_price: Number(item.unit_price || 0),
      total_price: Number(item.quantity || 0) * Number(item.unit_price || 0)
    }))

    const { error: detailError } = await supabase
      .from('import_details')
      .insert(detailRows)

    if (detailError) {
      setLoading(false)
      alert('Lỗi lưu chi tiết phiếu nhập: ' + detailError.message)
      return
    }

    for (const item of validItems) {
      const device = devices.find((x) => x.id === Number(item.device_id))

      if (device) {
        const newQuantity = Number(device.quantity) + Number(item.quantity)

        const { error: updateError } = await supabase
          .from('devices')
          .update({
            quantity: newQuantity,
            status: 'Còn sử dụng'
          })
          .eq('id', Number(item.device_id))

        if (updateError) {
          setLoading(false)
          alert('Lỗi cập nhật thiết bị: ' + updateError.message)
          return
        }
      }
    }

    setLoading(false)
    alert('Tạo phiếu nhập kho thành công.')

    setReceiptForm({
      receipt_code: '',
      supplier_name: '',
      delivery_person: '',
      invoice_number: '',
      note: ''
    })

    setItems([
      {
        device_id: '',
        quantity: 1,
        unit_price: 0
      }
    ])

    loadDevices()
    loadReceipts()
  }

  async function handleCancelReceipt(receipt) {
    const confirmCancel = confirm(
      'Bạn có chắc muốn hủy phiếu nhập này không? Số lượng thiết bị sẽ bị trừ lại khỏi kho.'
    )

    if (!confirmCancel) {
      return
    }

    if (receipt.status === 'Đã hủy') {
      alert('Phiếu này đã bị hủy trước đó.')
      return
    }

    for (const detail of receipt.import_details || []) {
      const deviceId = detail.devices?.id
      const device = devices.find((x) => x.id === deviceId)

      if (device) {
        const newQuantity = Math.max(
          0,
          Number(device.quantity) - Number(detail.quantity)
        )

        const { error: updateError } = await supabase
          .from('devices')
          .update({
            quantity: newQuantity
          })
          .eq('id', deviceId)

        if (updateError) {
          alert('Lỗi hoàn lại tồn kho: ' + updateError.message)
          return
        }
      }
    }

    const { error } = await supabase
      .from('import_receipts')
      .update({
        status: 'Đã hủy'
      })
      .eq('id', receipt.id)

    if (error) {
      alert('Lỗi hủy phiếu: ' + error.message)
      return
    }

    alert('Đã hủy phiếu nhập.')
    loadDevices()
    loadReceipts()
  }

  return (
    <AdminLayout>
      <div className="space-y-8">
        <div className="rounded-3xl bg-slate-900/80 p-8 shadow-2xl">
          <div className="mb-6">
            <p className="text-sm uppercase tracking-[0.2em] text-cyan-400">
              Quản lý nhập kho
            </p>
            <h1 className="mt-3 text-4xl font-bold text-white">
              Phiếu nhập thiết bị
            </h1>
            <p className="mt-2 max-w-2xl text-slate-400">
              Tạo phiếu nhập nhiều thiết bị trong cùng một lần, tự động cộng tồn kho
              và lưu lịch sử nhập kho chi tiết.
            </p>
          </div>

          <div className="grid gap-8 xl:grid-cols-[1.2fr_0.8fr]">
            <div className="space-y-6 rounded-3xl bg-slate-950/80 p-6 shadow-inner shadow-cyan-500/10">
              <div className="rounded-3xl bg-slate-900 p-6">
                <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <h2 className="text-2xl font-bold text-white">Thông tin phiếu nhập</h2>
                    <p className="text-slate-400">
                      Nhập thông tin chung và danh sách thiết bị
                    </p>
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <Input
                    name="receipt_code"
                    placeholder="Mã phiếu nhập"
                    value={receiptForm.receipt_code}
                    onChange={handleReceiptChange}
                  />
                  <Input
                    name="supplier_name"
                    placeholder="Tên nhà cung cấp"
                    value={receiptForm.supplier_name}
                    onChange={handleReceiptChange}
                  />
                  <Input
                    name="delivery_person"
                    placeholder="Người giao hàng"
                    value={receiptForm.delivery_person}
                    onChange={handleReceiptChange}
                  />
                  <Input
                    name="invoice_number"
                    placeholder="Số hóa đơn"
                    value={receiptForm.invoice_number}
                    onChange={handleReceiptChange}
                  />
                  <div className="sm:col-span-2">
                    <textarea
                      name="note"
                      placeholder="Ghi chú"
                      value={receiptForm.note}
                      onChange={handleReceiptChange}
                      className="min-h-[120px] w-full rounded-3xl border border-slate-700 bg-slate-950 px-4 py-3 text-white placeholder:text-slate-500 focus:border-cyan-500 focus:outline-none focus:ring-2 focus:ring-cyan-500/20"
                    />
                  </div>
                </div>
              </div>

              <div className="rounded-3xl bg-slate-900 p-6">
                <div className="mb-4 flex items-center justify-between gap-4">
                  <div>
                    <h2 className="text-2xl font-bold text-white">Danh sách thiết bị nhập</h2>
                    <p className="text-slate-400">Thêm nhiều thiết bị cùng lúc.</p>
                  </div>
                  <button
                    type="button"
                    onClick={addItemRow}
                    className="rounded-full bg-cyan-500 px-4 py-2 text-sm font-bold text-slate-950 transition hover:bg-cyan-400"
                  >
                    + Thêm dòng
                  </button>
                </div>

                <div className="space-y-4">
                  {items.map((item, index) => (
                    <div key={index} className="rounded-3xl border border-slate-700 bg-slate-950 p-4">
                      <div className="mb-4 flex items-center justify-between gap-4">
                        <h3 className="text-lg font-semibold text-white">Thiết bị #{index + 1}</h3>
                        <button
                          type="button"
                          onClick={() => removeItemRow(index)}
                          className="text-red-600 font-bold"
                        >
                          Xóa
                        </button>
                      </div>

                      <div className="grid gap-4 md:grid-cols-3">
                        <div>
                          <label className="mb-2 block text-sm font-semibold text-slate-300">Thiết bị</label>
                          <select
                            value={item.device_id}
                            onChange={(e) => handleItemChange(index, 'device_id', e.target.value)}
                            required
                            className="w-full rounded-3xl border border-slate-700 bg-slate-950 px-4 py-3 text-white"
                          >
                            <option value="">Chọn thiết bị</option>
                            {devices.map((device) => (
                              <option key={device.id} value={device.id}>
                                {device.device_code} - {device.device_name} - tồn {device.quantity} {device.unit}
                              </option>
                            ))}
                          </select>
                        </div>

                        <Input
                          name="quantity"
                          placeholder="Số lượng"
                          value={item.quantity}
                          onChange={(e) => handleItemChange(index, 'quantity', e.target.value)}
                        />

                        <Input
                          name="unit_price"
                          placeholder="Đơn giá"
                          value={item.unit_price}
                          onChange={(e) => handleItemChange(index, 'unit_price', e.target.value)}
                        />
                      </div>

                      <div className="mt-4 rounded-3xl bg-slate-800 p-4 text-sm text-slate-300">
                        <div className="flex items-center justify-between">
                          <span>Thành tiền</span>
                          <span className="font-semibold text-white">
                            {(Number(item.quantity || 0) * Number(item.unit_price || 0)).toLocaleString('vi-VN')}đ
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-6 grid gap-4 md:grid-cols-2">
                  <SummaryCard title="Tổng số lượng" value={totalQuantity} />
                  <SummaryCard title="Tổng tiền" value={`${totalAmount.toLocaleString('vi-VN')}đ`} />
                </div>

                <button
                  type="button"
                  onClick={handleSubmit}
                  disabled={loading}
                  className="mt-6 w-full rounded-3xl bg-cyan-500 px-5 py-4 text-base font-bold text-slate-950 transition hover:bg-cyan-400 disabled:opacity-50"
                >
                  {loading ? 'Đang lưu phiếu...' : 'Hoàn tất nhập kho'}
                </button>
              </div>
            </div>

            <div className="rounded-3xl bg-slate-900 p-6 shadow-inner shadow-cyan-500/10">
              <div className="mb-4 flex items-center justify-between gap-4">
                <div>
                  <h2 className="text-2xl font-bold text-white">Lịch sử phiếu nhập</h2>
                  <p className="text-slate-400">Theo dõi toàn bộ phiếu nhập kho đã tạo</p>
                </div>
                <button
                  type="button"
                  onClick={loadReceipts}
                  className="rounded-full bg-slate-800 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-700"
                >
                  Tải lại
                </button>
              </div>

              <div className="space-y-4">
                {receipts.map((receipt) => (
                  <div key={receipt.id} className="rounded-3xl border border-slate-700 bg-slate-950 p-5">
                    <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <p className="text-sm uppercase tracking-[0.2em] text-cyan-400">{receipt.receipt_code}</p>
                        <h3 className="mt-1 text-xl font-bold text-white">{receipt.supplier_name || 'Chưa có'}</h3>
                        <p className="text-sm text-slate-400">Hóa đơn: {receipt.invoice_number || 'Chưa có'}</p>
                        <p className="text-sm text-slate-400">Ngày tạo: {new Date(receipt.created_at).toLocaleString('vi-VN')}</p>
                      </div>

                      <div className="flex flex-wrap gap-3">
                        <button
                          type="button"
                          onClick={() => setSelectedReceipt(receipt)}
                          className="rounded-xl bg-blue-50 px-4 py-2 text-blue-700 font-bold"
                        >
                          Xem chi tiết
                        </button>
                        {receipt.status !== 'Đã hủy' && (
                          <button
                            type="button"
                            onClick={() => handleCancelReceipt(receipt)}
                            className="rounded-xl bg-red-50 px-4 py-2 text-red-700 font-bold"
                          >
                            Hủy phiếu
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-3">
                      <InfoBox label="Trạng thái" value={<StatusBadge status={receipt.status} />} />
                      <InfoBox label="Số lượng dòng" value={receipt.import_details?.length || 0} />
                      <InfoBox label="Tổng tiền" value={`${Number(receipt.total_amount || 0).toLocaleString('vi-VN')}đ`} />
                    </div>
                  </div>
                ))}

                {receipts.length === 0 && (
                  <div className="rounded-3xl border border-dashed border-slate-700 bg-slate-950 p-8 text-center text-slate-400">
                    <p className="text-4xl">📭</p>
                    <p className="mt-4 text-xl font-bold text-white">Chưa có phiếu nhập</p>
                    <p className="mt-2 text-slate-400">Hãy tạo phiếu nhập đầu tiên ở form bên trái.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {selectedReceipt && (
        <ReceiptModal receipt={selectedReceipt} onClose={() => setSelectedReceipt(null)} />
      )}
    </AdminLayout>
  )
}

function SummaryCard({ title, value }) {
  return (
    <div className="rounded-3xl border border-slate-700 bg-slate-950 p-5 text-white">
      <p className="text-sm uppercase tracking-[0.2em] text-slate-400">{title}</p>
      <p className="mt-3 text-3xl font-bold">{value}</p>
    </div>
  )
}

function Input({ name, placeholder, value, onChange }) {
  return (
    <input
      name={name}
      placeholder={placeholder}
      value={value}
      onChange={onChange}
      className="w-full rounded-3xl border border-slate-700 bg-slate-950 px-4 py-3 text-white placeholder:text-slate-500 focus:border-cyan-500 focus:outline-none focus:ring-2 focus:ring-cyan-500/20"
    />
  )
}

function InfoBox({ label, value }) {
  return (
    <div className="rounded-3xl border border-slate-700 bg-slate-950 p-5">
      <p className="text-sm uppercase tracking-[0.2em] text-slate-400">{label}</p>
      <div className="mt-3 text-lg font-semibold text-white">{value}</div>
    </div>
  )
}

function StatusBadge({ status }) {
  let className = 'bg-green-100 text-green-700'

  if (status === 'Đã hủy') {
    className = 'bg-red-100 text-red-700'
  }

  if (status === 'Nháp') {
    className = 'bg-yellow-100 text-yellow-700'
  }

  return (
    <span className={`inline-flex rounded-full px-3 py-1 text-sm font-semibold ${className}`}>
      {status}
    </span>
  )
}

function ReceiptModal({ receipt, onClose }) {
  const totalQuantity = receipt.import_details?.reduce((sum, item) => {
    return sum + Number(item.quantity || 0)
  }, 0)

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4">
      <div className="w-full max-w-5xl overflow-hidden rounded-3xl bg-slate-900 shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-700 px-6 py-5">
          <div>
            <h2 className="text-2xl font-bold text-white">Chi tiết phiếu nhập {receipt.receipt_code}</h2>
            <p className="mt-2 text-slate-400">
              Tổng số lượng: {totalQuantity} - Tổng tiền: {Number(receipt.total_amount || 0).toLocaleString('vi-VN')}đ
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-3xl bg-slate-800 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-700"
          >
            Đóng
          </button>
        </div>

        <div className="grid gap-6 p-6 xl:grid-cols-[1fr_0.8fr]">
          <div>
            <div className="mb-6 rounded-3xl border border-slate-700 bg-slate-950 p-4">
              <h3 className="text-xl font-bold text-white">Danh sách thiết bị</h3>
              <div className="mt-4 overflow-x-auto">
                <table className="min-w-full table-auto border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-700 text-slate-400">
                      <th className="px-4 py-3">Mã</th>
                      <th className="px-4 py-3">Tên thiết bị</th>
                      <th className="px-4 py-3">Danh mục</th>
                      <th className="px-4 py-3">Phòng</th>
                      <th className="px-4 py-3">SL</th>
                      <th className="px-4 py-3">Đơn giá</th>
                      <th className="px-4 py-3">Thành tiền</th>
                    </tr>
                  </thead>
                  <tbody>
                    {receipt.import_details?.map((detail) => (
                      <tr key={detail.id} className="border-b border-slate-800 text-slate-300">
                        <td className="px-4 py-3">{detail.devices?.device_code}</td>
                        <td className="px-4 py-3">{detail.devices?.device_name}</td>
                        <td className="px-4 py-3">{detail.devices?.categories?.category_name || 'Chưa có'}</td>
                        <td className="px-4 py-3">{detail.devices?.rooms?.room_name || 'Chưa có'}</td>
                        <td className="px-4 py-3">{detail.quantity} {detail.devices?.unit}</td>
                        <td className="px-4 py-3">{Number(detail.unit_price || 0).toLocaleString('vi-VN')}đ</td>
                        <td className="px-4 py-3">{Number(detail.total_price || 0).toLocaleString('vi-VN')}đ</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {receipt.note && (
              <div className="rounded-3xl border border-slate-700 bg-slate-950 p-5">
                <h3 className="text-lg font-bold text-white">Ghi chú</h3>
                <p className="mt-3 text-slate-300">{receipt.note}</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
