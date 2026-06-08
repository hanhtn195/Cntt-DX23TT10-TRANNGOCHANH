import Link from 'next/link'

const menuItems = [
  { href: '/dashboard', label: 'Dashboard', icon: '📊' },
  { href: '/devices', label: 'Quản lý thiết bị', icon: '💻' },
  { href: '/categories', label: 'Danh mục thiết bị', icon: '📁' },
  { href: '/rooms', label: 'Phòng / Kho', icon: '🏢' },
  { href: '/imports', label: 'Nhập kho', icon: '📥' },
  { href: '/exports', label: 'Xuất kho', icon: '📤' },
  { href: '/borrow-requests', label: 'Mượn thiết bị', icon: '🔁' },
  { href: '/damage-reports', label: 'Báo hỏng', icon: '🛠️' },
  { href: '/users', label: 'Người dùng', icon: '👥' }
]

export default function Sidebar() {
  return (
    <aside className="w-72 min-h-screen bg-slate-950 text-slate-200 p-5">
      <div className="flex items-center gap-3 mb-8">
        <div className="w-12 h-12 rounded-2xl bg-blue-600 flex items-center justify-center font-bold text-white">
          TVU
        </div>

        <div>
          <h2 className="text-lg font-bold text-white">
            Kho CNTT TVU
          </h2>
          <p className="text-xs text-slate-400">
            Warehouse System
          </p>
        </div>
      </div>

      <nav className="space-y-1">
        {menuItems.map((item) => (
          <Link
            key={item.href}
            className="flex items-center gap-3 px-4 py-3 rounded-xl text-slate-200 hover:bg-white/10 hover:text-white transition"
            href={item.href}
          >
            <span>{item.icon}</span>
            <span>{item.label}</span>
          </Link>
        ))}
      </nav>
    </aside>
  )
}
