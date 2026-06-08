import UserLayout from '@/components/UserLayout'

export default function MapPage() {
  return (
    <UserLayout>
      <section className="space-y-8">
        <div className="rounded-[32px] bg-gradient-to-r from-slate-950 via-blue-900 to-cyan-600 p-10 text-white shadow-2xl">
          <div className="max-w-4xl">
            <p className="text-sm uppercase tracking-[0.3em] text-cyan-200/80">
              Bản đồ khuôn viên
            </p>
            <h1 className="mt-4 text-4xl font-black tracking-tight">
              Hướng dẫn đường đi trong khu vực Đại học Trà Vinh
            </h1>
            <p className="mt-5 max-w-3xl text-slate-200 leading-relaxed">
              Xem vị trí các phòng máy, kho thiết bị và cơ sở đào tạo trong khuôn viên. Dùng bản đồ để lên kế hoạch di chuyển khi cần đến kho thiết bị CNTT.
            </p>
          </div>
        </div>

        <div className="grid gap-6 xl:grid-cols-[1.4fr_0.6fr]">
          <div className="rounded-[32px] overflow-hidden border border-slate-200 bg-white shadow-sm">
            <iframe
              title="Bản đồ Đại học Trà Vinh"
              src="https://www.google.com/maps?q=Tr%C3%A0%20Vinh%20University&output=embed"
              className="h-[520px] w-full border-0"
              allowFullScreen
              loading="lazy"
            />
          </div>

          <div className="space-y-6">
            <div className="rounded-[32px] border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="text-2xl font-bold text-slate-900">Thông tin nhanh</h2>
              <ul className="mt-5 space-y-4 text-slate-600">
                <li className="flex items-start gap-3">
                  <span className="mt-1 text-2xl">📍</span>
                  <div>
                    <p className="font-semibold text-slate-900">Địa điểm</p>
                    <p>Đại học Trà Vinh, 126 Nguyễn Thiện Thành, Khóm 5, Vĩnh Long.</p>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <span className="mt-1 text-2xl">🏫</span>
                  <div>
                    <p className="font-semibold text-slate-900">Phòng/Kho thiết bị</p>
                    <p>Vị trí các phòng máy và kho quản lý trang thiết bị CNTT.</p>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <span className="mt-1 text-2xl">🛣️</span>
                  <div>
                    <p className="font-semibold text-slate-900">Lộ trình</p>
                    <p>Theo dõi đường đi và cổng vào chính để tiết kiệm thời gian di chuyển.</p>
                  </div>
                </li>
              </ul>
            </div>

            <div className="rounded-[32px] border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="text-2xl font-bold text-slate-900">Mẹo sử dụng</h2>
              <ol className="mt-5 space-y-4 list-decimal list-inside text-slate-600">
                <li>Chọn điểm đến trên bản đồ trước khi đến kho thiết bị.</li>
                <li>Kiểm tra tình trạng thiết bị trước khi đến nơi.</li>
                <li>Tránh giờ cao điểm để đỗ xe và di chuyển thuận lợi.</li>
              </ol>
            </div>
          </div>
        </div>
      </section>
    </UserLayout>
  )
}
