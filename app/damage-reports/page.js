'use client'

import { useEffect, useState } from 'react'
import AdminLayout from '@/components/AdminLayout'
import { supabase } from '@/lib/supabaseClient'

export default function DamageReportsPage() {
  const [devices, setDevices] = useState([])
  const [reports, setReports] = useState([])
  const [form, setForm] = useState({
    device_id: '',
    description: '',
    status: 'Chờ xử lý',
    note: ''
  })
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    loadDevices()
    loadReports()
  }, [])

  async function loadDevices() {
    const { data } = await supabase
      .from('devices')
      .select('*, categories(category_name), rooms(room_name)')
      .order('device_name', { ascending: true })

    setDevices(data || [])
  }

  async function loadReports() {
    const { data, error } = await supabase
      .from('damage_reports')
      .select(`
        *,
        devices(
          id,
          device_code,
          device_name,
          status,
          categories(category_name),
          rooms(room_name)
        )
      `)
      .order('created_at', { ascending: false })

    if (error) {
      alert('Lỗi tải báo hỏng: ' + error.message)
      return
    }

    setReports(data || [])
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

    setLoading(true)

    const { data: userData } = await supabase.auth.getUser()

    const { error } = await supabase
      .from('damage_reports')
      .insert([
        {
          device_id: Number(form.device_id),
          reported_by: userData.user?.id || null,
          description: form.description,
          status: form.status,
          note: form.note
        }
      ])

    if (error) {
      setLoading(false)
      alert('Lỗi tạo báo hỏng: ' + error.message)
      return
    }

    const { error: deviceError } = await supabase
      .from('devices')
      .update({
        status: form.status === 'Đã sửa xong' ? 'Còn sử dụng' : 'Đã hỏng'
      })
      .eq('id', Number(form.device_id))

    setLoading(false)

    if (deviceError) {
      alert('Lỗi cập nhật trạng thái thiết bị: ' + deviceError.message)
      return
    }

    alert('Tạo báo hỏng thành công')

    setForm({
      device_id: '',
      description: '',
      status: 'Chờ xử lý',
      note: ''
    })

    loadDevices()
    loadReports()
  }

  async function updateReportStatus(report, newStatus) {
    const { error } = await supabase
      .from('damage_reports')
      .update({ status: newStatus })
      .eq('id', report.id)

    if (error) {
      alert('Lỗi cập nhật báo hỏng: ' + error.message)
      return
    }

    let deviceStatus = 'Đã hỏng'

    if (newStatus === 'Đã sửa xong') {
      deviceStatus = 'Còn sử dụng'
    }

    if (newStatus === 'Đang sửa chữa') {
      deviceStatus = 'Đang sửa chữa'
    }

    if (newStatus === 'Không thể sửa') {
      deviceStatus = 'Đã hỏng'
    }

    const { error: deviceError } = await supabase
      .from('devices')
      .update({ status: deviceStatus })
      .eq('id', report.device_id)

    if (deviceError) {
      alert('Lỗi cập nhật trạng thái thiết bị: ' + deviceError.message)
      return
    }

    loadDevices()
    loadReports()
  }

  return (
    <AdminLayout>
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-white">
          Báo hỏng thiết bị
        </h1>
        <p className="mt-2 text-slate-300">
          Ghi nhận thiết bị hỏng, đang sửa chữa hoặc đã sửa xong.
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <div className="rounded-3xl bg-slate-900/80 p-8 shadow-2xl">
            <h2 className="mb-6 text-2xl font-bold text-white">
              Tạo báo hỏng
            </h2>

            <form onSubmit={handleSubmit} className="space-y-5">
              <select
                name="device_id"
                value={form.device_id}
                onChange={handleChange}
                className="w-full rounded-xl border border-slate-700 bg-slate-800 px-4 py-3 text-white"
              >
                <option value="">Chọn thiết bị</option>
                {devices.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.device_code} - {item.device_name} - {item.status}
                  </option>
                ))}
              </select>

              <textarea
                name="description"
                placeholder="Mô tả chi tiết lỗi"
                value={form.description}
                onChange={handleChange}
                className="w-full rounded-xl border border-slate-700 bg-slate-800 px-4 py-3 text-white placeholder-slate-500"
              />

              <select
                name="status"
                value={form.status}
                onChange={handleChange}
                className="w-full rounded-xl border border-slate-700 bg-slate-800 px-4 py-3 text-white"
              >
                <option value="Chờ xử lý">Chờ xử lý</option>
                <option value="Đang sửa chữa">Đang sửa chữa</option>
                <option value="Đã sửa xong">Đã sửa xong</option>
                <option value="Không thể sửa">Không thể sửa</option>
              </select>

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
                {loading ? 'Đang lưu...' : 'Lưu báo hỏng'}
              </button>
            </form>
          </div>
        </div>

        <div>
          <div className="rounded-3xl bg-slate-900/80 p-6 shadow-2xl">
            <h3 className="mb-4 text-lg font-bold text-white">
              Danh sách báo hỏng
            </h3>

            <div className="space-y-4 max-h-96 overflow-y-auto">
              {reports.map((item) => (
                <div key={item.id} className="rounded-xl border border-slate-700 bg-slate-800 p-4">
                  <div className="mb-3">
                    <p className="font-bold text-cyan-300">
                      {item.devices?.device_name}
                    </p>

                    <p className="text-sm text-slate-400">
                      Mã: {item.devices?.device_code}
                    </p>

                    <p className="text-sm text-slate-400">
                      Phòng: {item.devices?.rooms?.room_name || 'Chưa có'}
                    </p>

                    <p className="text-sm text-slate-400">
                      Ngày báo: {new Date(item.created_at).toLocaleString('vi-VN')}
                    </p>
                  </div>

                  <div className="mb-2 border-t border-slate-700 pt-2">
                    <StatusBadge status={item.status} />
                  </div>

                  <div className="mb-3 rounded-lg bg-slate-700/50 p-2">
                    <p className="text-xs font-bold text-slate-300">
                      Mô tả lỗi
                    </p>

                    <p className="text-sm text-slate-300">
                      {item.description}
                    </p>
                  </div>

                  {item.note && (
                    <div className="mb-3 rounded-lg bg-slate-700/50 p-2">
                      <p className="text-xs font-bold text-slate-300">
                        Ghi chú
                      </p>

                      <p className="text-sm text-slate-300">
                        {item.note}
                      </p>
                    </div>
                  )}

                  <div className="flex gap-2">
                    <button
                      onClick={() => updateReportStatus(item, 'Đang sửa chữa')}
                      className="bg-purple-600 text-white px-4 py-2 rounded-xl font-bold text-sm"
                    >
                      Đang sửa
                    </button>

                    <button
                      onClick={() => updateReportStatus(item, 'Đã sửa xong')}
                      className="bg-green-600 text-white px-4 py-2 rounded-xl font-bold text-sm"
                    >
                      Đã sửa xong
                    </button>

                    <button
                      onClick={() => updateReportStatus(item, 'Không thể sửa')}
                      className="bg-red-600 text-white px-4 py-2 rounded-xl font-bold text-sm"
                    >
                      Không thể sửa
                    </button>
                  </div>
                </div>
              ))}

              {reports.length === 0 && (
                <p className="text-center text-slate-500">
                  Chưa có báo hỏng nào
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  )
}

function StatusBadge({ status }) {
  let className = 'bg-gray-100 text-gray-700'

  if (status === 'Chờ xử lý') {
    className = 'bg-yellow-100 text-yellow-700'
  }

  if (status === 'Đang sửa chữa') {
    className = 'bg-purple-100 text-purple-700'
  }

  if (status === 'Đã sửa xong') {
    className = 'bg-green-100 text-green-700'
  }

  if (status === 'Không thể sửa') {
    className = 'bg-red-100 text-red-700'
  }

  return (
    <span className={`inline-block px-3 py-1 rounded-full text-xs font-bold ${className}`}>
      {status}
    </span>
  )
}
