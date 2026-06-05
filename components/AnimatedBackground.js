export default function AnimatedBackground() {
  return (
    <div className="fixed inset-0 -z-10 overflow-hidden bg-gradient-to-br from-slate-950 via-blue-950 to-sky-900">
      <div className="absolute -top-24 -left-24 w-96 h-96 bg-blue-500/30 rounded-full blur-3xl animate-float-slow" />
      <div className="absolute top-1/3 -right-20 w-96 h-96 bg-cyan-400/25 rounded-full blur-3xl animate-float-medium" />
      <div className="absolute bottom-0 left-1/3 w-80 h-80 bg-violet-500/20 rounded-full blur-3xl animate-float-fast" />

      <div className="absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,rgba(255,255,255,0.14)_1px,transparent_0)] bg-[length:28px_28px]" />
    </div>
  )
}
