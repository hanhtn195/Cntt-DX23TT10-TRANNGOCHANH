'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabaseClient'
import { uploadFileToBucket } from '@/lib/uploadFile'
import AdminLayout from '@/components/AdminLayout'

export default function DevicesPage() {
  const [devices, setDevices] = useState([])
  const [categories, setCategories] = useState([])
  const [rooms, setRooms] = useState([])
  const [editingId, setEditingId] = useState(null)
  const [deviceImageFile, setDeviceImageFile] = useState(null)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')

  const [form, setForm] = useState({
    device_code: '',
    device_name: '',
    category_id: '',
    room_id: '',
    quantity: '',
    unit: 'cái',
    status: 'Còn sử dụng',
    price: '',
    purchase_date: '',
    description: '',
    image_url: ''
  })

  useEffect(() => {
    loadDevices()
    loadCategories()
    loadRooms()
  }, [])

  async function loadDevices() {
    const { data } = await supabase
      .from('devices')
      .select(`
        *,
        categories(category_name),
        rooms(room_name)
      `)
      .order('id', { ascending: false })

    setDevices(data || [])
  }

  async function loadCategories() {
    const { data } = await supabase
      .from('categories')
      .select('*')
      .order('id', { ascending: true })

    setCategories(data || [])
  }

  async function loadRooms() {
    const { data } = await supabase
      .from('rooms')
      .select('*')
      .order('id', { ascending: true })

    setRooms(data || [])
  }

  function handleChange(e) {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    })
  }

  async function handleSubmit(e) {
    e.preventDefault()

    let imageUrl = form.image_url || ''

    if (deviceImageFile) {
      imageUrl = await uploadFileToBucket('device-images', deviceImageFile, 'devices')
    }

    const deviceData = {
      device_code: form.device_code,
      device_name: form.device_name,
      category_id: form.category_id || null,
      room_id: form.room_id || null,
      quantity: Number(form.quantity),
      unit: form.unit,
      status: form.status,
      price: Number(form.price || 0),
      purchase_date: form.purchase_date || null,
      description: form.description,
      image_url: imageUrl
    }

    let error = null

    if (editingId) {
      const result = await supabase
        .from('devices')
        .update(deviceData)
        .eq('id', editingId)

      error = result.error
    } else {
      const result = await supabase
        .from('devices')
        .insert([deviceData])

      error = result.error
    }

    if (error) {
      alert('Lỗi lưu thiết bị: ' + error.message)
      return
    }

    setForm({
      device_code: '',
      device_name: '',
      category_id: '',
      room_id: '',
      quantity: '',
      unit: 'cái',
      status: 'Còn sử dụng',
      price: '',
      purchase_date: '',
      description: '',
      image_url: ''
    })

    setDeviceImageFile(null)
    setEditingId(null)
    loadDevices()
  }

  function handleEdit(item) {
    setEditingId(item.id)

    setForm({
      device_code: item.device_code || '',
      device_name: item.device_name || '',
      category_id: item.category_id || '',
      room_id: item.room_id || '',
      quantity: item.quantity || '',
      unit: item.unit || 'cái',
      status: item.status || 'Còn sử dụng',
      price: item.price || '',
      purchase_date: item.purchase_date || '',
      description: item.description || '',
      image_url: item.image_url || ''
    })

    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    })
  }

  function handleCancelEdit() {
    setEditingId(null)
    setDeviceImageFile(null)

    setForm({
      device_code: '',
      device_name: '',
      category_id: '',
      room_id: '',
      quantity: '',
      unit: 'cái',
      status: 'Còn sử dụng',
      price: '',
      purchase_date: '',
      description: '',
      image_url: ''
    })
  }

  async function handleDelete(id) {
    const confirmDelete = confirm('Bạn có chắc muốn xóa thiết bị này không?')

    if (!confirmDelete) {
      return
    }

    const { error } = await supabase
      .from('devices')
      .delete()
      .eq('id', id)

    if (error) {
      alert('Lỗi xóa thiết bị: ' + error.message)
      return
    }

    loadDevices()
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
    <AdminLayout>
      <h1 className="text-3xl font-bold mb-6">
        Quản lý thiết bị
      </h1>

      <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow p-6 mb-8">
        <h2 className="text-xl font-bold mb-4">
          {editingId ? 'Cập nhật thiết bị' : 'Thêm thiết bị mới'}
        </h2>

        <div className="grid grid-cols-3 gap-4">
          <input
            className="border rounded-lg px-4 py-3"
            name="device_code"
            placeholder="Mã thiết bị"
            value={form.device_code}
            onChange={handleChange}
            required
          />

          <input
            className="border rounded-lg px-4 py-3"
            name="device_name"
            placeholder="Tên thiết bị"
            value={form.device_name}
            onChange={handleChange}
            required
          />

          <select
            className="border rounded-lg px-4 py-3"
            name="category_id"
            value={form.category_id}
            onChange={handleChange}
          >
            <option value="">Chọn danh mục</option>
            {categories.map((item) => (
              <option key={item.id} value={item.id}>
                {item.category_name}
              </option>
            ))}
          </select>

          <select
            className="border rounded-lg px-4 py-3"
            name="room_id"
            value={form.room_id}
            onChange={handleChange}
          >
            <option value="">Chọn phòng/kho</option>
            {rooms.map((item) => (
              <option key={item.id} value={item.id}>
                {item.room_name}
              </option>
            ))}
          </select>

          <input
            className="border rounded-lg px-4 py-3"
            name="quantity"
            type="number"
            placeholder="Số lượng"
            value={form.quantity}
            onChange={handleChange}
            required
          />

          <input
            className="border rounded-lg px-4 py-3"
            name="unit"
            placeholder="Đơn vị"
            value={form.unit}
            onChange={handleChange}
          />

          <select
            className="border rounded-lg px-4 py-3"
            name="status"
            value={form.status}
            onChange={handleChange}
          >
            <option value="Còn sử dụng">Còn sử dụng</option>
            <option value="Đang mượn">Đang mượn</option>
            <option value="Đang sửa chữa">Đang sửa chữa</option>
            <option value="Đã hỏng">Đã hỏng</option>
            <option value="Đã thanh lý">Đã thanh lý</option>
          </select>

          <input
            className="border rounded-lg px-4 py-3"
            name="price"
            type="number"
            placeholder="Giá trị thiết bị"
            value={form.price}
            onChange={handleChange}
          />

          <input
            className="border rounded-lg px-4 py-3"
            name="purchase_date"
            type="date"
            value={form.purchase_date}
            onChange={handleChange}
          />
        </div>

        <div className="mt-4">
          <label className="mb-2 block text-sm font-semibold text-slate-700">Hình ảnh thiết bị</label>
          <div className="mb-3 rounded-3xl border border-slate-200 bg-slate-50 p-4">
            {deviceImageFile ? (
              <img
                src={URL.createObjectURL(deviceImageFile)}
                alt="Ảnh thiết bị"
                className="h-48 w-full rounded-3xl object-cover"
              />
            ) : form.image_url ? (
              <img
                src={form.image_url}
                alt="Ảnh thiết bị"
                className="h-48 w-full rounded-3xl object-cover"
              />
            ) : (
              <div className="flex h-48 items-center justify-center rounded-3xl border border-dashed border-slate-300 bg-white text-slate-400">
                <div className="text-center">
                  <div className="text-4xl">🖼️</div>
                  <p className="mt-2 font-semibold">Chưa có ảnh</p>
                </div>
              </div>
            )}
          </div>
          <input
            type="file"
            accept="image/*"
            onChange={(e) => setDeviceImageFile(e.target.files?.[0] || null)}
            className="w-full border border-gray-300 rounded-2xl px-4 py-3"
          />
          <p className="mt-3 text-sm text-slate-500">
            Chọn ảnh thực tế của thiết bị. Khi sửa thiết bị, chọn ảnh mới để thay ảnh cũ.
          </p>
          {form.image_url && (
            <button
              type="button"
              onClick={() => {
                setForm({
                  ...form,
                  image_url: ''
                })
                setDeviceImageFile(null)
              }}
              className="mt-3 bg-red-50 text-red-700 px-4 py-2 rounded-xl font-bold"
            >
              Xóa ảnh hiện tại
            </button>
          )}
        </div>

        <textarea
          className="border rounded-lg px-4 py-3 mt-4 w-full"
          name="description"
          placeholder="Mô tả thiết bị"
          value={form.description}
          onChange={handleChange}
        />

        <div className="mt-4 flex gap-3">
          <button className="bg-blue-600 text-white px-5 py-3 rounded-lg hover:bg-blue-700">
            {editingId ? 'Cập nhật thiết bị' : 'Thêm thiết bị'}
          </button>

          {editingId && (
            <button
              type="button"
              onClick={handleCancelEdit}
              className="bg-gray-500 text-white px-5 py-3 rounded-lg hover:bg-gray-600"
            >
              Hủy sửa
            </button>
          )}
        </div>
      </form>

      <div className="bg-white rounded-xl shadow p-6">
        <h2 className="text-xl font-bold mb-4">
          Danh sách thiết bị
        </h2>

        <div className="flex gap-4 mb-4">
          <input
            className="border rounded-lg px-4 py-3 w-1/2"
            placeholder="Tìm theo mã hoặc tên thiết bị..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <select
            className="border rounded-lg px-4 py-3 w-1/3"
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

        <table className="w-full border">
          <thead className="bg-gray-100">
            <tr>
              <th className="border p-3 text-left">Mã</th>
              <th className="border p-3 text-left">Ảnh</th>
              <th className="border p-3 text-left">Tên thiết bị</th>
              <th className="border p-3 text-left">Danh mục</th>
              <th className="border p-3 text-left">Phòng/Kho</th>
              <th className="border p-3 text-left">SL</th>
              <th className="border p-3 text-left">Tình trạng</th>
              <th className="border p-3 text-left">Thao tác</th>
            </tr>
          </thead>

          <tbody>
            {filteredDevices.map((item) => (
              <tr key={item.id}>
                <td className="border p-3">{item.device_code}</td>
                <td className="border p-3">
                  {item.image_url ? (
                    <img src={item.image_url} alt="Ảnh thiết bị" className="h-16 w-16 rounded-xl object-cover" />
                  ) : (
                    '📦'
                  )}
                </td>
                <td className="border p-3">{item.device_name}</td>
                <td className="border p-3">
                  {item.categories?.category_name || 'Chưa có'}
                </td>
                <td className="border p-3">
                  {item.rooms?.room_name || 'Chưa có'}
                </td>
                <td className="border p-3">
                  {item.quantity} {item.unit}
                </td>
                <td className="border p-3">{item.status}</td>
                <td className="border p-3">
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleEdit(item)}
                      className="bg-yellow-500 text-white px-3 py-2 rounded hover:bg-yellow-600"
                    >
                      Sửa
                    </button>

                    <button
                      onClick={() => handleDelete(item.id)}
                      className="bg-red-600 text-white px-3 py-2 rounded hover:bg-red-700"
                    >
                      Xóa
                    </button>
                  </div>
                </td>
              </tr>
            ))}

            {filteredDevices.length === 0 && (
              <tr>
                <td className="border p-3 text-center text-gray-500" colSpan="8">
                  Chưa có thiết bị nào
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </AdminLayout>
  )
}
