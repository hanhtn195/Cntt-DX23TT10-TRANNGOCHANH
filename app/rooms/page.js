'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabaseClient'
import AdminLayout from '@/components/AdminLayout'

export default function RoomsPage() {
  const [rooms, setRooms] = useState([])
  const [roomName, setRoomName] = useState('')
  const [location, setLocation] = useState('')
  const [description, setDescription] = useState('')

  useEffect(() => {
    loadRooms()
  }, [])

  async function loadRooms() {
    const { data } = await supabase
      .from('rooms')
      .select('*')
      .order('id', { ascending: false })

    setRooms(data || [])
  }

  async function handleSubmit(e) {
    e.preventDefault()

    const { error } = await supabase
      .from('rooms')
      .insert([
        {
          room_name: roomName,
          location: location,
          description: description
        }
      ])

    if (error) {
      alert('Lỗi thêm phòng/kho: ' + error.message)
      return
    }

    setRoomName('')
    setLocation('')
    setDescription('')
    loadRooms()
  }

  async function handleDelete(id) {
    const confirmDelete = confirm('Bạn có chắc muốn xóa phòng/kho này không?')

    if (!confirmDelete) {
      return
    }

    const { error } = await supabase
      .from('rooms')
      .delete()
      .eq('id', id)

    if (error) {
      alert('Lỗi xóa phòng/kho: ' + error.message)
      return
    }

    loadRooms()
  }

  return (
    <AdminLayout>
      <h1 className="text-3xl font-bold mb-6">
        Quản lý phòng / kho
      </h1>

      <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow p-6 mb-8">
        <h2 className="text-xl font-bold mb-4">
          Thêm phòng/kho
        </h2>

        <input
          className="border rounded-lg px-4 py-3 w-full mb-4"
          placeholder="Tên phòng/kho"
          value={roomName}
          onChange={(e) => setRoomName(e.target.value)}
          required
        />

        <input
          className="border rounded-lg px-4 py-3 w-full mb-4"
          placeholder="Vị trí"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
        />

        <textarea
          className="border rounded-lg px-4 py-3 w-full"
          placeholder="Mô tả"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />

        <button className="mt-4 bg-blue-600 text-white px-5 py-3 rounded-lg hover:bg-blue-700">
          Thêm phòng/kho
        </button>
      </form>

      <div className="bg-white rounded-xl shadow p-6">
        <table className="w-full border">
          <thead className="bg-gray-100">
            <tr>
              <th className="border p-3 text-left">ID</th>
              <th className="border p-3 text-left">Tên phòng/kho</th>
              <th className="border p-3 text-left">Vị trí</th>
              <th className="border p-3 text-left">Mô tả</th>
              <th className="border p-3 text-left">Thao tác</th>
            </tr>
          </thead>

          <tbody>
            {rooms.map((item) => (
              <tr key={item.id}>
                <td className="border p-3">{item.id}</td>
                <td className="border p-3">{item.room_name}</td>
                <td className="border p-3">{item.location}</td>
                <td className="border p-3">{item.description}</td>
                <td className="border p-3">
                  <button
                    onClick={() => handleDelete(item.id)}
                    className="bg-red-600 text-white px-3 py-2 rounded hover:bg-red-700"
                  >
                    Xóa
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AdminLayout>
  )
}
