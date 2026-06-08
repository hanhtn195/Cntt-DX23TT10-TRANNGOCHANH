import Link from 'next/link'
import SettingsToggle from '@/components/SettingsToggle'

export default function Home() {
  return (
    <main className="relative min-h-screen bg-slate-950 text-white">
      <div className="absolute right-6 top-6 z-10">
        <SettingsToggle />
      </div>
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-[url('/tvu-campus.jpg')] bg-cover bg-center opacity-30" />
        <div className="relative z-10 mx-auto max-w-6xl px-6 py-24">
          <div className="max-w-2xl rounded-3xl border border-white/10 bg-slate-900/80 p-10 shadow-2xl backdrop-blur-lg">
            <p className="text-sm uppercase tracking-[0.35em] text-cyan-300">
              Khoa Công nghệ Thông tin - Đại học Trà Vinh
            </p>
            <h1 className="mt-6 text-4xl font-semibold leading-tight text-white">
              Hệ thống quản lý kho thiết bị CNTT
            </h1>
            <p className="mt-5 text-base text-slate-200 sm:text-lg">
              Quản lý thiết bị, phòng lab, nhập kho, xuất kho, mượn trả và báo hỏng
              thiết bị trên một nền tảng hiện đại, trực quan và dễ sử dụng.
            </p>

            <div className="mt-8 flex flex-col gap-4 sm:flex-row">
              <Link
                href="/login"
                className="inline-flex items-center justify-center rounded-full bg-cyan-500 px-6 py-3 text-sm font-semibold text-slate-950 transition hover:bg-cyan-400"
              >
                Đăng nhập
              </Link>
              <Link
                href="/register"
                className="inline-flex items-center justify-center rounded-full border border-white/20 bg-white/5 px-6 py-3 text-sm font-semibold text-white transition hover:border-cyan-300"
              >
                Đăng ký
              </Link>
            </div>

            <div className="mt-10 grid gap-4 sm:grid-cols-3">
              <div className="rounded-3xl bg-white/5 p-5">
                <p className="text-2xl font-bold text-cyan-300">24/7</p>
                <p className="mt-2 text-sm text-slate-300">Tra cứu</p>
              </div>
              <div className="rounded-3xl bg-white/5 p-5">
                <p className="text-2xl font-bold text-cyan-300">TVU</p>
                <p className="mt-2 text-sm text-slate-300">CNTT</p>
              </div>
              <div className="rounded-3xl bg-white/5 p-5">
                <p className="text-2xl font-bold text-cyan-300">5.0</p>
                <p className="mt-2 text-sm text-slate-300">Hiện đại</p>
              </div>
            </div>
          </div>

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            <div className="rounded-3xl bg-slate-900/90 p-8 shadow-lg shadow-cyan-500/10">
              <p className="mb-4 text-sm uppercase tracking-[0.35em] text-cyan-300">Hệ thống</p>
              <h2 className="text-xl font-semibold text-white">Kho thiết bị CNTT</h2>
              <p className="mt-4 text-slate-300">TVU</p>
            </div>
            <div className="rounded-3xl bg-slate-900/90 p-8 shadow-lg shadow-emerald-500/10">
              <div className="mb-4 text-3xl">📦</div>
              <h3 className="text-lg font-semibold text-white">Thiết bị</h3>
            </div>
            <div className="rounded-3xl bg-slate-900/90 p-8 shadow-lg shadow-indigo-500/10">
              <div className="mb-4 text-3xl">✅</div>
              <h3 className="text-lg font-semibold text-white">Theo dõi</h3>
            </div>
            <div className="rounded-3xl bg-slate-900/90 p-8 shadow-lg shadow-orange-500/10">
              <div className="mb-4 text-3xl">🔁</div>
              <h3 className="text-lg font-semibold text-white">Mượn trả</h3>
            </div>
            <div className="rounded-3xl bg-slate-900/90 p-8 shadow-lg shadow-violet-500/10">
              <div className="mb-4 text-3xl">🎓</div>
              <h3 className="text-lg font-semibold text-white">Đại học Trà Vinh</h3>
            </div>
          </div>
        </div>
      </section>
    </main>
  )
}
